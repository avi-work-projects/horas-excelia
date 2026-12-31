const {test,expect}=require('./fixtures.cjs');
const base='https://kairo.test.ts.net/';
const sinAviso=page=>page.evaluate(()=>{const p=document.getElementById('homePopup');if(p)p.remove();document.documentElement.setAttribute('data-theme','light');});
const id='66666666-6666-4666-8666-666666666666';

async function home(page,context){
  await page.clock.setFixedTime(new Date('2026-12-31T12:05:00+01:00'));
  await context.route(base+'**',route=>route.fulfill({status:503,json:{}}));
  await page.goto('/');await page.waitForTimeout(400);await sinAviso(page);
  await page.evaluate(b=>{
    const data=invoiceData();data.config.kairoUrl=b+'facturas/';invoiceSave(data);
    CY=2027;CM=0;HOURS_CACHE={schema:1,url:hoursKairoUrl(),periods:{},weeks:{},attempts:{},lastMailSync:Date.parse('2026-12-21T20:02:00+01:00')};
    HOURS_JOBS=[];HOURS_JOB_ERROR='';HOURS_JOB_NETWORK_ERROR=false;HOME_SYNC_ERROR=false;rememberKairoVpn();render();
  },base);
}

for(const final of ['done','error'])test('Sync Kairo gira hasta que la lectura termina: '+final,async({page,context},info)=>{
  await home(page,context);
  const date=page.locator('#homeSyncDate'),button=page.locator('#homeSyncBtn'),check=page.locator('[data-hours-check]');
  await expect(date).toContainText('21/12');
  let phase='running';
  await context.route(base+'horas/status?**',route=>route.fulfill({status:202,json:{jobId:id,kind:'status',phase:'queued'}}));
  await context.route(base+'horas/jobs/**',async route=>{
    if(phase!=='done')return route.fulfill({json:{jobId:id,kind:'status',phase,errorCode:phase==='error'?'read_failed':undefined}});
    const result=await page.evaluate(()=>({periods:[{period:'2027-01',checkedAt:new Date().toISOString(),verified:true,rows:hoursScopeKeys('2027-01').map(key=>({key,state:'sent'}))}]}));
    return route.fulfill({json:{jobId:id,kind:'status',phase,result,updatedAt:'2026-12-31T11:05:00Z'}});
  });
  await button.click();await check.click();
  await expect(date).toHaveText('Leyendo…');await expect(button).toHaveAttribute('aria-busy','true');
  await expect.poll(()=>page.evaluate(()=>HOME_SYNC_WAIT)).toBe(true);
  await expect(check).toBeDisabled();await expect(check).toHaveAttribute('aria-busy','true');await expect(check).not.toHaveAttribute('data-state');
  /* Las flechas y el círculo giran en el mismo sentido. */
  const giros=await page.evaluate(()=>[getComputedStyle(document.querySelector('#homeSyncBtn .home-sync-label svg')),getComputedStyle(document.querySelector('[data-hours-check]'),'::after')].map(s=>[s.animationName,s.animationDirection]));
  expect(giros).toEqual([['homeSyncSpin','normal'],['homeSyncSpin','normal']]);
  await page.screenshot({path:info.outputPath('sync-giro.png')});
  await page.locator('[data-close-sync]').click();
  await page.screenshot({path:info.outputPath('sync-leyendo.png')});
  await expect(date).toHaveText('Leyendo…');
  phase=final;
  if(final==='done')await expect(date).toContainText('31/12',{timeout:10000});
  else await expect(date).toHaveText('error',{timeout:10000});
  await expect(button).toHaveAttribute('aria-busy','false');await expect(check).toBeEnabled();
  if(final==='done')await expect(check).toHaveAttribute('data-state','ok');else await expect(check).not.toHaveAttribute('data-state');
});

for(const width of [320,360,400])test('la cuenta de días trabajados va debajo y en una línea '+width,async({page},info)=>{
  await page.setViewportSize({width,height:880});
  await page.goto('/');await page.waitForTimeout(400);await sinAviso(page);
  await page.evaluate(()=>{
    HOME_FORMULA_OPEN=true;
    const box=document.querySelector('.home-summary-compact')||document.body.appendChild(Object.assign(document.createElement('div'),{className:'month-summary home-summary-compact'}));
    box.id='cuenta';box.style.width='184px';
    box.innerHTML=renderHomeMonthSummary({days:21,hours:176.5,buckets:{9:16,6.5:5},off:[{type:'festivo',days:2,hours:15.5,buckets:{9:1,6.5:1}},{type:'vacaciones',days:5,hours:42.5,buckets:{9:4,6.5:1}}],adjustment:0,workedDays:14,workedHours:118.5,workedBuckets:{9:11,6.5:3}});
  });
  const row=page.locator('#cuenta .home-worked-total');
  const m=await row.evaluate(el=>{const r=s=>el.querySelector(s).getBoundingClientRect(),box=el.parentElement.getBoundingClientRect(),t=el.querySelector('.home-worked-terms'),tops=new Set([...t.querySelectorAll('.home-hours-term')].map(x=>Math.round(x.getBoundingClientRect().top)));return {same:r('.ms-num').top<r('.ms-days').bottom,below:r('.home-worked-terms').top>=r('.ms-days').bottom-1,right:r('.ms-num').right<=box.right,lines:tops.size};});
  expect(m).toEqual({same:true,below:true,right:true,lines:1});
  await row.locator('..').screenshot({path:info.outputPath('cuenta.png')});
});

test('Próximos no repite las horas de los trayectos y los alinea',async({page},info)=>{
  await page.clock.setFixedTime(new Date('2026-12-31T12:09:00+01:00'));
  await page.goto('/');await page.waitForTimeout(400);await sinAviso(page);
  await page.evaluate(()=>{
    const e={kind:'grande',type:'Viaje',color:'#1946a0',start:'2026-12-19',end:'2027-01-03',time:'14:59',endTime:'18:56'};
    EVENTS=[{...e,id:'ambos',title:'Asturias',viaje:{ida:{modo:'tren',time:'14:59'},vuelta:{modo:'tren',time:'18:56'}}},
      {...e,id:'ninguno',title:'Sin trayectos'},{...e,id:'solo-ida',title:'Solo ida',viaje:{ida:{modo:'tren',time:'14:59'}}},
      {...e,id:'solo-vuelta',title:'Solo vuelta',time:null,endTime:null,viaje:{vuelta:{modo:'coche',time:'19:30'}}}];
  });
  await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();
  const card=id=>page.locator('.ev-upcoming-item[data-id="'+id+'"]');
  await expect(card('ambos').locator('.ev-upcoming-boda')).toHaveCount(1);
  await expect(card('ninguno')).toContainText('14:59 – 18:56');
  for(const [id,ida,vuelta,pendiente] of [['ambos','14:59','18:56',-1],['solo-ida','14:59','18:56',1],['solo-vuelta','sin definir','19:30',0]]){
    await expect(card(id).locator('.ev-upcoming-boda')).toHaveCount(1);
    await expect(card(id).locator('.ev-up-trip-lbl')).toHaveText(['Ida','Vuelta']);
    await expect(card(id).locator('.ev-up-trip-time')).toHaveText([ida,vuelta]);
    await expect(card(id).getByRole('img',{name:'Transporte sin definir'})).toHaveCount(pendiente<0?0:1);
    if(pendiente>=0)await expect(card(id).locator('.ev-up-trip-mode').nth(pendiente).locator('.ev-transport-pending')).toBeVisible();
  }
  const x=await card('ambos').evaluate(el=>[['.ev-up-trip-mode'],['.ev-up-trip-time']].map(([s])=>new Set([...el.querySelectorAll(s)].map(n=>Math.round(n.getBoundingClientRect().left))).size));
  expect(x).toEqual([1,1]);
  const solape=await card('ambos').evaluate(el=>{const i=[...el.querySelectorAll('.ev-transport-svg')].map(n=>n.getBoundingClientRect()),t=el.querySelector('.ev-up-trip-time').getBoundingClientRect();return i[0].bottom>i[1].top||i[0].right>t.left;});
  expect(solape).toBe(false);
  await page.screenshot({path:info.outputPath('proximos.png')});
});
