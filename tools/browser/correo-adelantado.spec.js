const {test,expect}=require('./fixtures.cjs');
const base='https://kairo.test.ts.net/';
test('Un correo enviado antes de tiempo es un aviso ámbar que permite programar otro',async({page,context},info)=>{
  await page.setViewportSize({width:393,height:850});
  await page.clock.setFixedTime(new Date('2026-12-31T12:05:00+01:00'));
  await context.route(base+'**',route=>route.fulfill({status:503,json:{}}));
  await page.goto('/');await page.waitForTimeout(400);
  const aceptar=extra=>page.evaluate(({b,extra})=>{
    document.getElementById('homePopup')?.remove();document.documentElement.setAttribute('data-theme','light');
    const data=invoiceData();data.config.kairoUrl=b+'facturas/';invoiceSave(data);CY=2027;CM=0;HOURS_JOBS=[];rememberKairoVpn();
    hoursAcceptSnapshot({period:'2027-01',checkedAt:new Date().toISOString(),verified:true,rows:hoursScopeKeys('2027-01').map(key=>({key,state:'sent',...(key==='2027-01-04'?extra:{})}))},hoursKairoUrl());render();
    window.abierto=[];openHoursReview=k=>abierto.push('semana '+k);openMailCalendar=()=>abierto.push('agenda');
  },{b:base,extra});
  await aceptar({early:true,sentAt:'2026-12-21T20:00:00+01:00',dueAt:'2027-01-08T08:00:00+01:00'});
  const card=page.locator('.week-card[data-week="2027-01-04"]'),badge=card.locator('.hours-week-badge');
  const comprobar=async()=>{
    await expect(badge).toHaveText('Enviada antes');await expect(badge).toHaveClass(/week-badge-early/);
    await expect(card.locator('.hours-week-readonly')).toHaveText('Enviada 21/12 · Toca 08/01');
  };
  await comprobar();await page.evaluate(()=>paintHoursStatus());await comprobar();
  expect(await badge.evaluate(el=>{const p=document.createElement('i');p.style.color='var(--c-yellow)';el.append(p);const same=getComputedStyle(p).color===getComputedStyle(el).color;p.remove();return same;})).toBe(true);
  expect(await page.evaluate(()=>{const s=homeSubmissionStatus(CY,CM);return [s.complete,s.review,homeSubmissionWarnings(CY,CM).length];})).toEqual([true,false,0]);
  await page.screenshot({path:info.outputPath('correo-adelantado.png')});
  await badge.click();await page.locator('.week-card[data-week="2027-01-11"] .hours-week-badge').click();
  expect(await page.evaluate(()=>abierto)).toEqual(['semana 2027-01-04','agenda']);
  await page.evaluate(()=>{HOURS_CACHE=hoursCacheRead();render();});await comprobar();
  await page.clock.setFixedTime(new Date('2027-01-08T08:01:00+01:00'));await page.evaluate(()=>render());
  await expect(badge).toHaveText('Enviada');await expect(card.locator('.hours-week-readonly')).toHaveCount(0);
  await page.clock.setFixedTime(new Date('2026-12-31T12:06:00+01:00'));
  await page.evaluate(()=>{const days=hoursWeekDays('2027-01-04');window._d=days;});
  await aceptar({state:'scheduled',reissue:true,days:await page.evaluate(()=>_d),schedule:'2027-01-08T08:00:00+01:00'});
  await expect(badge).toHaveText('Programada');
});
