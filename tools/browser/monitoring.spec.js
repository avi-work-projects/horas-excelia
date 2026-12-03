const {test,expect}=require('@playwright/test');
/* Monitoring (v586): semana laborable elegida en el calendario, barra fina que
   late mientras avisa y panel propio, el primero, en Recordatorios. */
test.use({timezoneId:'Europe/Madrid'});
const SHOTS=process.env.MON_SHOTS||'';
async function shot(page,name,loc){if(SHOTS)await (loc||page).screenshot({path:SHOTS+'/'+name+'.png'});}
test.beforeEach(async({page})=>{
  await page.setViewportSize({width:400,height:880});
  await page.clock.setFixedTime(new Date('2026-12-03T10:00:00+01:00'));
  await page.addInitScript(()=>{if(localStorage.getItem('excelia-events-v1'))return; // la recarga conserva lo guardado
    localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');
    localStorage.setItem('excelia-horas-v3',JSON.stringify({days:{'2026-12-08':{type:'festivo'}},sent:{'2026-11-30':true,'2026-12-07':true,'2026-12-14':true,'2026-12-21':true,'2026-12-28':true,'2027-01-04':true,'2027-01-11':true}}));
    localStorage.setItem('excelia-events-v1',JSON.stringify([{id:'cena',kind:'puntual',type:'Cena',title:'Cena con amigos',start:'2026-12-09',end:'2026-12-09',time:'21:00',color:'#6574c4'}]));
    sessionStorage.setItem('excelia-popup-dismissed','1');});
});
test('Monitoring: alta por semana, días laborables, barra que late y aviso el primero',async({page})=>{
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto('/');
  // En diciembre el aviso del CSV de 2027 abriría Recordatorios: se da por exportado.
  await page.evaluate(()=>{ST['2026-12-08']={type:'festivo'};csvRecordExport(2027,csvYearContent(2027));closeHomePopup();});
  await page.locator('#eventsBtn').click();await expect(page.locator('#eventsOverlay')).toHaveClass(/open/);
  await page.evaluate(()=>openEvForm(null));await expect(page.locator('#evFormOv')).toHaveClass(/open/);
  await page.locator('.ev-kind-btn[data-kind="grande"]').click();
  await page.locator('#evFTypePicker [data-type="Monitoring"]').click();
  await expect(page.locator('#evFTitle')).toHaveValue('Monitoring');
  await expect(page.locator('#evFDateRow')).toBeHidden();await expect(page.locator('#evFTitle')).toBeVisible();await expect(page.locator('.ev-title-box')).toHaveJSProperty('offsetWidth',await page.locator('#evFNote').evaluate(e=>e.offsetWidth));await expect(page.locator('#evFViajeBox')).toBeHidden();
  await expect(page.locator('#evFMonWeek')).toHaveText(/Elegir semana/);
  await shot(page,'1-form');
  await page.locator('#evFMonWeek').click();await expect(page.locator('#monWkOv')).toHaveClass(/open/);
  await page.waitForTimeout(400);await shot(page,'2-semana');
  await page.locator('#monWkOv .ev-week-outer').filter({has:page.locator('.ev-cell[data-ds="2026-12-07"]')}).click();
  await expect(page.locator('#monWkWrap')).toHaveCount(0,{timeout:2000});
  await expect(page.locator('[data-mon-day]')).toHaveCount(5);
  await expect(page.locator('[data-mon-day="2026-12-08"]')).toHaveAttribute('aria-pressed','false'); // festivo
  await expect(page.locator('#evFMonWeekText')).toHaveText('7–11 dic');
  await page.locator('[data-mon-day="2026-12-11"]').click(); // quita el viernes
  await shot(page,'3-dias');
  await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
  const ev=await page.evaluate(()=>EVENTS.find(e=>e.type==='Monitoring'));
  expect(ev.kind).toBe('grande');expect(ev.monitoring.days).toEqual(['2026-12-07','2026-12-09','2026-12-10']);
  expect(ev.start).toBe('2026-12-07');expect(ev.end).toBe('2026-12-11'); // la barra cubre la semana entera
  // Calendario de 1 mes: barra fina que late.
  await page.evaluate(()=>{_switchEvView('cal');EV_YEAR=2026;EV_MONTH=11;refreshEvents();});
  const bar=page.locator('.ev-multi-bar[data-id="'+ev.id+'"]').first();
  await expect(bar).toHaveClass(/ev-bar-sm/);await expect(bar).toHaveClass(/ev-bar-alert/);
  expect(await bar.evaluate(e=>getComputedStyle(e).animationName)).toBe('ev-monitoring-pulse');
  expect(await bar.getAttribute('style')).toContain('repeating-linear-gradient'); // martes festivo y viernes sin turno, rayados
  await shot(page,'4-calendario');
  // Recordatorios se abre solo (cada 6 h o con un aviso nuevo) y Monitoring va el primero.
  await page.reload();await expect(page.locator('#homePopup')).toBeVisible();
  await expect(page.locator('#homePopupContent>:first-child')).toHaveClass(/home-reminder-monitoring/);
  await expect(page.locator('.home-reminder-monitoring')).toContainText('Empieza el lunes 7/12');
  await expect(page.locator('.home-monitoring-day.on')).toHaveCount(3);
  await shot(page,'5-recordatorios',page.locator('.home-popup'));
  await page.locator('#homePopupClose').click();
  await page.reload();await page.waitForTimeout(500);await expect(page.locator('#homePopup')).toBeHidden();
  // La campana ofrece la alarma del día que toca.
  await page.evaluate(()=>openHomePopup(true));
  await page.locator('.home-reminder-monitoring [data-reminder-alarm]').click();
  await expect(page.locator('#evAlarmOv')).toHaveClass(/open/);
  // Durante el turno: «Hoy · día 2 de 3».
  await page.clock.setFixedTime(new Date('2026-12-09T09:00:00+01:00'));
  await page.reload();await expect(page.locator('.home-reminder-monitoring')).toContainText('Hoy · día 2 de 3');
  expect(errs).toEqual([]);
});
test('Monitoring: desde un día del calendario la semana ya viene elegida',async({page})=>{
  await page.goto('/');
  await page.evaluate(()=>{csvRecordExport(2027,csvYearContent(2027));closeHomePopup();openEvents();openEvForm(null,'2026-12-16');});await expect(page.locator('#evFormOv')).toHaveClass(/open/);
  await page.locator('.ev-kind-btn[data-kind="grande"]').click();
  await page.locator('#evFTypePicker [data-type="Monitoring"]').click();
  await expect(page.locator('#evFMonWeekText')).toHaveText('14–18 dic');
  await expect(page.locator('[data-mon-day]')).toHaveCount(5);
  await expect(page.locator('#monWkOv')).toHaveCount(0); // no pide la semana; el botón sigue para cambiarla
});
test('Monitoring: una semana que cruza de mes es una sola barra y su título late con ella',async({page})=>{
  await page.addInitScript(()=>{localStorage.setItem('excelia-events-v1',JSON.stringify([{id:'mon',kind:'grande',type:'Monitoring',title:'Monitoring',start:'2026-11-30',end:'2026-12-04',color:'#ff0f7b',monitoring:{days:['2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04']}}]));});
  await page.goto('/');
  await page.evaluate(()=>{closeHomePopup();openEvents();_switchEvView('cal');EV_YEAR=2026;EV_MONTH=11;refreshEvents();});
  await expect(page.locator('#eventsOverlay .ev-month-wrap .ev-multi-bar[data-id="mon"]')).toHaveCount(1);
  await expect(page.locator('#eventsOverlay .ev-month-wrap .ev-month-title[data-title-for="mon"]')).toHaveClass(/ev-title-alert/);
});
test('Monitoring: una sola barra continua en la línea de abajo aunque otra barra fina empiece a mitad de semana',async({page})=>{
  await page.addInitScript(()=>{localStorage.setItem('excelia-events-v1',JSON.stringify([
    {id:'mon',kind:'grande',type:'Monitoring',title:'Monitoring',start:'2026-12-07',end:'2026-12-11',color:'#ff0f7b',monitoring:{days:['2026-12-07','2026-12-09','2026-12-10']}},
    {id:'otro',kind:'grande',type:'Otros',title:'Curso',start:'2026-12-09',end:'2026-12-12',color:'#ff6b6b',barSize:'sm'}]));});
  await page.goto('/');
  await page.evaluate(()=>{csvRecordExport(2027,csvYearContent(2027));closeHomePopup();_switchEvView('cal');EV_YEAR=2026;EV_MONTH=11;openEventsAt();});
  await expect(page.locator('#eventsOverlay')).toHaveClass(/open/);
  await expect(page.locator('.ev-multi-bar[data-id="mon"]')).toHaveCount(1);
  const [mon,curso]=await Promise.all(['mon','otro'].map(id=>page.locator('.ev-multi-bar[data-id="'+id+'"]').first().boundingBox()));
  expect(curso.y+curso.height/2).toBeLessThan(mon.y+mon.height/2); // Curso encima de Monitoring
});
