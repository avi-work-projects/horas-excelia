"""Synthetic sign-in transitions. No real credential, browser session or mail."""
import json
import tempfile
import unittest
import threading
from http.server import ThreadingHTTPServer
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from outlook_auth import recover, public_state, read_state, write_state, choose_page, request_check, pending_check

SENDER = 'person@example.invalid'
SECRET = 'synthetic-only-never-a-real-password'


class Locator:
    def __init__(self, page, name): self.page, self.name = page, name
    def count(self): return int(self.is_visible())
    def is_visible(self):
        if self.name == 'other_account': return self.page.phase == 'account'
        if self.name == 'rejected': return self.page.phase in ('rejected','expired','empty')
        if self.name == 'number': return bool(getattr(self.page,'number',None))
        if self.name == 'remember': return self.page.phase == 'mfa'
        return self.name == self.page.phase or self.name == 'next' and self.page.phase in ('username','password','stay_signed_in')
    def nth(self, _): return self
    @property
    def first(self): return self
    def is_checked(self): return getattr(self.page,'remembered',False)
    def check(self, **_): self.page.remembered = True
    def inner_text(self, **_):
        if self.name == 'number': return self.page.number
        if self.page.phase == 'empty': return 'Please enter your password.'
        return 'Sorry, your sign-in timed out. Please sign in again.' if self.page.phase == 'expired' else 'Your account or password is incorrect.'
    def fill(self, value): self.page.fills.append((self.name,value))
    def input_value(self, **_):
        if getattr(self.page,'drops_fill',0):
            self.page.drops_fill-=1;return ''
        return next((v for k,v in reversed(self.page.fills) if k==self.name),'')
    def click(self, **_):
        self.page.clicks += 1
        self.page.phase = self.page.transitions.pop(0)
    def get_attribute(self, _): return SENDER
    def evaluate_all(self, _): return getattr(self.page,'tree',[])
    def evaluate(self, _): self.click()


class Page:
    def __init__(self, phase='username', transitions=None, host='login.microsoftonline.com'):
        self.phase, self.transitions = phase, list(transitions or [])
        self.host, self.fills, self.clicks = host, [], 0
    @property
    def url(self): return 'https://'+('outlook.office.com/mail/' if self.phase in ('ready','mail_loading') else self.host+('/common/bridge/fido' if self.phase=='passkey_choice' else '/common/login'))
    def locator(self, selector):
        name = {'#otherTile':'other_account','#i0116':'username','#i0118':'password','#idSIButton9':'next',
                '#i0116:not([aria-hidden="true"])':'username','#i0118:not([aria-hidden="true"])':'password',
                '#idDiv_SAOTCAS_Title':'mfa','#passwordError':'rejected',
                '#KmsiDescription':'stay_signed_in','#tilesHolder [data-test-id]':'account',
                '#idBtn_Back':'passkey_choice','#idRichContext_DisplaySign':'number',
                '#idChkBx_SAOTCAS_TD':'remember'}.get(selector,'absent')
        return Locator(self,name)
    def get_by_text(self, _):
        if _.pattern.startswith('^(Use my password'):
            return Locator(self,'password_choice')
        return Locator(self,'password' if getattr(self,'correct_account',True) else 'absent')
    def get_by_role(self, role, name=None):
        return Locator(self,'password_choice' if role=='button' and getattr(self,'choice_button',False) else 'absent')
    def goto(self,*_,**__):self.phase='username'


class AuthTests(unittest.TestCase):
    def run_auth(self, page, root):
        with patch('outlook_auth.mailbox_matches', side_effect=lambda p,s:p.phase=='ready'):
            return recover(page,SENDER,SECRET,root,sleep=lambda _:None)

    def test_known_username_password_and_stay_signed_in(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page(transitions=['password','stay_signed_in','ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual(page.fills,[('username',SENDER),('password',SECRET)])
            self.assertEqual(page.clicks,3)
            self.assertNotIn(SECRET,(Path(root)/'auth-status.json').read_text())
            self.assertEqual(set(public_state(root)),{'phase','checkedAt'})

    def test_password_choice_then_verified_account_password(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('password_choice',['password','ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual(page.fills,[('password',SECRET)])
            self.assertEqual(page.clicks,2)

    def test_microsoft_passkey_preference_returns_to_password_once(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('account',['passkey_choice','password_choice','password','ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual(page.fills,[('password',SECRET)])
            self.assertEqual(page.clicks,4)
        with tempfile.TemporaryDirectory() as root:
            page=Page('passkey_choice',['passkey_choice'])
            self.assertEqual(self.run_auth(page,root)['phase'],'unknown')
            self.assertEqual(page.clicks,1)

    def test_passkey_back_to_account_picker_uses_configured_username_once(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('account',['passkey_choice','account','username','password','ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual(page.fills,[('username',SENDER),('password',SECRET)])

    def test_passkey_after_password_waits_for_mfa_without_touching_the_picker(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('password',['passkey_choice'])
            with patch('outlook_auth.cancel_browser_passkey') as dismiss:
                result=recover(page,SENDER,SECRET,root,sleep=lambda _:None,dismiss_passkey=dismiss)
            self.assertEqual(result['phase'],'mfa')
            self.assertTrue(result['paused'])
            dismiss.assert_not_called()

    def test_explicit_check_recovers_old_unknown_pause_on_recognized_account(self):
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'unknown',paused=True)
            page=Page('account',['password','ready'])
            self.run_auth(page,root);self.assertEqual(page.clicks,0)
            with patch('outlook_auth.mailbox_matches',side_effect=lambda p,s:p.phase=='ready'):
                self.assertEqual(recover(page,SENDER,SECRET,root,sleep=lambda _:None,requested=True)['phase'],'ready')
            self.assertEqual(page.fills,[('password',SECRET)])

    def test_slow_mailbox_load_does_not_report_a_failed_login(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('password',['mail_loading'])
            self.assertEqual(self.run_auth(page,root)['phase'],'checking')
            self.assertFalse(read_state(root)['paused'])
            page.phase='ready'
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual(page.clicks,1)

    def test_explicit_check_retries_after_mfa_only_on_request(self):
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'mfa',paused=True)
            page=Page('password',['ready'])
            self.run_auth(page,root)
            self.assertEqual(page.fills,[])
            self.assertEqual(self.run_check(page,root)['phase'],'ready')
            self.assertEqual([v for k,v in page.fills if k=='password'],[SECRET])

    def test_explicit_check_publishes_the_authenticator_number_until_approved(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('mfa');page.number='85'
            self.assertEqual(self.run_auth(page,root)['phase'],'mfa')
            self.assertNotIn('code',public_state(root))
            self.assertEqual(self.run_check(page,root)['code'],'85')
            self.assertEqual(public_state(root)['code'],'85')
            self.assertTrue(page.remembered)
            page.phase,page.number='ready',None
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertNotIn('code',public_state(root))

    def test_check_after_a_denied_request_starts_a_fresh_sign_in(self):
        # «Request denied» keeps the MFA title but cannot send another request.
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'mfa',paused=True)
            page=Page('mfa',['mfa'])
            page.goto=lambda *a,**k:(setattr(page,'phase','password'),setattr(page,'number','77'))
            state=self.run_check(page,root)
            self.assertEqual((state['phase'],state.get('code')),('mfa','77'))
            self.assertEqual([v for k,v in page.fills if k=='password'],[SECRET])

    def test_check_on_an_unrecognized_denied_screen_starts_a_fresh_sign_in(self):
        # Microsoft's «Request denied» matches no known form ('checking').
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'mfa',paused=True)
            page=Page('denied',['mfa'])
            page.goto=lambda *a,**k:(setattr(page,'phase','password'),setattr(page,'number','31'))
            self.assertEqual(self.run_auth(page,root)['phase'],'mfa')
            self.assertEqual(page.fills,[])
            state=self.run_check(page,root)
            self.assertEqual((state['phase'],state.get('code')),('mfa','31'))

    def test_approved_number_waits_for_the_mailbox_while_outlook_loads(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('mfa');page.number='25'
            self.run_check(page,root)
            page.phase,page.number='mail_loading',None
            seen=[]
            def later(_):
                seen.append(1)
                if len(seen)==3:page.phase='ready'
            with patch('outlook_auth.mailbox_matches', side_effect=lambda p,s:p.phase=='ready'), \
                 patch('outlook_auth.screen', side_effect=lambda p,s:'ready' if p.phase=='ready' else 'unknown'):
                state=recover(page,SENDER,SECRET,root,sleep=later)
            self.assertEqual(state['phase'],'ready')

    def test_denied_request_clears_the_number(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('mfa');page.number='42'
            self.run_check(page,root)
            page.number=None
            state=self.run_auth(page,root)
            self.assertEqual((state['phase'],'code' in public_state(root)),('mfa',False))

    def test_explicit_check_never_retries_rejection_or_unknown_host(self):
        for phase in ('rejected','unknown'):
            with tempfile.TemporaryDirectory() as root:
                write_state(root,phase,paused=True)
                page=Page('password',['ready'],host='other.invalid' if phase=='unknown' else 'login.microsoftonline.com')
                recover(page,SENDER,SECRET,root,sleep=lambda _:None,requested=True)
                self.assertEqual(page.fills,[])

    def test_check_queue_coalesces_and_keeps_pause_private(self):
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'unknown',paused=True)
            first=request_check(root)
            self.assertEqual(first,request_check(root))
            self.assertEqual(public_state(root)['phase'],'checking')
            self.assertTrue(read_state(root)['paused'])
            with patch('outlook_auth.time.time',return_value=first['requestedAt']+91):
                self.assertIsNone(pending_check(root))
                self.assertEqual(public_state(root)['phase'],'unknown')

    def test_mfa_pauses_and_never_repeats_after_restart(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page(transitions=['password','mfa'])
            self.assertEqual(self.run_auth(page,root)['phase'],'mfa')
            self.assertTrue(read_state(root)['paused'])
            self.run_auth(page,root);self.assertEqual(page.clicks,2)
            page.phase='ready';self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertFalse(read_state(root)['paused'])

    def run_check(self, page, root):
        with patch('outlook_auth.mailbox_matches', side_effect=lambda p,s:p.phase=='ready'):
            return recover(page,SENDER,SECRET,root,sleep=lambda _:None,requested=True)

    def test_timed_out_form_is_not_a_rejected_password_and_restarts_on_check(self):
        # Microsoft shows «sign-in timed out» under the password field; a pause
        # recorded as 'rejected' for it is released by an explicit check.
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'rejected',paused=True)
            page=Page('expired',['password','ready'])
            self.assertEqual(self.run_check(page,root)['phase'],'ready')
            self.assertEqual([v for k,v in page.fills if k=='password'],[SECRET])

    def test_empty_password_message_restarts_sign_in_instead_of_rejecting(self):
        # 19/12: Microsoft answered «Please enter your password» (the form was redrawn
        # after filling). That is not a wrong password and must not latch forever.
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'rejected',paused=True)
            page=Page('empty',['password','ready'])
            self.assertEqual(self.run_check(page,root)['phase'],'ready')
            self.assertEqual([v for k,v in page.fills if k=='password'],[SECRET])

    def test_password_field_that_loses_the_secret_is_filled_again_then_pauses(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('password',['ready']);page.drops_fill=1
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual([v for k,v in page.fills if k=='password'],[SECRET,SECRET])
        with tempfile.TemporaryDirectory() as root:
            page=Page('password',['ready']);page.drops_fill=5
            self.assertEqual(self.run_auth(page,root)['phase'],'unknown')
            self.assertEqual(page.clicks,0)

    def test_outlook_folders_before_the_account_are_still_loading(self):
        from outlook_auth import screen
        page=Page('mail_loading')
        with patch('outlook_auth.mailbox_matches',return_value=False):
            page.tree=['Favoritos','Bandeja de entrada  bandeja de entrada']
            self.assertEqual(screen(page,SENDER),'checking')
            page.tree=['otra.persona@example.invalid']
            self.assertEqual(screen(page,SENDER),'unknown')

    def test_unknown_pause_retries_on_its_own_without_requesting_approval(self):
        from outlook_auth import auto_retry_due
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'unknown',paused=True)
            page=Page('ready');page.goto=lambda *a,**k:setattr(page,'phase','password');page.transitions=['ready']
            page.phase='absent'
            with patch('outlook_auth.mailbox_matches', side_effect=lambda p,s:p.phase=='ready'):
                state=recover(page,SENDER,SECRET,root,sleep=lambda _:None,auto=True)
            self.assertEqual(state['phase'],'ready')
            self.assertEqual([v for k,v in page.fills if k=='password'],[SECRET])
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'unknown',paused=True)
            page=Page('absent');page.goto=lambda *a,**k:setattr(page,'phase','mfa')
            with patch('outlook_auth.mailbox_matches', return_value=False), patch('outlook_auth.ask_approval') as ask:
                state=recover(page,SENDER,SECRET,root,sleep=lambda _:None,auto=True)
            ask.assert_not_called();self.assertEqual(state['phase'],'mfa')
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'unknown',paused=True)
            self.assertTrue(auto_retry_due(root,now=1000))
            self.assertFalse(auto_retry_due(root,now=1000+60))
            self.assertTrue(auto_retry_due(root,now=1000+16*60))
            self.assertTrue(auto_retry_due(root,now=1000+32*60))
            self.assertTrue(auto_retry_due(root,now=1000+48*60))
            self.assertFalse(auto_retry_due(root,now=1000+64*60))
            write_state(root,'rejected',paused=True)
            self.assertFalse(auto_retry_due(root,now=1000+86400*2))

    def test_timed_out_form_waits_for_a_check_while_paused(self):
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'rejected',paused=True)
            page=Page('expired',['password','ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'rejected')
            self.assertEqual(page.fills,[])

    def test_choose_a_way_to_sign_in_uses_the_password_button(self):
        # The new chooser repeats «Use my password» in a list item and a button.
        with tempfile.TemporaryDirectory() as root:
            page=Page('password_choice',['password','ready']);page.choice_button=True
            many=type('Many',(),{'count':lambda self:2,'is_visible':lambda self:True})()
            original=page.get_by_text
            page.get_by_text=lambda p:many if p.pattern.startswith('^(Use my password') else original(p)
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual([v for k,v in page.fills if k=='password'],[SECRET])

    def test_rejected_password_latches_one_attempt(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('password',['rejected'])
            self.assertEqual(self.run_auth(page,root)['phase'],'rejected')
            for _ in range(3): self.run_auth(page,root)
            self.assertEqual(page.clicks,1)

    def test_unknown_host_never_receives_password(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('password',host='login.microsoftonline.com.attacker.invalid')
            self.assertEqual(self.run_auth(page,root)['phase'],'unknown')
            self.assertEqual(page.fills,[]);self.assertEqual(page.clicks,0)

    def test_password_for_another_account_is_not_filled(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('password',['ready']);page.correct_account=False
            self.assertEqual(self.run_auth(page,root)['phase'],'unknown')
            self.assertEqual(page.fills,[])

    def test_status_never_exposes_private_fields(self):
        with tempfile.TemporaryDirectory() as root:
            (Path(root)/'auth-status.json').write_text(json.dumps({'phase':'mfa','password':SECRET}))
            self.assertNotIn(SECRET,json.dumps(public_state(root)))
            self.assertEqual(public_state(root)['phase'],'mfa')

    def test_interrupted_attempt_is_not_replayed_and_wait_is_bounded(self):
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'reauthenticating',paused=True)
            page=Page('password',['ready'])
            self.run_auth(page,root);self.assertEqual(page.fills,[])
            write_state(root,'waiting')
            loading=Page('loading')
            self.assertEqual(self.run_auth(loading,root)['phase'],'unknown')
            self.assertTrue(read_state(root)['paused'])

    def test_account_picker_only_uses_the_matching_tile(self):
        with tempfile.TemporaryDirectory() as root:
            page=Page('account',['password','ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual(page.fills,[('password',SECRET)])

    def test_corrupt_state_requires_review_instead_of_replaying_password(self):
        with tempfile.TemporaryDirectory() as root:
            (Path(root)/'auth-status.json').write_text('{broken')
            page=Page('password',['ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'unknown')
            self.assertEqual(page.fills,[])
            self.assertEqual(public_state(root)['phase'],'unknown')

    def test_replacing_secret_explicitly_allows_a_fresh_login(self):
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'waiting')
            page=Page('rejected',['password','ready'])
            self.assertEqual(self.run_auth(page,root)['phase'],'ready')
            self.assertEqual(page.clicks,2)

    def test_mail_tab_identity_survives_redirects_and_ignores_old_login_tabs(self):
        with tempfile.TemporaryDirectory() as root:
            pages=[SimpleNamespace(url=url) for url in ['https://outlook.office.com/mail/','https://login.microsoftonline.com/common/authorize','https://login.microsoftonline.com/common/login']]
            context=SimpleNamespace(pages=pages)
            def session(page):return SimpleNamespace(send=lambda _:dict(targetInfo=dict(targetId=str(pages.index(page)))),detach=lambda:None)
            context.new_cdp_session=session
            for page in pages:page.context=context
            browser=SimpleNamespace(contexts=[context])
            self.assertIs(choose_page(browser,root),pages[0])
            pages[0].url='https://login.microsoftonline.com/common/password'
            self.assertIs(choose_page(browser,root),pages[0])
            pages[1].url='https://outlook.office.com/mail/'
            pages[0].url='https://outlook.office.com/mail/drafts'
            self.assertIsNone(choose_page(browser,root))

    def test_health_endpoint_checks_owner_origin_and_exposes_no_secret(self):
        from hours_service import make_handler
        from hours_store import Store
        with tempfile.TemporaryDirectory() as root:
            write_state(root,'mfa',paused=True)
            cfg={'private_origin':'https://kairo.invalid','app_origin':'https://app.invalid','owner':'test-owner','sender':SENDER}
            handler=make_handler(cfg,Store(root),lambda *_:self.fail('No debe consultar Outlook'))
            server=ThreadingHTTPServer(('127.0.0.1',0),handler)
            thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
            headers={'Host':'kairo.invalid','Origin':'https://app.invalid','Tailscale-User-Login':'test-owner'}
            url='http://127.0.0.1:'+str(server.server_port)+'/auth-status'
            try:
                with urlopen(Request(url,headers=headers),timeout=3) as response:
                    value=json.load(response);self.assertEqual(value['phase'],'mfa');self.assertEqual(set(value),{'phase','checkedAt'})
                for change in ({'Origin':'https://other.invalid'},{'Tailscale-User-Login':'other'}):
                    with self.assertRaises(HTTPError) as failure:urlopen(Request(url,headers=headers|change),timeout=3)
                    self.assertEqual(failure.exception.code,403)
                check_url=url.replace('/auth-status','/auth-check')
                body=b'{"action":"check"}'
                for change in ({'Origin':'https://other.invalid'},{'Tailscale-User-Login':'other'},{'Content-Type':'text/plain'}):
                    with self.assertRaises(HTTPError) as failure:urlopen(Request(check_url,data=body,headers=headers|{'Content-Type':'application/json'}|change),timeout=3)
                    self.assertEqual(failure.exception.code,403)
                self.assertIsNone(pending_check(root))
                with urlopen(Request(check_url,data=body,headers=headers|{'Content-Type':'application/json'}),timeout=3) as response:
                    self.assertEqual(response.status,202)
                self.assertEqual(read_state(root)['phase'],'mfa')
                self.assertIsNotNone(pending_check(root))
            finally:server.shutdown();server.server_close();handler.jobs.close();thread.join(timeout=3)


if __name__ == '__main__': unittest.main()
