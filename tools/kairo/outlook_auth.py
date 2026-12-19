"""Bounded password re-entry. The secret is supplied by systemd credentials.

Only recognized Microsoft sign-in controls may be used. MFA, rejected passwords
and unknown screens latch a pause. No mail operations, tokens, screenshots or
browser traces are collected. The mail writer's process lock is shared.
"""
import argparse
import json
import os
import re
import socket
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit

from outlook_hours import mailbox_matches, outlook_page

PHASES = {'disabled', 'ready', 'checking', 'reauthenticating', 'mfa', 'rejected',
          'unknown', 'browser_unavailable', 'waiting'}
LOGIN_HOSTS = {'login.microsoftonline.com', 'login.microsoft.com'}
RETRYABLE = {'username', 'password', 'password_choice', 'account', 'stay_signed_in', 'passkey_choice'}
MFA_SELECTORS = ('#idDiv_SAOTCAS_Title', '#idDiv_SAOTCS_Proofs', '#idTxtBx_SAOTCC_OTC',
                 '#idDiv_SAOTCC_Description', '#idTxtBx_SAOTCS_ProofConfirmation',
                 'input[name="otc"]', 'input[name="VerificationCode"]',
                 'input[autocomplete="one-time-code"]')


def public_state(root):
    try:
        value = json.loads((Path(root)/'auth-status.json').read_text())
        if value['phase'] not in PHASES:
            raise ValueError()
        if pending_check(root):
            return {'phase': 'checking', 'checkedAt': value.get('checkedAt')}
        public = {key: value.get(key) for key in ('phase', 'checkedAt')}
        # The Authenticator number is shown only while Microsoft waits for it.
        if value['phase'] == 'mfa' and approval_pending(value):
            public['code'] = value['code']
        return public
    except FileNotFoundError:
        return {'phase': 'disabled', 'checkedAt': None}
    except (OSError, ValueError, KeyError, TypeError):
        return {'phase': 'unknown', 'checkedAt': None}


def pending_check(root):
    try:
        value = json.loads((Path(root)/'auth-check.json').read_text())
        age = time.time()-float(value['requestedAt'])
        return value if 0 <= age < 90 else None
    except (OSError, ValueError, KeyError, TypeError):
        return None


def request_check(root):
    """A user-requested check; never clears the stored pause or reads a secret."""
    existing = pending_check(root)
    if existing:
        return existing
    value = {'id': str(uuid.uuid4()), 'requestedAt': time.time()}
    path = Path(root)/('auth-check-'+value['id']+'.tmp')
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'w') as stream:
        json.dump(value, stream)
    os.replace(path, Path(root)/'auth-check.json')
    return value


def read_state(root):
    try:
        value = json.loads((Path(root)/'auth-status.json').read_text())
        if value['phase'] not in PHASES or not isinstance(value['paused'],bool):
            raise ValueError()
        if value.get('checkedAt') is not None and not datetime.fromisoformat(value['checkedAt']).tzinfo:
            raise ValueError()
        return {key:value.get(key) for key in ('phase','paused','checkedAt','code','codeAt') if key in value}
    except FileNotFoundError:
        return {}
    except (OSError, ValueError, KeyError, TypeError):
        return {'phase':'unknown','paused':True}


INCIDENTS = {'mfa', 'rejected', 'unknown', 'browser_unavailable'}


def where_failed(error):
    import traceback
    frames = [f'{Path(frame.filename).stem}:{frame.lineno}' for frame in traceback.extract_tb(error.__traceback__)
              if Path(frame.filename).stem in ('outlook_auth', 'outlook_hours')]
    return type(error).__name__+' '+' '.join(frames[-4:])


def log_incident(root, phase, where=''):
    """Keep a short local trail for later diagnosis: time, phase and page path only."""
    path = Path(root)/'auth-incidents.jsonl'
    try:
        lines = path.read_text(encoding='utf-8').splitlines()[-199:] if path.exists() else []
        previous = json.loads(lines[-1]) if lines else {}
        if previous.get('phase') == phase and previous.get('where') == where:
            return
        lines.append(json.dumps(dict(at=datetime.now(timezone.utc).isoformat(), phase=phase, where=where)))
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, 'w', encoding='utf-8') as stream:
            stream.write(chr(10).join(lines)+chr(10))
    except (OSError, ValueError):
        pass


APPROVAL_WINDOW = 180
# An unknown-screen pause retries on its own (19/12): a fresh sign-in at most
# every 15 minutes and 4 times a day. Never after a rejected password, and an
# automatic retry never sends an Authenticator request by itself.
AUTO_RETRY_EVERY = 15*60
AUTO_RETRY_DAILY = 4


def auto_retry_due(root, now=None):
    state = read_state(root)
    if not (state.get('paused') and state.get('phase') == 'unknown'):
        return False
    now = time.time() if now is None else now
    path = Path(root)/'auto-retries.json'
    try:
        times = [t for t in json.loads(path.read_text()) if isinstance(t, (int, float))]
    except (OSError, ValueError, TypeError):
        times = []
    times = [t for t in times if 0 <= now-t < 86400]
    if len(times) >= AUTO_RETRY_DAILY or times and now-max(times) < AUTO_RETRY_EVERY:
        return False
    times.append(now)
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(times))
    os.replace(temporary, path)
    return True


def approval_pending(value):
    code, at = value.get('code'), value.get('codeAt')
    return (isinstance(code, str) and code.isdigit() and len(code) <= 3
            and isinstance(at, (int, float)) and 0 <= time.time()-at < APPROVAL_WINDOW)


def write_state(root, phase, paused=False, code=None):
    root = Path(root)
    value = dict(phase=phase, paused=paused,
                 checkedAt=datetime.now(timezone.utc).isoformat())
    if code:
        value.update(code=code, codeAt=time.time())
    target = root/'auth-status.json'
    temporary = root/'auth-status.tmp'
    fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as stream:
        json.dump(value, stream)
    os.replace(temporary, target)
    return value


def visible(page, selector):
    locator = page.locator(selector)
    return locator.count() == 1 and locator.is_visible()


def account_tile(page, sender):
    tiles = page.locator('#tilesHolder [data-test-id]')
    found = [tiles.nth(i) for i in range(tiles.count())
             if (tiles.nth(i).get_attribute('data-test-id') or '').casefold() == sender.casefold()
             and tiles.nth(i).is_visible()]
    return found[0] if len(found) == 1 else None


PASSWORD_CHOICE = re.compile(r'^(Use my password|Usar mi contraseña)$', re.I)


def password_choice(page):
    # Microsoft's «Choose a way to sign in» (/common/resume, since 12/2026) wraps
    # each option in a list item AND a button with the same text: prefer the
    # button, which is what a person taps.
    buttons = page.get_by_role('button', name=PASSWORD_CHOICE)
    if buttons.count() == 1 and buttons.is_visible():
        return buttons
    choices = page.get_by_text(PASSWORD_CHOICE)
    return choices if choices.count() == 1 and choices.is_visible() else None


def cancel_browser_passkey(page, sender):
    """Dismiss only the browser's first-factor picker on the dedicated Kairo display."""
    if len(page.context.pages) != 1 or screen(page, sender) != 'passkey_choice':
        return False
    account = page.get_by_text(re.compile('^' + re.escape(sender) + '$', re.I))
    if not any(account.nth(i).is_visible() for i in range(account.count())):
        return False
    retry = page.get_by_role('button', name=re.compile(r'^(Try again|Reintentar|Intentarlo de nuevo)$', re.I))
    # While the native window is open Microsoft disables «Try again»:
    # clicking it then only waits and fails. Escape closes the window instead.
    if retry.count() == 1 and retry.is_visible() and retry.is_enabled():
        retry.click(timeout=3000)
    page.wait_for_timeout(650)
    if (screen(page, sender) != 'passkey_choice' or len(page.context.pages) != 1
            or page.evaluate('document.visibilityState') != 'visible'):
        return False
    # CDP keyboard events reach the document, never Chromium's native picker.
    # The loopback RFB server belongs to outlook-session.sh's private Xvfb.
    # Shared client, no framebuffer request, one Escape press/release.
    try:
        with socket.create_connection(('127.0.0.1', 5901), timeout=2) as conn, conn.makefile('rb') as stream:
            version = b'RFB 003.008\n'
            if stream.read(12) != version:
                return False
            conn.sendall(version)
            offered = stream.read(1)
            if not offered or 1 not in stream.read(offered[0]):
                return False
            conn.sendall(b'\x01')
            if stream.read(4) != bytes(4):
                return False
            conn.sendall(b'\x01')
            header = stream.read(24)
            if len(header) != 24 or int.from_bytes(header[20:], 'big') > 256:
                return False
            if not stream.read(int.from_bytes(header[20:], 'big')):
                return False
            conn.sendall(bytes.fromhex('04 01 0000 0000ff1b 04 00 0000 0000ff1b'))
            return True
    except OSError:
        return False


# «Sign-in timed out» and «Please enter your password» (the field was sent
# empty, e.g. Microsoft redrew the form right after filling) were never judged
# as a wrong password: both restart the sign-in instead of latching a rejection.
EXPIRED_TEXT = re.compile(r'timed out|sign in again|se ha agotado|tiempo de espera|vuelve a iniciar sesi'
                          r'|enter your password|introduce (?:tu|la) contrase|escribe (?:tu|la) contrase', re.I)


def sign_in_expired(page):
    for selector in ('#passwordError', '#usernameError'):
        try:
            if visible(page, selector) and EXPIRED_TEXT.search(page.locator(selector).first.inner_text(timeout=2000) or ''):
                return True
        except Exception:
            pass
    return False


def screen(page, sender):
    if outlook_page(page.url):
        if mailbox_matches(page, sender):
            return 'ready'
        # Outlook draws its folders before the account node. Only another
        # account's address in the folder tree means a different mailbox;
        # folders without any address are still loading (19/12 false pause).
        labels = page.locator('[role=treeitem]').evaluate_all('(es)=>es.map(e=>[e.textContent,e.getAttribute("title"),e.getAttribute("data-folder-name")].join(" "))')
        return 'unknown' if any('@' in (label or '') for label in labels) else 'checking'
    url = urlsplit(page.url)
    if (url.scheme != 'https' or url.hostname not in LOGIN_HOSTS
            or url.port not in (None, 443) or url.username or url.password):
        return 'unknown'
    if any(visible(page, selector) for selector in MFA_SELECTORS):
        return 'mfa'
    if any(visible(page, selector) for selector in ('#passwordError', '#usernameError')):
        # Microsoft shows its sign-in timeout in the same place as a wrong
        # password. A timed-out form was never judged: start a fresh sign-in.
        if sign_in_expired(page):
            return 'expired'
        return 'rejected'
    # The same first-factor picker may appear before the password is offered.
    if url.path in ('/common/bridge/fido', '/common/fido/get') and visible(page, '#idBtn_Back'):
        return 'passkey_choice'
    # Microsoft includes a transparent, aria-hidden password field on its
    # username screen. Playwright still considers that autofill field visible.
    if visible(page, '#i0118:not([aria-hidden="true"])'):
        labels = page.get_by_text(re.compile('^'+re.escape(sender)+'$', re.I))
        return 'password' if any(labels.nth(i).is_visible() for i in range(labels.count())) else 'unknown'
    if visible(page, '#i0116:not([aria-hidden="true"])'):
        return 'username'
    if password_choice(page) is not None:
        return 'password_choice'
    if visible(page, '#KmsiDescription') and visible(page, '#idSIButton9'):
        return 'stay_signed_in'
    if account_tile(page, sender) is not None:
        return 'account'
    return 'checking'


def settle(page, sender, sleep, seconds=12):
    """After opening Outlook, wait until it shows the mailbox or a Microsoft form."""
    phase = screen(page, sender)
    for _ in range(seconds):
        if phase != 'checking':
            break
        sleep(1)
        phase = screen(page, sender)
    return phase


def approval_number(page):
    number = page.locator('#idRichContext_DisplaySign')
    if number.count() and number.first.is_visible():
        text = (number.first.inner_text(timeout=2000) or '').strip()
        return text if text.isdigit() and len(text) <= 3 else None
    return None


def on_login_host(page):
    url = urlsplit(page.url)
    return url.scheme == 'https' and url.hostname in LOGIN_HOSTS


def approval_ready(page):
    """The form can still request (or already shows) an Authenticator number."""
    option = page.locator('[data-value="PhoneAppNotification"]')
    return bool(approval_number(page) or option.count() == 1 and option.is_visible())


def ask_approval(page, root, sleep):
    """Start one Authenticator request and publish its number. Ángel approves it."""
    remember = page.locator('#idChkBx_SAOTCAS_TD')
    option = page.locator('[data-value="PhoneAppNotification"]')
    if option.count() == 1 and option.is_visible():
        option.click(timeout=5000)
    for _ in range(15):
        code = approval_number(page)
        if code:
            # «Don't ask again», when the tenant offers it, keeps future checks silent.
            if remember.count() == 1 and remember.is_visible() and not remember.is_checked():
                remember.check(timeout=3000)
            return write_state(root, 'mfa', paused=True, code=code)
        sleep(1)
    return write_state(root, 'mfa', paused=True)


def follow_approval(page, sender, root, previous, sleep):
    """While Microsoft waits for the number, only observe; accept «Stay signed in»."""
    for _ in range(40):
        phase = screen(page, sender)
        if phase == 'ready':
            return write_state(root, 'ready')
        if phase == 'stay_signed_in':
            page.locator('#idSIButton9').click(timeout=5000)
        elif phase == 'checking' or outlook_page(page.url):
            # Approved: Outlook is loading its folders. Keep waiting for the mailbox.
            pass
        elif not approval_number(page):
            # Denied, expired or another screen: a new check starts a new request.
            return write_state(root, 'mfa', paused=True)
        sleep(1)
    return previous


def recover(page, sender, password, root, sleep=time.sleep, requested=False, dismiss_passkey=None, auto=False):
    previous = read_state(root)
    if approval_pending(previous):
        return follow_approval(page, sender, root, previous, sleep)
    phase = screen(page, sender)
    if auto and phase != 'ready':
        # Automatic retry of an unknown pause: always from a fresh Outlook sign-in.
        write_state(root, 'reauthenticating', paused=True)
        page.goto('https://outlook.office.com/mail/', wait_until='domcontentloaded', timeout=15000)
        previous = {}
        phase = settle(page, sender, sleep)
        requested = True
    stuck = phase == 'mfa' or phase == 'checking' and on_login_host(page) and previous.get('phase') in ('mfa', 'unknown')
    if stuck and requested and not approval_ready(page):
        # «Request denied», «We didn't hear from you»…: an old request ended and
        # this form cannot send another one. Start a fresh sign-in instead.
        write_state(root, 'reauthenticating', paused=True)
        page.goto('https://outlook.office.com/mail/', wait_until='domcontentloaded', timeout=15000)
        previous = {}
        phase = settle(page, sender, sleep)
    if phase == 'mfa' and requested and not auto:
        return ask_approval(page, root, sleep)
    if phase == 'expired' and (requested or not previous.get('paused')):
        # The form expired before Microsoft judged the password: no failed
        # attempt to protect. A pause it caused (recorded as 'rejected' before
        # this distinction existed) is released by an explicit check.
        if page.locator('[contenteditable=true]:visible').count():
            return previous
        write_state(root, 'reauthenticating', paused=True)
        page.goto('https://outlook.office.com/mail/', wait_until='domcontentloaded', timeout=15000)
        previous = {}
        phase = settle(page, sender, sleep)
    loading = phase == 'checking' and outlook_page(page.url)
    waited = (datetime.now(timezone.utc)-datetime.fromisoformat(previous['checkedAt'])).total_seconds() if previous.get('checkedAt') else 0
    restart_loading = loading and (previous.get('phase') == 'waiting' or previous.get('phase') == 'checking' and waited >= 30)
    if not previous.get('paused') and (restart_loading or phase == 'rejected' and previous.get('phase') == 'waiting'):
        # Only an operator replacing the credential may clear a previous failure.
        # Start a fresh Outlook sign-in rather than reusing a rejected POST form.
        if page.locator('[contenteditable=true]:visible').count():
            return previous
        write_state(root, 'reauthenticating', paused=True)
        page.goto('https://outlook.office.com/mail/', wait_until='domcontentloaded', timeout=15000)
        phase = settle(page, sender, sleep)
    if phase == 'ready':
        return write_state(root, 'ready')
    # Observing a manual successful login releases a pause. A restart alone does not.
    if phase in ('mfa', 'rejected'):
        return write_state(root, phase, paused=True)
    if previous.get('paused'):
        # Only an explicit request can release an old unknown-screen pause, and
        # only after recognizing the current Microsoft form. MFA/rejection and
        # interrupted password attempts are never released by this button.
        if requested and previous.get('phase') in ('unknown', 'mfa') and phase in RETRYABLE:
            previous = {}
        else:
            if previous.get('phase') == 'reauthenticating':
                return write_state(root, 'unknown', paused=True)
            return previous
    if phase in ('mfa', 'rejected', 'unknown'):
        return write_state(root, phase, paused=True)
    if phase == 'checking' and outlook_page(page.url):
        if not restart_loading:
            return previous if previous.get('phase') == 'checking' else write_state(root, phase)
    # Persist the reservation before any interaction. A crash must not replay it.
    write_state(root, 'reauthenticating', paused=True)
    used = set()
    for _ in range(20):
        phase = screen(page, sender)
        if phase == 'ready':
            return write_state(root, 'ready')
        if phase == 'passkey_choice' and 'password' in used:
            return write_state(root, 'mfa', paused=True)
        if phase == 'mfa' and requested and not auto:
            return ask_approval(page, root, sleep)
        if phase in ('mfa', 'rejected', 'unknown', 'expired'):
            # A form expiring again right after a fresh start needs a look.
            return write_state(root, 'unknown' if phase == 'expired' else phase, paused=True)
        # Some tenants send Back from a preferred passkey straight to the
        # account picker. Enter the configured username explicitly once there.
        if (phase == 'account' and {'account', 'passkey_choice'} <= used and 'username' not in used
                and 'other_account' not in used and visible(page, '#otherTile')):
            used.add('other_account')
            page.locator('#otherTile').click(timeout=5000)
        elif phase in RETRYABLE and phase not in used:
            choice = password_choice(page) if phase == 'password_choice' else None
            if phase == 'password_choice' and choice is None:
                sleep(1)
                continue
            if phase not in ('account', 'password_choice', 'passkey_choice') and not visible(page, '#idSIButton9'):
                return write_state(root, 'unknown', paused=True)
            used.add(phase)
            if phase == 'account':
                account_tile(page, sender).click(timeout=5000)
            elif phase == 'password_choice':
                choice.click(timeout=5000)
            elif phase == 'passkey_choice':
                if not (dismiss_passkey and dismiss_passkey(page, sender)) and screen(page, sender) == 'passkey_choice':
                    page.locator('#idBtn_Back').evaluate('(button) => button.click()')
            elif phase == 'username':
                page.locator('#i0116').fill(sender)
            elif phase == 'password':
                # Confirm the field kept the whole secret before submitting; only its
                # length is compared (an <input> drops line breaks), never its value.
                field, wanted = page.locator('#i0118'), len(password.replace('\r', '').replace('\n', ''))
                for _attempt in range(2):
                    field.fill(password)
                    if len(field.input_value(timeout=2000)) == wanted:
                        break
                    sleep(0.5)
                else:
                    return write_state(root, 'unknown', paused=True)
            if phase not in ('account', 'password_choice', 'passkey_choice'):
                page.locator('#idSIButton9').click(timeout=5000)
        sleep(1)
    if outlook_page(page.url) and screen(page, sender) == 'checking':
        # Loading the mailbox after successful sign-in can exceed this bounded
        # interaction loop. Continue observing instead of raising a false pause.
        return write_state(root, 'checking')
    return write_state(root, 'unknown', paused=True)


def choose_page(browser, root):
    pages = [page for context in browser.contexts for page in context.pages]
    active = [page for page in pages if outlook_page(page.url)]
    if len(active)>1:return None
    candidates = [page for page in pages if outlook_page(page.url) or urlsplit(page.url).hostname in LOGIN_HOSTS]
    try:
        target = json.loads((Path(root)/'auth-target.json').read_text())['id']
    except (OSError,ValueError,KeyError,TypeError):target = None
    identities = []
    for page in candidates:
        session = page.context.new_cdp_session(page)
        try:identifier = session.send('Target.getTargetInfo')['targetInfo']['targetId']
        finally:session.detach()
        identities.append((page,identifier))
    matched = [(page,identifier) for page,identifier in identities if identifier == target]
    selected = active[0] if len(active) == 1 else matched[0][0] if len(matched) == 1 else candidates[0] if len(candidates) == 1 else None
    if selected is not None:
        identifier = next(value for page,value in identities if page == selected)
        if identifier != target:
            path = Path(root)/'auth-target.json'
            fd = os.open(path,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
            with os.fdopen(fd,'w') as stream:json.dump({'id':identifier},stream)
    return selected


def probe(config, password):
    import fcntl
    root = Path(config['state_dir'])
    # Non-blocking: do not interrupt a reader, composer or writer using Chromium.
    with (root/'browser.lock').open('a') as lock:
        check = pending_check(root)
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return
        from playwright.sync_api import sync_playwright
        try:
            with sync_playwright() as runtime:
                browser = runtime.chromium.connect_over_cdp('http://127.0.0.1:9223', timeout=5000)
                page = choose_page(browser,root)
                if page is None:
                    if not read_state(root).get('paused'):
                        write_state(root, 'unknown', paused=True)
                    return
                auto = not check and auto_retry_due(root)
                state = recover(page, config['sender'], password, root, requested=bool(check), dismiss_passkey=cancel_browser_passkey, auto=auto)
                if state.get('phase') in INCIDENTS:
                    log_incident(root, state['phase'], urlsplit(page.url).path)
                # Stopping Playwright disconnects CDP; never close the user's browser.
        except Exception as error:
            if not read_state(root).get('paused'):
                write_state(root, 'browser_unavailable')
                log_incident(root, 'browser_unavailable')
            # Exceptions may include field values. Never print them or a traceback:
            # keep only the error type and the code lines it passed through.
            log_incident(root, 'error', where_failed(error))
        finally:
            if check and pending_check(root) == check:
                (root/'auth-check.json').unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', type=Path, required=True)
    args = parser.parse_args()
    config = json.loads(args.config.read_text())
    credential = Path(os.environ['CREDENTIALS_DIRECTORY'])/'outlook-password'
    try:password = credential.read_text(encoding='utf-8')
    except (OSError,UnicodeError):raise SystemExit('Credencial no disponible') from None
    if not password or len(password) > 1024:
        raise SystemExit('Credencial no disponible')
    # A CDP call or Playwright teardown can hang below its Python timeout.
    # SIGALRM terminates this service process, releasing its flock. systemd
    # cleans its driver and restarts it; the external Chromium stays open.
    import signal
    def guarded():
        signal.alarm(55)
        try:
            probe(config, password)
        finally:
            signal.alarm(0)
    watch(Path(config['state_dir']), guarded)


# Outlook is used on demand (monthly hours, invoice mail). Observing the
# session every few minutes is enough to re-enter an expired login before it
# is needed; «Comprobar acceso» in Gestify still gets an answer within seconds
# because a pending request is read from a local file between observations.
OBSERVE_EVERY = 300
REQUEST_POLL = 5


def watch(root, observe, clock=time.monotonic, sleep=time.sleep, rounds=None):
    last = None
    while rounds is None or rounds > 0:
        if (last is None or pending_check(root) or clock()-last >= OBSERVE_EVERY
                or approval_pending(read_state(root))):
            observe()
            last = clock()
        sleep(REQUEST_POLL)
        if rounds is not None:
            rounds -= 1


if __name__ == '__main__':
    main()
