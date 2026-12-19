const {test,expect}=require('./fixtures.cjs');
require('./vpn-confirmation-fixture.cjs').confirmedVpn(test,'https://auth-review.test.ts.net');
/* Fecha fija por defecto (cada prueba puede fijar otra): en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
const base='https://auth-review.test.ts.net/';
test('MFA se avisa sin consultar el buzón y se retira tras recuperar acceso',async({page,context},info)=>{
  await page.setViewportSize({width:393,height:840});
  await page.addInitScript(()=>{localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
  let phase='mfa',reads=0,health=0,checks=0;
  await page.clock.setFixedTime(new Date('2026-10-29T10:00:00+01:00'));
  await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-invoices-v1',JSON.stringify({config:{kairoUrl:'https://auth-review.test.ts.net/facturas/'},months:{}}));});
  await context.route(base+'**',async route=>{
    const url=new URL(route.request().url());let data;
    if(url.pathname==='/horas/auth-status'||url.pathname==='/horas/auth-check'){health++;if(url.pathname.endsWith('auth-check'))checks++;data={phase,checkedAt:'2026-10-29T09:00:00Z'};}
    else if(url.pathname==='/horas/status'){reads++;data=await page.evaluate(()=>({phase:'done',result:{periods:[8,9,10].map(month=>{const period=mkey(2026,month);return {period,verified:true,checkedAt:new Date().toISOString(),rows:hoursScopeKeys(period).map(key=>({key,state:'sent'}))};})}}));}
    else if(url.pathname.endsWith('gestify-status'))data={period:url.searchParams.get('period'),state:'scheduled',generated:true,issued:false,scheduled:true,sent:false,scheduledDate:url.searchParams.get('period')+'-20'};
    else return route.abort();
    return route.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await context.route('**/horas/reachable',r=>r.fulfill({json:{service:'kairo-hours'},headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.goto('/');await expect(page.locator('.home-submission')).toContainText('Correos al día');
  await expect(page.locator('.hours-auth-alert')).toHaveCount(0);expect(health).toBe(0);expect(reads).toBe(1);
  await page.locator('#homeSyncBtn').click();
  // v622: título centrado en una línea y X a la derecha, en la misma fila.
  const dlg=await page.locator('#homeSyncDialog').boundingBox(),title=await page.locator('#homeSyncTitle').boundingBox(),x=await page.locator('[data-close-sync]').boundingBox();
  expect(Math.abs(title.x+title.width/2-dlg.x-dlg.width/2)).toBeLessThan(2);expect(x.x).toBeGreaterThan(title.x+title.width);expect(Math.abs(x.y+x.height/2-title.y-title.height/2)).toBeLessThan(3);expect(title.height).toBeLessThan(40);
  const access=page.getByRole('button',{name:'Comprobar Acceso a Outlook'}),result=page.locator('#homeSyncResult');
  // Error (v674): una tarjeta con símbolo y el botón sin estado.
  await access.click();await expect(result).toContainText('Microsoft pide confirmar en Authenticator');await expect(result).toHaveClass('is-error');await expect(result).toBeVisible();expect(await result.evaluate(el=>getComputedStyle(el,'::before').content.includes('!')&&el.getBoundingClientRect().height<90)).toBe(true);await expect(access).not.toHaveAttribute('data-state');expect(reads).toBe(1);
  // Éxito: el botón acaba con ✓ y no queda texto visible (solo para lectores de pantalla).
  phase='ready';await access.click();await expect(access).toHaveAttribute('data-state','ok');await expect(result).toContainText('Acceso a Outlook confirmado');await expect(result).toHaveClass('is-quiet');
  expect(await result.evaluate(el=>el.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
  await page.locator('[data-hours-check]').click();await expect(page.locator('[data-hours-check]')).toHaveAttribute('data-state','ok');await expect(access).not.toHaveAttribute('data-state');await expect(result).toContainText('Correos y factura actualizados');await expect(result).toHaveClass('is-quiet');
  await expect(page.locator('#homeSyncBtn #homeSyncDate')).toHaveText(/29\/10.*10:00/);expect(checks).toBe(2);expect(reads).toBe(2);
  await page.locator('#homeSyncDialog').screenshot({path:info.outputPath('sync-kairo.png'),animations:'disabled'});
  await page.locator('[data-close-sync]').click();
  await page.evaluate(()=>{ST['2026-10-12']={type:'festivo'};render();});
  await expect(page.locator('[data-home-invoice=calendar]')).toHaveCount(0);
  await expect(page.locator('#hoursCalendarBtn')).toHaveAccessibleName('Ver Envíos');
  await page.screenshot({path:info.outputPath('home-v536.png'),animations:'disabled'});
  await expect(page.locator('.home-submission')).not.toContainText(/Comprobado|Outlook/);
});

test('comprobar acceso muestra progreso y resultado aunque siga detenido; un fallo conserva el aviso',async({page,context})=>{
  let fail=false,release,hold=false;
  await page.clock.setFixedTime(new Date('2026-10-29T10:00:00+01:00'));
  await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-invoices-v1',JSON.stringify({config:{kairoUrl:'https://auth-review.test.ts.net/facturas/'},months:{}}));});
  await context.route(base+'**',async route=>{
    if(!/\/auth-(status|check)$/.test(route.request().url()))return route.abort();
    if(hold)await new Promise(resolve=>{release=resolve;});
    if(fail)return route.abort();
    return route.fulfill({json:{phase:'unknown'},headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await context.route('**/horas/reachable',r=>r.fulfill({json:{service:'kairo-hours'},headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.goto('/');await page.locator('#homeSyncBtn').click();
  const access=page.locator('[data-hours-auth]'),result=page.locator('#homeSyncResult');
  // v622: mientras trabaja no hay texto; el botón gira (sin cambiar de tamaño).
  const before=await access.boundingBox();
  hold=true;await access.click();await expect(access).toHaveAttribute('aria-busy','true');await expect(access).toBeDisabled();await expect(result).toHaveText('');
  expect(await access.evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('homeSyncSpin');
  const busy=await access.boundingBox();expect(Math.abs(busy.height-before.height)).toBeLessThan(1);
  await expect.poll(()=>typeof release).toBe('function');hold=false;release();
  await expect(result).toContainText('Microsoft requiere intervención');await expect(access).toBeEnabled();
  fail=true;await access.click();await expect(result).toContainText('No se pudo comprobar');
});

test('la comprobación explícita solicita recuperación y espera a que termine sin barrer correos',async({page,context})=>{
  let requested=false,posts=0;
  await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-invoices-v1',JSON.stringify({config:{kairoUrl:'https://auth-review.test.ts.net/facturas/'},months:{}}));});
  await context.route(base+'**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path.endsWith('/auth-check')){expect(route.request().method()).toBe('POST');expect(route.request().postDataJSON()).toEqual({action:'check'});requested=true;posts++;return route.fulfill({json:{phase:'checking'}});}
    if(path.endsWith('/auth-status'))return route.fulfill({json:{phase:requested?'ready':'unknown'}});
    return route.abort();
  });
  await context.route('**/horas/reachable',r=>r.fulfill({json:{service:'kairo-hours'},headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.goto('/');await page.locator('#homeSyncBtn').click();await page.locator('[data-hours-auth]').click();
  await expect(page.locator('[data-hours-auth]')).toBeDisabled();
  await expect(page.locator('#homeSyncResult')).toContainText('Acceso a Outlook confirmado');
  await expect(page.locator('.hours-auth-alert')).toHaveCount(0);expect(posts).toBe(1);
});
test('v663: Comprobar acceso enseña el número de Authenticator y espera la aprobación',async({page,context},info)=>{
  await page.setViewportSize({width:393,height:840});
  await page.addInitScript(()=>{localStorage.setItem('excelia-theme-v1','light');sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-invoices-v1',JSON.stringify({config:{kairoUrl:'https://auth-review.test.ts.net/facturas/'},months:{}}));});
  let reads=0;
  await context.route(base+'**',async route=>{
    const url=new URL(route.request().url());let data;
    if(url.pathname==='/horas/auth-check')data={phase:'checking'};
    else if(url.pathname==='/horas/auth-status'){reads++;data=reads<3?{phase:'mfa',code:'85'}:{phase:'ready'};}
    else if(url.pathname==='/horas/status')data={phase:'done',result:{periods:[]}};
    else if(url.pathname.endsWith('gestify-status'))data={period:url.searchParams.get('period'),state:'none'};
    else return route.abort();
    return route.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'http://127.0.0.1:8765'}});
  });
  await context.route('**/horas/reachable',r=>r.fulfill({json:{service:'kairo-hours'},headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.goto('/');
  await page.locator('#homeSyncBtn').click();
  const access=page.getByRole('button',{name:'Comprobar Acceso a Outlook'}),result=page.locator('#homeSyncResult');
  await access.click();
  await expect(result).toHaveClass('is-approval');await expect(result.locator('strong')).toHaveText('85');await expect(result).toBeVisible();
  await page.locator('#homeSyncDialog').screenshot({path:info.outputPath('numero-authenticator.png'),animations:'disabled'});
  await expect(access).toHaveAttribute('data-state','ok',{timeout:15000});await expect(result).toContainText('Acceso a Outlook confirmado');
});
