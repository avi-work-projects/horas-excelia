const {test,expect}=require('@playwright/test');
/* Fecha fija por defecto (cada prueba puede fijar otra): en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
test.use({timezoneId:'Europe/Madrid'});
/* Recordatorios (v584): la campana de cada fila abre el mismo panel de alarma
   que Próximos (eventos) o Cumpleaños, encima de Recordatorios. */
test.beforeEach(async({page})=>{
  await page.setViewportSize({width:400,height:880});
  await page.clock.setFixedTime(new Date('2026-12-01T10:00:00+01:00'));
  await page.addInitScript(()=>{
    localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');
    localStorage.setItem('excelia-alarm-url','https://example.invalid/x');
    localStorage.setItem('excelia-bdays-v1',JSON.stringify([{name:'Carlos Ruiz',day:1,month:12,vip:true},{name:'Rafa Martín',day:2,month:12}]));
    localStorage.setItem('excelia-events-v1',JSON.stringify([{id:'cena',kind:'puntual',type:'Cena',title:'Cena con amigos',start:'2026-12-01',end:'2026-12-01',time:'21:00',color:'#a78bfa',note:'Mesa en la terraza'}]));
  });
  await page.goto('/');await page.evaluate(()=>openHomePopup(true));await expect(page.locator('#homePopup')).toBeVisible();
});
test('Recordatorios: campanas de eventos y cumpleaños',async({page})=>{
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  const row=page.locator('[data-reminder-id=cena]');
  await expect(row.locator('[data-reminder-alarm]')).toHaveAttribute('title','Crear alarma');
  await row.locator('[data-reminder-alarm]').click();await page.waitForTimeout(500);
  await expect(page.locator('#evAlarmOv')).toHaveClass(/open/);
  await expect(row).not.toHaveAttribute('open','');
  await page.goBack({waitUntil:'commit'}).catch(()=>{});await page.waitForTimeout(600);
  await expect(page.locator('#evAlarmWrap')).toHaveCount(0);await expect(page.locator('#homePopup')).toBeVisible();
  await page.locator('[data-reminder-birthday] [data-reminder-alarm]').nth(1).click();await page.waitForTimeout(500);
  await expect(page.locator('#bdAlarmOv')).toHaveClass(/open/);
  await page.locator('#bdAlarmOv').click({position:{x:10,y:10}});await page.waitForTimeout(600);
  await expect(page.locator('#homePopup')).toBeVisible();
  // Con la alarma marcada, la campana se rellena tras repintar.
  await page.evaluate(()=>{setEvAlarmState('cena',true);homeReminderRefresh();});
  await expect(row.locator('[data-reminder-alarm]')).toHaveClass(/on/);
  // Editar evento desde ese panel abre la ficha en Eventos.
  await row.locator('[data-reminder-alarm]').click();await page.waitForTimeout(500);
  await page.locator('#evAlarmEdit').click();await page.waitForTimeout(900);
  await expect(page.locator('#homePopup')).toBeHidden();
  await expect(page.locator('#eventsOverlay')).toHaveClass(/open/);
  await expect(page.locator('#evFTitle')).toHaveValue('Cena con amigos');
  expect(errs).toEqual([]);
});
