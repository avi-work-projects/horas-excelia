const {test,expect}=require('@playwright/test');
require('./vpn-confirmation-fixture.cjs').confirmedVpn(test,'https://home-maintenance.test.ts.net');
/* Fecha fija por defecto (cada prueba puede fijar otra): en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
const origin='https://home-maintenance.test.ts.net/';
async function setup(page,context,{queued=false}={}){
  const calls={hours:0,invoices:[],jobs:0},jobId='10000000-0000-4000-8000-000000000001';let phase='running',offline=false,bundle;
  await page.clock.setFixedTime(new Date('2027-02-01T12:00:00+01:00'));
  await context.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');if(!localStorage.getItem('excelia-invoices-v1'))localStorage.setItem('excelia-invoices-v1',JSON.stringify({config:{kairoUrl:'https://home-maintenance.test.ts.net/facturas/'},months:{}}));});
  await context.route(origin+'facturas/gestify-status?**',async route=>{
    const period=new URL(route.request().url()).searchParams.get('period');calls.invoices.push(period);
    if(offline)return route.abort();
    await route.fulfill({json:{period,state:'scheduled',generated:true,issued:true,scheduled:true,sent:false,scheduledDate:period+'-19'},headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await context.route(origin+'horas/status?**',async route=>{
    calls.hours++;if(offline)return route.abort();
    const requested=new URL(route.request().url()).searchParams.get('period');
    if(requested==='2027-09')return route.fulfill({json:{phase:'done',result:{periods:[]}}});
    bundle=await page.evaluate(requested=>({periods:[-1,0,1].map(offset=>{const d=new Date(Number(requested.slice(0,4)),Number(requested.slice(5))-1+offset,1),period=mkey(d.getFullYear(),d.getMonth());return {period,checkedAt:new Date().toISOString(),verified:true,rows:hoursScopeKeys(period).map(key=>({key,state:'scheduled',days:hoursWeekDays(key),schedule:homeWeekSchedule(key).date+'T08:00:00+01:00'}))};})}),requested);
    await route.fulfill({status:queued?202:200,json:queued?{jobId,kind:'status',phase:'queued'}:{phase:'done',result:bundle},headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await context.route(origin+'horas/jobs/**',route=>{calls.jobs++;if(offline)return route.abort();return route.fulfill({json:{jobId,kind:'status',phase,...(phase==='done'?{result:bundle}:{})},headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});});
  await context.route(origin+'horas/auth-status',route=>route.fulfill({json:{phase:'disabled'},headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}}));
  await context.route('**/horas/reachable',r=>r.fulfill({json:{service:'kairo-hours'},headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.goto('/');
  await expect.poll(()=>calls.hours).toBe(1);
  if(queued)await expect.poll(()=>page.evaluate(()=>HOURS_JOBS.length)).toBe(1);
  else await expect(page.locator('.home-submission.complete')).toContainText('Correos al día');
  await expect.poll(()=>calls.invoices.length).toBe(3);
  return {calls,finish(){phase='done';},offline(){offline=true;},online(){offline=false;}};
}

test('los pendientes ordinarios no piden revisar cambios y la factura espera a su predecesora',async({page,context},info)=>{
  await page.addInitScript(()=>{localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
  await setup(page,context);
  await page.evaluate(()=>{
    const data=INVOICE_HOME_CACHE.periods['2027-02'].data;
    Object.assign(data,{state:'missing',scheduled:false,sent:false,scheduledDate:null});
    INVOICE_HOME_CACHE.periods['2027-01'].data.state='draft';
    render();
  });
  const invoice=page.locator('#homeInvoiceStatus');
  await expect(invoice).toContainText('El envío de la factura del mes anterior');
  await expect(invoice.locator('[data-home-invoice=send]')).toHaveCount(0);
  await expect(invoice.locator('em')).toHaveCount(0);await expect(invoice.locator('.home-invoice-rule').first()).toHaveCSS('font-style','normal');
  await page.evaluate(()=>{
    INVOICE_HOME_CACHE.periods['2027-01'].data.state='scheduled';
    render();
  });
  await expect(invoice.locator('[data-home-invoice=send]')).toBeVisible();
  await expect(invoice).not.toContainText('Pendiente de preparar');
  await expect(invoice.locator('.home-invoice-deadline')).toContainText('Debe programarse en los próximos');
  await page.screenshot({path:info.outputPath('home-factura-v537.png'),animations:'disabled'});
  await page.evaluate(()=>{
    hoursCachedWeek(homeSubmissionWeeks(CY,CM)[2].key).state='blocked-previous';render();
  });
  await expect(page.locator('.home-submission')).toContainText('Correos pendientes de programar');
  await expect(page.locator('[data-hours-review]')).toHaveAccessibleName('Programar pendientes');
  await expect(page.locator('.home-submission')).not.toContainText('Revisar cambios');
  await expect(invoice).toContainText('Los envíos de horas de este mes');
  await page.screenshot({path:info.outputPath('home-pendientes-v537.png'),animations:'disabled'});
});

test('la última sincronización sobrevive a otra pestaña, una respuesta tardía, meses vacíos y recarga',async({page,context})=>{
  await setup(page,context);
  await page.locator('#homeSyncBtn').click();await page.locator('[data-hours-check]').click();
  await expect(page.locator('#homeSyncResult')).toHaveText('Correos y factura actualizados.');
  const date=await page.locator('#homeSyncDate').textContent();
  await page.locator('[data-close-sync]').click();
  await page.evaluate(()=>{
    const saved=JSON.parse(localStorage.getItem(HOURS_CACHE_KEY));
    HOURS_CACHE=JSON.parse(JSON.stringify(saved));delete HOURS_CACHE.lastMailSync;
    hoursCacheSave();paintHoursStatus();
    CY=2027;CM=8;render();
  });
  await expect(page.locator('#homeSyncDate')).toHaveText(date);
  await page.reload();await expect(page.locator('#homeSyncDate')).toHaveText(date);
});
test('una auditoría de tres meses; navegar, editar, foco y recarga reutilizan los hechos',async({page,context})=>{
  const api=await setup(page,context);
  expect(api.calls.invoices.sort()).toEqual(['2027-01','2027-02','2027-03']);
  await page.evaluate(()=>{CM=0;render();CM=2;render();CM=1;render();window.dispatchEvent(new Event('focus'));window.dispatchEvent(new Event('online'));document.dispatchEvent(new Event('visibilitychange'));});
  await expect(page.locator('.home-submission')).toContainText('Correos al día');expect(api.calls.hours).toBe(1);expect(api.calls.invoices).toHaveLength(3);
  await page.evaluate(()=>{ST['2027-02-09']={type:'vacaciones'};render();});
  await expect(page.locator('.week-card').nth(1).locator('.hours-week-badge')).toContainText('Revisar cambios');expect(api.calls.hours).toBe(1);
  await page.reload();await expect(page.locator('.home-submission.complete')).toContainText('Correos al día');expect(api.calls.hours).toBe(1);expect(api.calls.invoices).toHaveLength(3);
  await expect(page.locator('.hours-verified-note')).toHaveCount(0);
  await page.evaluate(()=>{CY=2025;CM=0;render();});await expect(page.locator('.home-submission')).toContainText('Correos al día');expect(api.calls.hours).toBe(1);expect(api.calls.invoices).toHaveLength(3);
});
test('Acciones desbloquea edición y conserva la programación; V/F/A sombrean toda la celda',async({page,context})=>{
  const api=await setup(page,context),card=page.locator('.week-card').first();
  await expect(card).toHaveClass(/sent/);await card.getByRole('button',{name:'Acciones',exact:true}).click();page.once('dialog',d=>d.accept());await card.getByRole('button',{name:'Editar horas',exact:true}).click();await expect(card).not.toHaveClass(/sent/);
  await card.locator('.day-cell').first().click();await expect(page.locator('#bottomSheet')).toHaveClass(/active/);
  await page.evaluate(()=>{closeSheet();ST['2027-02-01']={type:'vacaciones'};ST['2027-02-02']={type:'festivo'};ST['2027-02-03']={type:'ausencia'};render();});
  await expect(card.locator('.day-hours')).toHaveText(['V','F','A','9h',/6,5\s*h/]);
  const backgrounds=await card.locator('.day-cell').evaluateAll(cells=>cells.map(c=>getComputedStyle(c).backgroundColor));expect(new Set(backgrounds).size).toBe(4);
  expect(await page.evaluate(()=>hoursCachedWeek('2027-02-01').state)).toBe('scheduled');expect(api.calls.hours).toBe(1);
  await card.getByRole('button',{name:'Acciones',exact:true}).click();await expect(card.getByRole('button',{name:'Enviar a Outlook',exact:true})).toBeVisible();await expect(card.locator('.hours-week-badge')).toHaveAccessibleName('Revisar cambios');
  await expect(card.locator('.days-grid')).toHaveCSS('border-top-width','2px');await expect(card.locator('.days-grid')).toHaveCSS('border-bottom-width','2px');
});
test('un trabajo sobrevive al cierre de Gestify y devuelve su resultado sin repetir Outlook',async({page,context})=>{
  const api=await setup(page,context,{queued:true});await expect(page.locator('.hours-job-note')).toContainText('Puedes salir');
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem(HOURS_JOBS_KEY)).length)).toBe(1);
  await page.close();api.finish();const next=await context.newPage();await next.goto('/');
  await expect(next.locator('.home-submission.complete')).toContainText('Correos al día');expect(api.calls.hours).toBe(1);
  await expect.poll(()=>next.evaluate(()=>JSON.parse(localStorage.getItem(HOURS_JOBS_KEY)).length)).toBe(0);
});
test('fallo de actualización conserva factura y correos; Sync Kairo actualiza ambos estados desde la cabecera',async({page,context})=>{
  const api=await setup(page,context);await expect(page.locator('#homeInvoiceStatus')).toContainText('Factura programada');
  api.offline();await page.locator('.home-invoice-actions').getByRole('button',{name:'Sync Kairo'}).click();await page.locator('[data-hours-check]').click();
  await expect.poll(()=>api.calls.hours).toBe(2);await expect(page.locator('#homeInvoiceStatus')).toContainText('Factura programada');await expect(page.locator('.home-submission')).toContainText('Correos al día');
  expect(api.calls.invoices).toHaveLength(5);
});

test('recuperar un trabajo elimina el aviso de desconexión sin repetir Outlook',async({page,context})=>{
  const api=await setup(page,context,{queued:true});
  await expect.poll(()=>page.evaluate(()=>HOURS_JOB_POLL!==true)).toBe(true);
  api.offline();await page.evaluate(async()=>{clearTimeout(HOURS_JOB_POLL);HOURS_JOB_POLL=null;await hoursResumeJobs();});
  expect(await page.evaluate(()=>HOURS_JOB_ERROR)).toContain('Sin conexión');
  api.online();api.finish();await page.evaluate(async()=>{clearTimeout(HOURS_JOB_POLL);HOURS_JOB_POLL=null;await hoursResumeJobs();});
  await expect(page.locator('.home-submission.complete')).toContainText('Correos al día');
  expect(await page.evaluate(()=>HOURS_JOB_ERROR)).toBe('');await expect(page.locator('.hours-job-note')).toHaveCount(0);expect(api.calls.hours).toBe(1);
});
test('doble actualización no encola dos comprobaciones',async({page,context})=>{
  const api=await setup(page,context);await page.locator('#homeSyncBtn').click();await page.locator('[data-hours-check]').evaluate(btn=>{btn.click();btn.click();});
  await expect.poll(()=>api.calls.hours).toBe(2);await expect(page.locator('[data-hours-check]')).toBeEnabled();expect(api.calls.hours).toBe(2);
});

test('panel naranja distingue un mes vacío de una primera revisión y de hechos parciales',async({page,context},info)=>{
  await page.addInitScript(()=>localStorage.setItem('excelia-theme-v1','light'));
  await setup(page,context);
  const panel=page.locator('.home-submission'),action=panel.locator('[data-hours-review]');
  await page.evaluate(()=>{CY=2027;CM=8;render();});
  await expect(panel).toContainText('Correos pendientes de programar');await expect(action).toHaveAccessibleName('Programar pendientes');
  await expect(panel.locator('.hours-verified-note')).toHaveCount(0);
  await expect(panel.locator('.home-pending-note')).toContainText('semanas pendientes por programar');
  await page.evaluate(()=>{
    const period=mkey(CY,CM),stamp='2027-02-01T09:30:00Z';
    hoursCacheRemember({period,verified:true,checkedAt:stamp,rows:hoursScopeKeys(period).map(key=>({key,state:'missing'}))},hoursKairoUrl(),'');
    paintHoursStatus();
  });
  await expect(panel).toContainText('Correos pendientes de programar');await expect(action).toHaveAccessibleName('Programar pendientes');
  await expect(panel.locator('.hours-verified-note')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('home-sin-envios.png'),animations:'disabled'});
  await page.evaluate(()=>{
    const keys=hoursScopeKeys(mkey(CY,CM));delete HOURS_CACHE.weeks[keys[0]];HOURS_CACHE.weeks[keys[1]].state='sent';paintHoursStatus();
  });
  await expect(panel).toContainText('Correos pendientes de programar');await expect(action).toHaveAccessibleName('Programar pendientes');
});

test('un pendiente antiguo recupera una vez la caché de Kairo sin pedir refresco de Outlook',async({page,context})=>{
  const api=await setup(page,context);
  await page.evaluate(()=>{CY=2027;CM=0;HOURS_CACHE.weeks['2026-12-28'].state='missing';hoursCacheSave();render();});
  await expect.poll(()=>api.calls.hours).toBe(2);
  await expect(page.locator('.home-submission.complete')).toContainText('Correos al día');
  await page.evaluate(()=>{CM=1;render();CM=0;render();});expect(api.calls.hours).toBe(2);
});

test('semanas pendientes ocultan el resumen y al resolverlas se recupera',async({page,context})=>{
  await setup(page,context);
  await page.evaluate(()=>{HOURS_CACHE.weeks[homeSubmissionWeeks(CY,CM)[0].key].state='missing';render();});
  await expect(page.locator('.home-submission')).toContainText('1 semana pendiente por programar');await expect(page.locator('.home-summary-compact')).toHaveCount(0);
  await page.evaluate(()=>{HOURS_CACHE.weeks[homeSubmissionWeeks(CY,CM)[0].key].state='sent';render();});await expect(page.locator('.home-summary-compact')).toBeVisible();
});
test('una caché antigua del mes actual se completa con anterior y siguiente',async({page,context})=>{
  const api=await setup(page,context);
  await page.evaluate(()=>{HOURS_CACHE.periods={'2027-02':HOURS_CACHE.periods['2027-02']};HOURS_CACHE.attempts={};HOURS_ATTEMPTS={};hoursCacheSave();syncHoursStatus(false);});
  await expect.poll(()=>api.calls.hours).toBe(2);
  await expect.poll(()=>page.evaluate(()=>Object.keys(HOURS_CACHE.periods).sort())).toEqual(['2027-01','2027-02','2027-03']);
  await expect(page.locator('.home-submission.complete')).toContainText('Correos al día');
});
test('al cambiar el mes real incorpora el nuevo mes de auditoría una sola vez',async({page,context})=>{
  const api=await setup(page,context);await page.clock.setFixedTime(new Date('2027-03-01T12:00:00+01:00'));
  await page.evaluate(()=>{CM=2;render();});await expect.poll(()=>api.calls.hours).toBe(2);
  await expect.poll(()=>page.evaluate(()=>!!HOURS_CACHE.periods['2027-04'])).toBe(true);
  await page.evaluate(()=>{render();window.dispatchEvent(new Event('focus'));});expect(api.calls.hours).toBe(2);
});
for(const width of [320,400,440])test('resumen, fórmula y colores de jornada a '+width+' px',async({page,context},info)=>{
  await page.setViewportSize({width,height:1000});await setup(page,context);
  await page.evaluate(()=>{ST['2027-02-02']={type:'normal',hours:7};ST['2027-02-03']={type:'normal',hours:8};ST['2027-02-04']={type:'festivo'};homeSubmissionWeeks(CY,CM).forEach(w=>{var row=hoursCachedWeek(w.key);row.days=hoursWeekDays(w.key);row.schedule=homeWeekSchedule(w.key).date+'T08:00:00+01:00';});render();});
  const summary=page.locator('.home-summary-compact');await expect(summary.locator('.total')).toContainText('20 días laborables');
  const font=el=>{const s=getComputedStyle(el);return [s.fontFamily,s.fontSize,s.fontWeight,s.color,s.lineHeight];};
  const total=summary.locator('.home-base-total'),before=await total.evaluate(font),closedBox=await total.boundingBox();
  const toggleBox=await summary.locator('[data-home-formula]').boundingBox();expect(toggleBox.x).toBeLessThan(closedBox.x);
  await expect(page.locator('.home-submission')).not.toContainText('Próximo envío');
  // v593: el resumen va centrado bajo la cabecera del panel.
  const box=await summary.boundingBox(),panel=await page.locator('.home-submission').boundingBox();
  expect(Math.abs(box.x+box.width/2-panel.x-panel.width/2)).toBeLessThan(2);
  await summary.locator('[data-home-formula]').click();await expect(summary.locator('.home-hours-equation')).toContainText('9×14 + 8×1 + 7×1 + 6,5×4');
  await expect(total).toHaveCount(1);expect(await total.evaluate(font)).toEqual(before);expect((await total.boundingBox()).y).toBeGreaterThan(closedBox.y);
  expect(await summary.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);expect(await page.locator('.home-submission').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  expect(await summary.evaluate(e=>e.getBoundingClientRect().left>e.parentElement.getBoundingClientRect().left)).toBe(true);
  await page.locator('#editHoursBtn').click();
  const colors=await page.locator('.hours-chip').evaluateAll(nodes=>nodes.map(e=>getComputedStyle(e).color));expect(new Set(colors).size).toBe(3);
  await page.locator('#editHoursBtn').click();await page.screenshot({path:info.outputPath('home-'+width+'.png'),animations:'disabled'});
});
test('sin ausencias el total conserva también su tamaño al mostrar la fórmula',async({page,context})=>{
  await setup(page,context);const total=page.locator('.home-base-total');
  const font=el=>{const s=getComputedStyle(el);return [s.fontFamily,s.fontSize,s.fontWeight,s.color];};
  const before=await total.evaluate(font);await page.locator('[data-home-formula]').click();
  await expect(total).toHaveCount(1);expect(await total.evaluate(font)).toEqual(before);
});

test('factura a siete días en naranja, a seis en rojo y semana editada en rojo',async({page,context})=>{
  await setup(page,context);
  await page.evaluate(()=>{
    const cached=INVOICE_HOME_CACHE.periods['2027-02'].data;
    Object.assign(cached,{state:'missing',scheduled:false,sent:false,scheduledDate:null});
    hoursCachedWeek('2027-02-15').state='missing';
  });
  // 20 February is Saturday. The invoice is due on Friday 19.
  await page.clock.setFixedTime(new Date('2027-02-12T12:00:00+01:00'));await page.evaluate(()=>render());
  await expect(page.locator('#homeInvoiceStatus')).not.toHaveClass(/urgent/);
  await page.clock.setFixedTime(new Date('2027-02-13T12:00:00+01:00'));await page.evaluate(()=>render());
  await expect(page.locator('#homeInvoiceStatus')).toHaveClass(/urgent/);
  await expect(page.locator('#homeInvoiceStatus em')).toHaveCount(0);
  await page.evaluate(()=>{ST['2027-02-23']={type:'vacaciones'};render();});
  await expect(page.locator('.week-card[data-week="2027-02-22"]')).toHaveAttribute('data-mail-state','changed');
  await expect(page.locator('.home-submission.urgent')).toContainText('Correos con cambios');
});
