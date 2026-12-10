const {test,expect}=require('@playwright/test');
require('./vpn-confirmation-fixture.cjs').confirmedVpn(test,'https://synthetic-hours.test.ts.net');
async function syncFromHome(page){
  await page.getByRole('button',{name:'Sync Kairo',exact:true}).click();
  const sync=page.locator('[data-hours-check]');await sync.click();await expect(sync).toBeEnabled();
  await page.locator('[data-close-sync]').click();
}

const {spawn}=require('node:child_process');
/* Fecha fija por defecto (cada prueba puede fijar otra): en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
const base='https://synthetic-hours.test.ts.net/';
let demo;
test.beforeAll(async()=>{
  demo=spawn(process.env.GESTIFY_TEST_PYTHON||'python',['tools/kairo/demo_hours.py','--port','8772','--app-origin','http://127.0.0.1:8765'],{stdio:['ignore','pipe','pipe']});
  await new Promise((resolve,reject)=>{demo.stdout.once('data',resolve);demo.once('error',reject);demo.once('exit',code=>reject(Error('Demo no disponible: '+code)));});
});
test.afterAll(()=>{demo?.kill();});
// La caché puede mostrar el resultado antes de terminar una consulta en curso.
// Esperar al proxy antes de que Playwright cierre su APIRequestContext.
test.afterEach(async({context})=>{await context.unrouteAll({behavior:'wait'});});
test.describe.configure({mode:'serial'});

async function setup(page,context,scenario='mixed',seed=true){
  const calls=[];
  await context.route(base+'facturas/**',route=>{
    const period=new URL(route.request().url()).searchParams.get('period');
    return route.fulfill({json:{period,state:'sent',generated:true,issued:true,scheduled:false,sent:true,scheduledDate:null},headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await context.route(base+'horas/**',async route=>{
    const req=route.request(),url=new URL(req.url());calls.push({method:req.method(),path:url.pathname});
    const local='http://127.0.0.1:8772'+url.pathname.replace('/horas/','/')+url.search;
    let payload=req.postDataJSON();if(payload&&url.pathname.endsWith('/preview'))payload.demoScenario=scenario;
    const response=await context.request.fetch(local,{method:req.method(),headers:{'Origin':req.method()==='GET'?'http://127.0.0.1:8765':'http://127.0.0.1:8772','Content-Type':'application/json','X-CSRF':req.headers()['x-csrf']||''},data:payload||undefined});
    await route.fulfill({response,headers:{...response.headers(),'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await page.clock.setFixedTime(new Date('2027-02-01T12:00:00+01:00'));
  await page.addInitScript(()=>{
    sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');
    localStorage.setItem('excelia-mail-config-v1',JSON.stringify({to:'destino@example.invalid',cc:['copia@example.invalid'],name:'Persona de prueba'}));
    localStorage.setItem('excelia-invoices-v1',JSON.stringify({config:{kairoUrl:'https://synthetic-hours.test.ts.net/facturas/'},months:{}}));
  });
  await page.goto('/');
  await page.evaluate(()=>{CY=2027;CM=1;MONTH_H={'2027-02':9,'2027-03':9};ST={};SW={};render();});
  await expect.poll(()=>page.evaluate(()=>HOURS_STATUS.phase)).toMatch(/ready|error/);
  // Seed the synthetic account explicitly. Opening Home now reads only stored facts.
  if(seed)await page.evaluate(async()=>{
    const url=hoursKairoUrl(),period=mkey(CY,CM);
    const response=await fetch(url+'status?period='+period+'&background=1&audit=1&refresh=1');
    const job=await response.json();
    if(job.phase==='done')hoursAcceptJobResult({url},job.result);
    else hoursTrackJob(job,{period},url);
  });
  await expect.poll(()=>page.evaluate(()=>HOURS_JOBS.length)).toBe(0);
  return calls;
}
async function open(page,button){const waiting=page.waitForEvent('popup');await button.click();const popup=await waiting;await expect(popup.locator('#message')).toContainText('Estado actualizado en Home');return popup;}

test('calendario compartido de Kairo: jornadas, semanas y navegación por gesto',async({page,context},info)=>{
  const calls=await setup(page,context);
  await page.evaluate(()=>{ST={'2027-02-10':{type:'vacaciones'},'2027-02-15':{type:'festivo'},'2027-02-18':{type:'ausencia'},'2026-12-17':{type:'vacaciones'},'2026-12-18':{type:'festivo'}};});
  await context.route(base+'facturas/programacion?**',route=>{const period=new URL(route.request().url()).searchParams.get('period');return route.fulfill({json:{period,state:'scheduled',scheduledDate:period+'-12'}});});
  for(const width of [320,360,393]){
    await page.setViewportSize({width,height:800});
    expect(await page.locator('#hoursCalendarBtn').evaluate(btn=>[...btn.children].every(n=>n.getBoundingClientRect().left>=btn.getBoundingClientRect().left&&n.getBoundingClientRect().right<=btn.getBoundingClientRect().right))).toBe(true);
  }
  await page.locator('.hours-control').screenshot({path:info.outputPath('home-envios.png')});
  await page.locator('#hoursCalendarBtn').click();
  const viewer=page.frameLocator('iframe[title="Programación de Kairo"]');
  await expect(viewer.locator('#calendar')).toHaveAttribute('data-synced','true');
  for(const [day,type] of [['10','V'],['15','F'],['18','A']])await expect(viewer.locator('[data-date="2027-02-'+day+'"] .day-type')).toHaveText(type);
  await expect(viewer.locator('#weeks')).toContainText('Programada');
  const shared=viewer.locator('[data-date="2027-02-12"]');
  await expect(shared.locator('.invoice-marker')).toBeVisible();
  await expect(shared.locator('.envelope')).toBeVisible();
  const geometry=()=>viewer.locator('#calendar').evaluate(el=>[el,...el.querySelectorAll('td')].map(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height];}));
  for(const width of [320,393,760]){
    await page.setViewportSize({width,height:800});
    const bounds=await geometry();
    expect(await shared.evaluate(cell=>{const [a,b]=Array.from(cell.querySelectorAll('.day-marks svg'),n=>n.getBoundingClientRect()),r=cell.getBoundingClientRect();return a.left>=r.left&&a.right<=b.left&&b.right<=r.right&&a.width>=9;})).toBe(true);
    await expect(shared.locator('.envelope')).toHaveCSS('color','rgb(255, 255, 255)');
    await expect(shared.locator('.envelope')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
    const ordinary=viewer.locator('[data-date="2027-02-09"]'),background=await ordinary.evaluate(el=>getComputedStyle(el).backgroundColor);
    for(const id of ['showMail','showInvoices','showMail','showInvoices']){
      await viewer.locator('#'+id).click();
      expect(await geometry()).toEqual(bounds);
      await expect(ordinary).toHaveCSS('background-color',background);
    }
  }
  await page.setViewportSize({width:393,height:800});
  await viewer.locator('body').screenshot({path:info.outputPath('agenda-compartida.png')});
  await viewer.locator('#invoiceSchedule summary').click();
  await expect(viewer.getByRole('link',{name:'Gestionar envío de factura'})).toHaveAttribute('href','/facturas/gestify-month?period=2027-02#aprobar');
  await viewer.getByLabel('Facturas',{exact:true}).uncheck();
  await expect(shared.locator('.invoice-marker')).toHaveCount(0);await expect(shared.locator('.envelope')).toBeVisible();
  await viewer.getByLabel('Facturas',{exact:true}).check();
  await viewer.getByLabel('Correos',{exact:true}).uncheck();
  await expect(viewer.locator('#weeks')).toBeHidden();await expect(shared.locator('.envelope')).toHaveCount(0);
  await expect(shared.locator('.invoice-marker')).toBeVisible();
  await viewer.locator('body').screenshot({path:info.outputPath('calendario-correos.png')});
  const grid=viewer.locator('#calendar');
  await viewer.getByRole('button',{name:'Tema claro'}).click();
  const mode=await viewer.locator('html').getAttribute('data-k-theme');
  await viewer.getByRole('button',{name:'Tema claro'}).click();
  expect(await viewer.locator('html').getAttribute('data-k-theme')).not.toBe(mode);
  await grid.evaluate(el=>{
    const p=x=>new Touch({identifier:1,target:el,clientX:x,clientY:110});
    el.dispatchEvent(new TouchEvent('touchstart',{touches:[p(200)]}));
    el.dispatchEvent(new TouchEvent('touchmove',{touches:[p(169)],cancelable:true}));
  });
  await expect(viewer.locator('.k-preview h2')).toContainText('marzo');
  expect(await grid.evaluate(el=>el.getBoundingClientRect().right-document.querySelector('.k-preview').getBoundingClientRect().left)).toBeCloseTo(0,0);
  await grid.dispatchEvent('touchcancel');
  await expect(viewer.locator('.k-preview')).toHaveCount(0);
  await expect(grid.locator('h2')).toContainText('febrero');
  await grid.evaluate(el=>{
    const point=x=>new Touch({identifier:1,target:el,clientX:x,clientY:110});
    el.dispatchEvent(new TouchEvent('touchstart',{touches:[point(270)]}));
    el.dispatchEvent(new TouchEvent('touchend',{changedTouches:[point(68)]}));
  });
  await expect(viewer.locator('h2').first()).toContainText('marzo');
  await expect(viewer.getByLabel('Correos',{exact:true})).not.toBeChecked();
  await viewer.getByRole('button',{name:'Mes anterior'}).click();
  await expect(viewer.locator('[data-date="2027-02-10"] .day-type')).toHaveText('V');
  // Two quick backward gestures: a slow January must not replace December.
  let releaseJanuary,janSeen;
  const januarySeen=new Promise(r=>janSeen=r),release=new Promise(r=>releaseJanuary=r);
  await context.route(base+'horas/calendar-data?period=2027-01',async route=>{janSeen();await release;await route.fallback();});
  await viewer.getByRole('button',{name:'Mes anterior'}).click();await januarySeen;
  try{
    await expect(viewer.locator('.calendar-header')).toContainText('febrero');
    await viewer.getByRole('button',{name:'Mes anterior'}).click();
    await expect(viewer.locator('.calendar-header')).toContainText('diciembre');
  }finally{releaseJanuary();}
  await viewer.getByLabel('Correos',{exact:true}).check();
  await expect(grid).toHaveAttribute('data-synced','true');
  await expect(viewer.locator('[data-date="2026-12-16"].estimated .envelope')).toBeVisible();
  await expect(viewer.locator('[data-date="2026-12-18"] .envelope')).toHaveCount(0);
  await expect(viewer.locator('#weeks')).toContainText('fecha calculada');
  await viewer.locator('body').screenshot({path:info.outputPath('agenda-historica.png')});
  expect(calls.filter(c=>c.path.endsWith('/calendario'))).toHaveLength(1);
  expect(calls.filter(c=>['/commit','/preview','/calendar-refresh'].some(s=>c.path.endsWith(s)))).toHaveLength(0);
  await viewer.getByRole('link',{name:'Volver a Gestify'}).click();
  await context.route(base+'horas/reachable',r=>r.abort());
  await page.evaluate(()=>forgetKairoVpn());
  await page.locator('#hoursCalendarBtn').click();
  await expect(page.getByRole('dialog',{name:'VPN de Kairo',exact:true})).toContainText('VPN');
  await page.getByRole('dialog',{name:'VPN de Kairo',exact:true}).getByRole('button',{name:'Cancelar',exact:true}).click();
});

test('Android instalado conserva la revisión en Gestify y vuelve a Home',async({page,context},info)=>{
  await page.setViewportSize({width:400,height:850});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{get:()=> 'Mozilla/5.0 Android Gestify'});
    const media=window.matchMedia.bind(window);window.matchMedia=query=>query==='(display-mode: standalone)'?{matches:true}:media(query);
  });
  const calls=await setup(page,context),before=await page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([key])=>![HOURS_CACHE_KEY,HOURS_JOBS_KEY,INVOICE_HOME_CACHE_KEY].includes(key)).sort(([a],[b])=>a.localeCompare(b)))));
  const popups=[];page.on('popup',popup=>popups.push(popup));
  await syncFromHome(page);
  await expect(page.locator('.home-submission')).toContainText('Correos con cambios');
  await expect(page.locator('.hours-review-dialog')).toHaveCount(0);
  await page.locator('[data-hours-review]').click();
  const review=page.frameLocator('.hours-review-dialog iframe');
  await expect(review.locator('#message')).toContainText('Estado actualizado en Home');
  await expect(review.locator('.week')).toHaveCount(4);
  await page.screenshot({path:info.outputPath('hours-android-review.png'),animations:'disabled'});
  await review.getByRole('link',{name:'Volver a Gestify'}).click();
  await expect(page.locator('.hours-review-dialog')).toHaveCount(0);
  await page.locator('.week-card').nth(3).getByRole('button',{name:'Programar semana'}).click();
  await expect(review.locator('h1')).toHaveText('Programar esta semana');
  await expect(review.locator('.week')).toHaveCount(1);
  await page.getByRole('button',{name:'Volver a Home',exact:true}).click();
  await expect(page.locator('.hours-review-dialog')).toHaveCount(0);
  expect(popups).toHaveLength(0);
  expect(calls.some(c=>c.path.endsWith('/commit')||c.path.endsWith('/simulate'))).toBe(false);
  expect(await page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([key])=>![HOURS_CACHE_KEY,HOURS_JOBS_KEY,INVOICE_HOME_CACHE_KEY].includes(key)).sort(([a],[b])=>a.localeCompare(b)))))).toBe(before);
});

test('lote e individual conservan alcance; revisión muestra cambios y simula sin correos reales',async({page,context},info)=>{
  const calls=await setup(page,context);const before=await page.evaluate(()=>JSON.stringify(SW));
  const popup=await open(page,page.locator('[data-hours-review]'));
  await expect(popup.locator('.week')).toHaveCount(4);await expect(popup.locator('.resolved-week[data-state=sent]')).toHaveCount(1);await expect(popup.locator('.resolved-week[data-state=scheduled]')).toHaveCount(1);await expect(popup.locator('#resolved')).not.toHaveAttribute('open','');await popup.screenshot({path:info.outputPath('hours-batch.png'),fullPage:true});await expect(popup.locator('.week[data-state=changed]')).toHaveCount(1);await expect(popup.locator('.week[data-state=ready]')).toHaveCount(3);
  await expect(popup.locator('.week[data-state=changed] details')).not.toHaveAttribute('open','');await popup.locator('.week[data-state=changed] summary').click();await expect(popup.locator('.week[data-state=changed]')).toContainText('8 h → 9 h');await popup.locator('.week[data-state=changed] summary').click();
  await expect(popup.locator('#recipients')).not.toHaveAttribute('open','');await popup.locator('#recipients > summary').click();await expect(popup.locator('#recipients')).toContainText('copia@example.invalid');await popup.locator('#recipients > summary').click();
  await popup.locator('[data-update]').check();await popup.locator('#simulate').click();await expect(popup.locator('#simulation')).toContainText('No se ha creado ni modificado ningún correo');
  expect(await page.evaluate(()=>JSON.stringify(SW))).toBe(before);
  expect(calls.some(c=>c.path.endsWith('/commit'))).toBe(false);
  await popup.close();
  const individual=await open(page,page.locator('.week-card').nth(3).getByRole('button',{name:'Programar semana'}));
  await expect(individual.locator('h1')).toHaveText('Programar esta semana');await expect(individual.locator('.week')).toHaveCount(1);await expect(individual.locator('.week')).toHaveAttribute('data-state','ready');
  await individual.close();expect(await page.evaluate(()=>JSON.stringify(SW))).toBe(before);
});

test('un duplicado se revisa por semana aunque cambie su día de envío',async({page,context})=>{
  await setup(page,context,'duplicate');const popup=await open(page,page.locator('[data-hours-review]'));
  await expect(popup.locator('.week[data-state=duplicate]')).toHaveCount(1);await expect(popup.locator('.week[data-state=duplicate]')).toContainText('No se creará otro correo');
});

test('individual no adelanta una semana anterior pendiente',async({page,context})=>{
  await setup(page,context,'previous-missing');const popup=await open(page,page.locator('.week-card').nth(3).getByRole('button',{name:'Programar semana'}));
  await expect(popup.locator('.week')).toHaveAttribute('data-state','blocked-previous');await expect(popup.locator('.week')).toContainText('15 feb');
  await popup.locator('#simulate').click();await expect(popup.locator('#simulation')).toContainText('No hay programaciones nuevas');
});

test('la revisión comunica estados aunque el navegador bloquee la consulta automática',async({page,context})=>{
  await page.route(base+'horas/status?**',route=>route.abort());
  await setup(page,context,'mixed',false);
  const popup=await open(page,page.locator('[data-hours-review]'));
  await expect.poll(()=>page.evaluate(()=>HOURS_STATUS.phase)).toBe('ready');
  await popup.route(base+'horas/preview',async route=>{
    const payload=route.request().postDataJSON();payload.demoScenario='duplicate';
    const response=await context.request.post('http://127.0.0.1:8772/preview',{headers:{Origin:'http://127.0.0.1:8772','X-CSRF':route.request().headers()['x-csrf']},data:payload});
    await route.fulfill({response});
  });
  await popup.locator('#refresh').click();
  await expect(popup.locator('.week[data-state=duplicate]')).toHaveCount(1);
  await expect.poll(()=>page.evaluate(()=>HOURS_STATUS.rows.filter(r=>r.state==='duplicate').length)).toBe(1);
});

test('comprobar vuelve a Home sin confirmar ni cambiar correos',async({page,context})=>{
  const calls=await setup(page,context),before=await page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([key])=>![HOURS_CACHE_KEY,HOURS_JOBS_KEY,INVOICE_HOME_CACHE_KEY].includes(key)).sort(([a],[b])=>a.localeCompare(b)))));
  await syncFromHome(page);
  await expect(page.locator('.hours-review-dialog')).toHaveCount(0);
  await expect(page.locator('.home-submission')).toContainText('Correos con cambios');
  expect(calls.some(c=>c.path.endsWith('/commit')||c.path.endsWith('/simulate'))).toBe(false);
  expect(await page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([key])=>![HOURS_CACHE_KEY,HOURS_JOBS_KEY,INVOICE_HOME_CACHE_KEY].includes(key)).sort(([a],[b])=>a.localeCompare(b)))))).toBe(before);
});

test('Home compara la programación con los días actuales y detecta cambios locales',async({page,context},info)=>{
  await setup(page,context);await expect.poll(()=>page.evaluate(()=>HOURS_STATUS.phase)).toBe('ready');
  const week=page.locator('.week-card').nth(1);
  await expect(week.locator('.hours-week-badge')).toHaveText('Programada');
  await expect(week.locator('.hours-week-readonly')).toContainText('12/02');
  await page.evaluate(()=>{ST['2027-02-09']={type:'vacaciones'};render();});
  await expect(week.locator('.hours-week-badge')).toHaveText('Revisar cambios');
  await page.screenshot({path:info.outputPath('hours-home-changed.png'),animations:'disabled'});
  await page.evaluate(()=>{delete ST['2027-02-09'];render();});
  await expect(week.locator('.hours-week-badge')).toHaveText('Programada');
});

test('semana de vacaciones usa el último día no festivo y muestra solo lo que requiere revisión',async({page,context})=>{
  await setup(page,context);await page.evaluate(()=>{for(let day=8;day<=12;day++)ST['2027-02-'+String(day).padStart(2,'0')]={type:day===12?'festivo':'vacaciones'};render();});
  const popup=await open(page,page.locator('.week-card').nth(1).getByRole('button',{name:'Revisar cambios'}));
  await expect(popup.locator('.week .date')).toContainText('11/02');await expect(popup.locator('.week .date')).toContainText('08:00');
  await expect(popup.locator('[data-update]')).not.toBeChecked();
});

test('semanas resueltas aparecen sincronizadas en Home y no ofrecen una confirmación vacía',async({page,context},info)=>{
  await page.route(base+'horas/status?**',async route=>{
    const request=await (await context.request.get('http://127.0.0.1:8772/example?mode=month',{headers:{Origin:'http://127.0.0.1:8765'}})).json();
    return route.fulfill({json:{phase:'done',result:{periods:[{period:request.period,verified:true,checkedAt:new Date().toISOString(),rows:request.weeks.map((w,i)=>({key:w.key,state:i?'scheduled':'sent',days:w.days,schedule:w.days[4].date+'T08:00:00+01:00'}))}]}},headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await setup(page,context);await expect(page.locator('.home-submission.complete')).toContainText('Correos al día');
  await expect(page.locator('.home-submission.complete')).not.toContainText('Programado hasta');
  await page.screenshot({path:info.outputPath('hours-home-synced.png'),animations:'disabled'});
  await page.locator('.week-card').first().getByRole('button',{name:'Ver estado'}).click();
  const agenda=page.frameLocator('iframe[title="Programación de Kairo"]');
  await expect(agenda.locator('#calendar')).toBeVisible();
  await expect(agenda.locator('#commit,#simulate:visible')).toHaveCount(0);
});

test('si Gestify cambia tras revisar, no permite confirmar el lote antiguo',async({page,context})=>{
  const calls=await setup(page,context);
  // Only this synthetic page exposes the future confirmation control. The
  // service still refuses /commit; no real Outlook service is used here.
  await context.route(base+'horas/',async route=>{
    const response=await context.request.get('http://127.0.0.1:8772/');
    await route.fulfill({status:200,contentType:'text/html',body:(await response.text()).replace('"allowWrites": false','"allowWrites": true')});
  });
  const popup=await open(page,page.locator('[data-hours-review]'));
  await expect(popup.locator('#commit')).toBeVisible();
  await page.evaluate(()=>{ST['2027-02-01']={type:'normal',hours:8};});
  await popup.locator('#commit').click();
  await expect(popup.locator('#message')).toContainText('Los datos de Gestify han cambiado');
  expect(calls.some(c=>c.path.endsWith('/commit'))).toBe(false);
});

test('una confirmación sin operaciones no anuncia que haya programado correos',async({page,context})=>{
  await setup(page,context);
  await context.route(base+'horas/',async route=>{const response=await context.request.get('http://127.0.0.1:8772/');await route.fulfill({contentType:'text/html',body:(await response.text()).replace('"allowWrites": false','"allowWrites": true')});});
  await context.route(base+'horas/commit',route=>route.fulfill({json:{results:[]}}));
  const popup=await open(page,page.locator('[data-hours-review]'));await popup.locator('#commit').click();
  await expect(popup.locator('#message')).toContainText('No se ha modificado ningún correo');
  await expect(popup.locator('#message')).not.toContainText('Programación confirmada');
});

test('Recordatorios comparte las dos semanas extra y reconoce enviadas y programadas',async({page,context})=>{
  await setup(page,context);
  const popup=await open(page,page.locator('[data-hours-review]'));
  await popup.close();
  await page.evaluate(()=>openHomePopup(true));
  const warnings=page.locator('#homePopupContent');
  await expect(warnings).toContainText('Semana del 15/02');
  await expect(warnings).toContainText('por revisar');
  /* v613: las semanas solo sin enviar van juntas, con sus fechas en chips; la de revisar sigue suelta. */
  const chips=warnings.locator('.home-warn-group .home-warn-chips>span');
  await expect(warnings.locator('.home-warn-group summary')).toContainText('3 semanas sin enviar');
  await expect(chips).toHaveText(['22/02','01/03','08/03']);
  await expect(warnings).not.toContainText('08/02');await expect(warnings).not.toContainText('15/03');
});

for(const width of [320,400])test('revisión de horas legible a '+width,async({page,context},info)=>{
  await page.setViewportSize({width,height:880});await setup(page,context);
  await page.screenshot({path:info.outputPath('hours-home-'+width+'.png'),animations:'disabled'});
  const popup=await open(page,page.locator('[data-hours-review]'));await popup.setViewportSize({width,height:880});
  expect(await popup.locator('html').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  await popup.screenshot({path:info.outputPath('hours-review-'+width+'.png'),animations:'disabled',fullPage:true});
});

test('calendario de horas: exclusiones, envíos y dos semanas siguientes sin consultas al navegar',async({page,context},info)=>{
 const calls=await setup(page,context,'empty');
 await page.evaluate(()=>{ST={'2027-02-05':{type:'festivo'},'2027-02-07':{type:'vacaciones'},'2027-02-12':{type:'vacaciones'},'2027-02-17':{type:'ausencia'},'2027-03-05':{type:'festivo'}};render();});
 const popup=await open(page,page.locator('[data-hours-review]'));await popup.setViewportSize({width:393,height:880});
 await expect(popup.locator('#calendar [data-date="2027-02-04"]')).toHaveClass(/delivery planned/);
 await expect(popup.locator('#calendar [data-date="2027-02-05"]')).toContainText('F');
 await expect(popup.locator('#calendar [data-date="2027-02-07"]')).toContainText('V');
 await expect(popup.locator('#calendar [data-date="2027-02-11"]')).toHaveClass(/delivery planned/);
 await expect(popup.locator('#calendar [data-date="2027-02-17"]')).toContainText('A');
 await expect(popup.locator('#calendar tr.included')).toHaveCount(4);
 await popup.screenshot({path:info.outputPath('hours-calendar-month.png'),animations:'disabled'});
 // Home can still collect a review already shown in the popup. Only its
 // outstanding job may be polled while the calendar moves locally.
 const pendingJobs=await page.evaluate(()=>HOURS_JOBS.map(job=>new URL('jobs/'+job.id,job.url).pathname));
 const count=calls.length;await popup.getByRole('button',{name:'Mes siguiente',exact:true}).click();
 await expect(popup.locator('#calendar tr.included')).toHaveCount(2);
 await expect(popup.locator('#calendar [data-date="2027-03-04"]')).toHaveClass(/delivery planned/);
 await expect(popup.locator('#calendar [data-date="2027-03-15"]')).toHaveClass(/unselected/);
 for(const width of [320,440]){await popup.setViewportSize({width,height:880});expect(await popup.locator('html').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);}
 expect(calls.slice(count).filter(call=>call.method!=='GET'||!pendingJobs.includes(call.path))).toEqual([]);
 expect(calls.some(c=>c.path.endsWith('/commit'))).toBe(false);
 await popup.screenshot({path:info.outputPath('hours-calendar-extra-weeks.png'),animations:'disabled'});await popup.close();
 const individual=await open(page,page.locator('.week-card').nth(3).getByRole('button',{name:'Programar semana'}));
 await expect(individual.locator('#calendar tr.included')).toHaveCount(1);
});

test('volver a Home con la revisión aún en curso conserva el trabajo de Kairo',async({page,context})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{get:()=> 'Android Gestify'});
    const media=window.matchMedia.bind(window);window.matchMedia=q=>q==='(display-mode: standalone)'?{matches:true}:media(q);
  });
  await setup(page,context);
  let release;
  const gate=new Promise(r=>release=r);
  await context.route(base+'horas/preview',async route=>{
    const req=route.request();
    const response=await context.request.post('http://127.0.0.1:8772/preview',{headers:{Origin:'http://127.0.0.1:8772','X-CSRF':req.headers()['x-csrf']},data:req.postDataJSON()});
    await gate;await route.fulfill({response}).catch(()=>{});
  });
  await context.route(base+'horas/jobs/**',async r=>{await gate;await r.fallback();});
  await page.locator('[data-hours-review]').click();
  try{
    await expect.poll(()=>page.evaluate(()=>HOURS_JOBS.some(j=>j.kind==='preview'))).toBe(true);
    await page.getByRole('button',{name:'Volver a Home'}).click();
    await expect(page.locator('.hours-job-note')).toContainText('Puedes salir');
  }finally{release();}
  await expect.poll(()=>page.evaluate(()=>HOURS_JOBS.length)).toBe(0);
  await expect(page.locator('.home-submission')).toContainText('Correos con cambios');
  await expect(page.locator('#toast')).not.toContainText('cerrada');
});
