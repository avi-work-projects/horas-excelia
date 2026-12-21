"""Pure reconciliation for weekly hours. No browser, credentials or writes."""
import hashlib
import json
import re
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

MADRID = ZoneInfo('Europe/Madrid')
DAY_TYPES = {'normal', 'festivo', 'vacaciones', 'ausencia'}
SCHEDULE_POLICY = 4  # Explicit historical confirmations also prevent replacements.


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False,
                                     separators=(',', ':')).encode()).hexdigest()


def monday(key):
    if not isinstance(key, str) or not re.fullmatch(r'20\d\d-\d\d-\d\d', key):
        raise ValueError('Semana no válida')
    day = date.fromisoformat(key)
    if day.weekday() != 0:
        raise ValueError('La semana debe empezar en lunes')
    return day


def scope(period):
    if not re.fullmatch(r'20\d\d-(0[1-9]|1[0-2])', str(period)):
        raise ValueError('Mes no válido')
    year, month = map(int, period.split('-'))
    first = date(year, month, 1)
    end = date(year + (month == 12), month % 12 + 1, 1) - timedelta(days=1)
    start = first - timedelta(days=first.weekday())
    last = end - timedelta(days=end.weekday()) + timedelta(weeks=2)
    return [(start + timedelta(weeks=i)).isoformat()
            for i in range((last-start).days//7+1)]


def addresses(values, required=False):
    if not isinstance(values, list) or len(values) > 20:
        raise ValueError('Destinatarios no válidos')
    result = []
    for value in values:
        if not isinstance(value, str) or not re.fullmatch(r'[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+', value):
            raise ValueError('Dirección de correo no válida')
        result.append(value.lower())
    if required and not result:
        raise ValueError('Completa Para en Correo de horas')
    return sorted(set(result))


def previous_month(period):
    scope(period)  # Validate before constructing calendar boundaries.
    return (date.fromisoformat(period+'-01')-timedelta(days=1)).strftime('%Y-%m')


def prerequisite_weeks(request):
    # The two additional weeks belong to the following month's preparation;
    # requiring them here would make that month depend on itself.
    return scope(previous_month(request['period']))[:-2] if request.get('mode') == 'month' else []


def reconciliation_keys(request):
    keys = [w['key'] for w in request['weeks']]
    return keys + prerequisite_weeks(request) + [(monday(keys[0])-timedelta(weeks=1)).isoformat()]


def user_confirmed(row):
    return row.get('state') == 'sent' and row.get('plan','').startswith('user-confirmed:')


def week_records(records, key, row=None, replaced=()):
    """Outlook messages of a week. A sent message the owner chose to replace
    (sent before its date by mistake) no longer counts for that week."""
    skip = set((row or {}).get('replaced') or ()) | set(replaced)
    return [r for r in records if r.get('week') == key and r.get('id') not in skip]


def sent_early(record, target):
    """A sent message dated before the week's delivery day: it left by mistake."""
    try:
        return bool(target) and datetime.fromisoformat(record['sentAt']).astimezone(MADRID).date() < datetime.fromisoformat(target).date()
    except (KeyError, TypeError, ValueError):
        return False


# Outlook moves a scheduled message to Sent only at its send time. If one that
# Kairo scheduled vanishes well before that, Ángel deleted or discarded it.
WITHDRAWN_MARGIN = timedelta(minutes=15)


def withdrawn(row, now):
    if row.get('state') != 'scheduled' or not row.get('schedule'):
        return False
    try:
        return datetime.fromisoformat(row['schedule'])-now > WITHDRAWN_MARGIN
    except (TypeError, ValueError):
        return False


def pending_attempt(row, found, now):
    """A write still to be checked: one in progress, or an interrupted one that
    a complete read has not yet shown to have left nothing behind.

    After an interrupted write (uncertain), a verified read with no message of
    that week in Sent Items or Drafts, well before its send time, proves nothing
    was created: the week can be scheduled again without risking a duplicate."""
    state = row.get('state')
    if state == 'reserved':
        return True
    if state != 'uncertain':
        return False
    if landed(row, found):
        return False
    return bool(found) or not withdrawn(dict(row, state='scheduled'), now)


def landed(row, found):
    """An interrupted write whose message a complete read shows exactly as it
    was reserved: one scheduled message with the same content and send time
    (21/12/2026: the write had worked and only its check had failed)."""
    return (len(found) == 1 and isinstance(found[0], dict) and found[0].get('state') == 'scheduled'
            and bool(row.get('content_hash')) and found[0].get('contentHash') == row.get('content_hash')
            and bool(row.get('schedule')) and found[0].get('schedule') == row.get('schedule'))


def vanished(row, now):
    """A missing message Kairo wrote stays unconfirmed unless it was withdrawn."""
    return row.get('state') in ('scheduled', 'sent') and not withdrawn(row, now)


def validate_request(request):
    if not isinstance(request, dict) or request.get('schema') != 1:
        raise ValueError('Solicitud no válida')
    keys = scope(request.get('period'))
    if request.get('mode') not in ('month', 'week'):
        raise ValueError('Recorrido no válido')
    if request['mode'] == 'week' and request.get('targetWeek') not in keys:
        raise ValueError('Semana fuera del mes y sus dos adicionales')
    if not isinstance(request.get('weeks'), list) or [w.get('key') for w in request['weeks']] != keys:
        raise ValueError('El alcance no coincide con el mes y sus dos semanas adicionales')
    config = request.get('config', {})
    to, cc = addresses(config.get('to'), True), addresses(config.get('cc'))
    for week in request['weeks']:
        start = monday(week['key'])
        days = week.get('days')
        if not isinstance(days, list) or len(days) != 5:
            raise ValueError('Se necesitan los cinco días de la semana')
        for i, day in enumerate(days):
            if day.get('date') != (start+timedelta(days=i)).isoformat() or day.get('type') not in DAY_TYPES:
                raise ValueError('Fechas o tipos no válidos')
            hours = day.get('hours')
            if isinstance(hours, bool) or not isinstance(hours, (float, int)) or not 0 <= hours <= 24:
                raise ValueError('Horas no válidas')
            if day['type'] != 'normal' and hours != 0:
                raise ValueError('Un día no trabajado no puede tener horas trabajadas')
        if not isinstance(week.get('subject'), str) or not 1 <= len(week['subject']) <= 500 or '\n' in week['subject'] or '\r' in week['subject']:
            raise ValueError('Asunto no válido')
        if not isinstance(week.get('body'), str) or not 1 <= len(week['body']) <= 10000:
            raise ValueError('Contenido no válido')
        label = 'Semana del '+start.strftime('%d/%m')+' al '+(start+timedelta(days=4)).strftime('%d/%m')
        if label not in week['subject'] or parse_days(week['body'], week['key']) != days:
            raise ValueError('El asunto o el contenido no coincide con los días revisados')
    return to, cc


def content_hash(week):
    # Existing scheduled mail keeps its recipients. Compare only the meaningful
    # daily content, not Android's footer, HTML, greetings or display names.
    days = [dict(date=d['date'], type=d['type'], hours=float(d['hours'])) for d in week['days']]
    return digest({'days': days})


def delivery_day(days, worked):
    eligible = [d['date'] for d in days if d['type'] == 'normal' and worked(d)]
    if not eligible and all(d['type'] in ('vacaciones','festivo') for d in days):
        eligible = [d['date'] for d in days if d['type'] != 'festivo']
    return eligible[-1] if eligible else None


def schedule(week, now):
    key = delivery_day(week['days'], lambda d: d['hours'] > 0)
    if not key:
        return None, 'no-workdays'
    target = datetime.fromisoformat(key+'T08:00:00').replace(tzinfo=MADRID)
    return target.isoformat(), 'past-due' if target <= now.astimezone(MADRID) else None


def inventory_signature(inventory):
    return digest({'policy':SCHEDULE_POLICY,'complete': inventory.get('complete'), 'account': inventory.get('account'),
                   'accountVerified': inventory.get('accountVerified'),
                   'records': sorted(inventory.get('records', []), key=lambda r: (r.get('week', ''), r.get('id', '')))})


def reconcile(request, inventory, now, ledger=None, reissue=None):
    """reissue maps a week to the early sent message the owner confirmed to
    replace with a new scheduled one (Kairo, 21/12/2026)."""
    validate_request(request)
    if now.tzinfo is None:
        raise ValueError('El reloj debe incluir zona horaria')
    ledger = ledger or {}
    reissue = reissue or {}
    records = [r for r in inventory.get('records', [])
               if r.get('id') not in set(ledger.get(r.get('week'),{}).get('replaced') or ())
               and r.get('id') != reissue.get(r.get('week'))]
    verified = inventory.get('complete') is True and inventory.get('accountVerified') is True
    grouped = {}
    for record in records:
        grouped.setdefault(record.get('week'), []).append(record)
    first = monday(request['weeks'][0]['key'])
    previous = (first-timedelta(weeks=1)).isoformat()
    covered = {key for key, items in grouped.items()
               if len(items) == 1 and items[0].get('state') in ('sent', 'scheduled')}
    covered.update(key for key,row in ledger.items() if user_confirmed(row))
    month_pending = sorted(set(prerequisite_weeks(request))-covered)
    rows = []
    for week in request['weeks']:
        key = week['key']
        target, issue = schedule(week, now)
        wanted_hash = content_hash(week)
        items = grouped.get(key, [])
        selected = request['mode'] == 'month' or request['targetWeek'] == key
        row = dict(key=key, extra=len(rows) >= len(request['weeks'])-2, schedule=target,
                   contentHash=wanted_hash, selected=selected, action=None, changes=[])
        if user_confirmed(ledger.get(key,{})):
            row.update(state='sent', confirmedByUser=True, schedule=None)
        elif not verified:
            row['state'] = 'unverified'
        elif len(items) > 1:
            row['state'] = 'duplicate'
            row['count'] = len(items)
            covered.discard(key)
        elif items and items[0].get('state') == 'sent':
            row['state'] = 'sent'
            row['recordId'] = items[0]['id']
            row['sentAt'] = items[0].get('sentAt')
            if sent_early(items[0], target) and not issue:
                row['early'] = True
        elif pending_attempt(ledger.get(key, {}), items, now):
            row['state'] = 'uncertain'
            covered.discard(key)
        elif items and items[0].get('state') == 'scheduled':
            record = items[0]
            row.update(recordId=record['id'], previousSchedule=record.get('schedule'),existingDays=record.get('days'))
            row.update(recipientPolicy='preserve-existing',toDisplay=record.get('toDisplay','Ver en Outlook'),ccDisplay=record.get('ccDisplay','Ver en Outlook'))
            if record.get('contentHash') != wanted_hash:
                row['changes'].append('days')
                row['dayChanges'] = [dict(date=after['date'], before=before, after=after)
                                     for before, after in zip(record.get('days', []), week['days']) if before != after]
            if record.get('schedule') != target:
                row['changes'].append('schedule')
            row['state'] = 'changed' if row['changes'] else 'scheduled'
            if row['changes'] and not issue:
                row['action'] = 'update'
            if issue:
                row['reason'] = issue
        elif items:
            row['state'] = 'draft' if items[0].get('state') == 'draft' else 'unverified'
            covered.discard(key)
        elif vanished(ledger.get(key, {}), now):
            # A disappeared message is not permission to create a replacement.
            row['state'] = 'uncertain'
        elif issue:
            row['state'] = issue
        elif previous not in covered:
            row['state'] = 'blocked-previous'
            row['previousWeek'] = previous
        else:
            row['state'] = 'ready'
            row['action'] = 'create'
            if selected and not month_pending:
                covered.add(key)
        if selected and month_pending and row['action']:
            row['action'] = None
            if row['state'] == 'ready':
                row['state'] = 'blocked-previous'
            row['previousPeriod'] = previous_month(request['period'])
        if key in reissue or ledger.get(key,{}).get('replaced'):
            row['reissue'] = True
        rows.append(row)
        previous = key
    return dict(schema=1, period=request['period'], mode=request['mode'],
                verified=verified, checkedAt=now.isoformat(), rows=rows,
                previousMonth=dict(period=previous_month(request['period']), pending=month_pending),
                signature=inventory_signature(inventory),
                ready=sum(r['selected'] and r['state'] == 'ready' for r in rows),
                needsReview=sum(r['selected'] and r['state'] not in ('sent', 'scheduled', 'ready') for r in rows))


def parse_days(body, week_key):
    """Only the five displayed daily rows establish semantic content."""
    start = monday(week_key)
    result = []
    for i in range(5):
        day = start+timedelta(days=i)
        pattern = rf'(?m)^\s*{"LMXJV"[i]}\s+0?{day.day}/0?{day.month}\s+[—–-]\s+([^\r\n]+)'
        matches = re.findall(pattern, body)
        if len(matches) != 1:
            raise ValueError('Desglose diario no reconocido')
        value = matches[0].strip().lower()
        types = {'festivo': 'festivo', 'vacaciones': 'vacaciones', 'ausencia': 'ausencia'}
        kind = types.get(value, 'normal')
        if kind != 'normal':
            hours = 0
        elif re.fullmatch(r'\d+(?:[.,]\d+)?\s*h', value):
            hours = float(value.rstrip('h').strip().replace(',', '.'))
        elif value in ('—', '–', '-'):
            hours = 0
        else:
            raise ValueError('Horas del correo no reconocidas')
        result.append(dict(date=day.isoformat(), type=kind, hours=hours))
    return result
