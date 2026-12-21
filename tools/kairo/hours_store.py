"""Private SQLite journal: reserve before browser writes; never retry uncertainty."""
import json
import os
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path

from hours_model import inventory_signature, reconcile, reconciliation_keys, monday, week_records, MADRID


class StalePlan(ValueError):
    pass


class Store:
    def __init__(self, root):
        self.root = Path(root)
        self.root.mkdir(mode=0o700, parents=True, exist_ok=True)
        os.chmod(self.root, 0o700)
        self.path = self.root/'hours.sqlite'
        with self.db() as db:
            db.executescript('''CREATE TABLE IF NOT EXISTS plans (
                id TEXT PRIMARY KEY, payload TEXT NOT NULL, signature TEXT NOT NULL,
                expires TEXT NOT NULL, result TEXT);
                CREATE TABLE IF NOT EXISTS weeks (
                week TEXT PRIMARY KEY, state TEXT NOT NULL, plan TEXT NOT NULL,
                record_id TEXT, content_hash TEXT NOT NULL, schedule TEXT);
                CREATE TABLE IF NOT EXISTS history_confirmations (
                before_week TEXT PRIMARY KEY, confirmed_at TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS reissues (
                week TEXT NOT NULL, record_id TEXT NOT NULL, requested_by TEXT,
                requested_at TEXT NOT NULL, plan TEXT NOT NULL, PRIMARY KEY (week, record_id));''')
        os.chmod(self.path, 0o600)

    @contextmanager
    def db(self):
        db = sqlite3.connect(self.path, timeout=10)
        db.row_factory = sqlite3.Row
        try:
            yield db
            db.commit()
        finally:
            db.close()

    @contextmanager
    def exclusive(self, timeout=12):
        # All service processes share this lock, not only one HTTP worker.
        with (self.root/'browser.lock').open('a') as lock:
            if os.name == 'nt':
                import msvcrt
                if lock.tell() == 0: lock.write('0')
                lock.flush(); lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_LOCK, 1)
            else:
                import fcntl
                import time
                from hours_errors import HoursFailure
                deadline=time.monotonic()+timeout
                while True:
                    try:
                        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                        break
                    except BlockingIOError:
                        if time.monotonic()>=deadline:
                            raise HoursFailure('browser_busy')
                        time.sleep(.1)
            try:
                yield
            finally:
                if os.name == 'nt':
                    lock.seek(0); msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
                else:
                    fcntl.flock(lock, fcntl.LOCK_UN)

    def confirm_history(self, before, now):
        boundary=monday(before)
        if now.tzinfo is None or boundary>now.astimezone(MADRID).date()-timedelta(days=now.astimezone(MADRID).weekday()):
            raise ValueError('No se pueden confirmar semanas futuras')
        with self.db() as db:
            db.execute('INSERT OR IGNORE INTO history_confirmations VALUES (?,?)',(before,now.isoformat()))

    def ledger(self, keys=()):
        with self.db() as db:
            result={row['week']: dict(row) for row in db.execute('SELECT * FROM weeks')}
            confirmation=db.execute('SELECT * FROM history_confirmations ORDER BY before_week DESC LIMIT 1').fetchone()
            for row in db.execute('SELECT week, record_id FROM reissues'):
                result.setdefault(row['week'], dict(week=row['week'])).setdefault('replaced', []).append(row['record_id'])
        if confirmation:
            boundary=monday(confirmation['before_week'])
            for key in keys:
                if monday(key)<boundary:
                    result[key]=dict(week=key,state='sent',plan='user-confirmed:'+confirmation['confirmed_at'],record_id=None,content_hash='',schedule=None)
        return result

    def preview(self, request, inventory, now):
        result = reconcile(request, inventory, now, self.ledger(reconciliation_keys(request)))
        plan_id = str(uuid.uuid4())
        expires = (now.astimezone(timezone.utc)+timedelta(minutes=5)).isoformat()
        with self.db() as db:
            db.execute('DELETE FROM plans WHERE expires < ? AND result IS NULL',
                       ((now.astimezone(timezone.utc)-timedelta(days=1)).isoformat(),))
            db.execute('INSERT INTO plans VALUES (?,?,?,?,NULL)',
                       (plan_id, json.dumps(request), result['signature'], expires))
        return result | {'planId': plan_id, 'expiresAt': expires}

    def commit(self, plan_id, reader, writer, now, *, allow_writes=False, updates=(), reissues=(), requested_by=None, clock=None):
        if not allow_writes:
            raise PermissionError('Modo de revisión: los correos reales no están habilitados')
        if not isinstance(updates, list) or len(updates) != len(set(updates)):
            raise ValueError('Confirmaciones de actualización no válidas')
        reissues = list(reissues)
        if len(reissues) != len(set(reissues)):
            raise ValueError('Reprogramaciones no válidas')
        with self.exclusive():
            with self.db() as db:
                plan = db.execute('SELECT * FROM plans WHERE id=?', (plan_id,)).fetchone()
            if not plan:
                raise StalePlan('La revisión ya no existe; concilia de nuevo')
            if plan['result']:
                return json.loads(plan['result'])
            if datetime.fromisoformat(plan['expires']) <= now:
                raise StalePlan('La revisión ha caducado; concilia de nuevo')
            request = json.loads(plan['payload'])
            inventory = reader(request)
            if inventory_signature(inventory) != plan['signature']:
                raise StalePlan('Outlook ha cambiado; revisa el nuevo resultado')
            keys = reconciliation_keys(request)
            # Only a week whose sent message left before its delivery day can be
            # scheduled again, and only when the owner named it in this commit.
            early = {r['key']: r['recordId'] for r in reconcile(request, inventory, now, self.ledger(keys))['rows']
                     if r['selected'] and r.get('early') and r.get('recordId')}
            if not set(reissues) <= set(early):
                raise ValueError('La reprogramación no corresponde a esta revisión')
            reissue = {key: early[key] for key in reissues}
            decision = reconcile(request, inventory, now, self.ledger(keys), reissue)
            allowed_updates = {r['key'] for r in decision['rows']
                               if r['selected'] and r['action'] == 'update'}
            if not set(updates) <= allowed_updates:
                raise ValueError('La actualización no corresponde a esta revisión')
            results = []
            fresh = inventory
            for row in decision['rows']:
                if not row['selected'] or row['action'] is None:
                    continue
                if row['action'] == 'update' and row['key'] not in updates:
                    continue
                # The initial live read checks the first write. Each confirmed
                # read below also checks the next week, under the same lock.
                live = reconcile(request, fresh, clock() if clock else now, self.ledger(keys), reissue)
                current = next(r for r in live['rows'] if r['key'] == row['key'])
                # A preceding write is verified in Outlook before the next one.
                if current['action'] != row['action'] or current['contentHash'] != row['contentHash'] or current.get('recordId') != row.get('recordId'):
                    results.append({'key': row['key'], 'state': 'changed-before-write'})
                    break
                with self.db() as db:
                    db.execute('BEGIN IMMEDIATE')
                    old = db.execute('SELECT state FROM weeks WHERE week=?', (row['key'],)).fetchone()
                    # An uncertain week the live read showed to be empty comes back as
                    # a plain create (hours_model.pending_attempt); any other attempt waits.
                    if old and (old['state'] == 'reserved' or old['state'] == 'uncertain' and current['action'] not in ('create', 'update')):
                        raise StalePlan('Hay un intento pendiente de comprobar')
                    db.execute('INSERT OR REPLACE INTO weeks VALUES (?,?,?,?,?,?)',
                               (row['key'], 'reserved', plan_id, row.get('recordId'),
                                row['contentHash'], row['schedule']))
                    if row['key'] in reissue:
                        # Who asked and when; kept even if the write fails.
                        db.execute('INSERT OR IGNORE INTO reissues VALUES (?,?,?,?,?)',
                                   (row['key'], reissue[row['key']], requested_by, now.isoformat(), plan_id))
                try:
                    writer(request, current)
                    observed = reader(request)
                    fresh = observed
                    # The sent message already replaced in an earlier attempt is not
                    # a second copy of the new one (21/12/2026).
                    matches = week_records(observed.get('records', []), row['key'], self.ledger(keys).get(row['key']),
                                           replaced=[reissue.get(row['key'])])
                    if not observed.get('complete') or not observed.get('accountVerified') or len(matches) != 1:
                        raise RuntimeError('Programación sin confirmación única')
                    record = matches[0]
                    if record.get('state') != 'scheduled' or record.get('contentHash') != row['contentHash'] or record.get('schedule') != row['schedule']:
                        raise RuntimeError('La programación no coincide con la revisión')
                    if row['action'] == 'update' and record['id'] != row['recordId']:
                        raise RuntimeError('La actualización no conserva el correo original')
                    with self.db() as db:
                        db.execute('UPDATE weeks SET state=?,record_id=? WHERE week=?',
                                   ('scheduled', record['id'], row['key']))
                    results.append({'key': row['key'], 'state': 'scheduled'})
                except Exception as error:
                    with self.db() as db:
                        db.execute('UPDATE weeks SET state=? WHERE week=?', ('uncertain', row['key']))
                    # Where it stopped (function, line, type) without any mail content.
                    import traceback
                    frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename.endswith(('outlook_hours_writer.py','outlook_hours.py','hours_store.py'))]
                    where = dict(function=frames[-1].name, line=frames[-1].lineno, type=type(error).__name__) if frames else dict(type=type(error).__name__)
                    results.append({'key': row['key'], 'state': 'uncertain', 'where': where})
                    break
            result = {'planId': plan_id, 'results': results}
            with self.db() as db:
                db.execute('UPDATE plans SET result=? WHERE id=?', (json.dumps(result), plan_id))
            return result
