const {test,expect}=require('@playwright/test');
/* El mes debe caber entero: con scroll propio, el navegador desplaza la vista a la vez que el gesto
   (limitación conocida, ver DEVELOPMENT.md). En CI las fuentes hacen las filas más altas. */
test.use({viewport:{width:400,height:1000}});
/* v633: Calendario 1 mes continuo. Se simula el dedo con eventos táctiles reales (CDP).
   v642: el gesto empieza manteniendo pulsado un día y, después, arrastrando en vertical. */
test.beforeEach(async({page})=>{
  await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));
  await page.addInitScript(()=>sessionStorage.setItem('excelia-popup-dismissed','1'));
  await page.goto('/');
  await page.locator('#eventsBtn').click();
  await expect(page.locator('#eventsOverlay .ev-month-wrap')).toBeVisible();
  /* Medir y tocar cuando la ventana ha terminado de abrirse (sin animaciones en curso). */
  await expect.poll(()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity).length)).toBe(0);
});
async function touch(cdp,type,y,x=200){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});}
/* Punto de partida: el centro de la zona visible del mes, sobre una casilla. */
async function startY(page){
  return page.evaluate(async()=>{
    const b=document.querySelector('#eventsOverlay .sy-body');b.scrollTop=0;
    /* Esperar a que el scroll programático llegue al compositor antes del toque CDP (v639). */
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    /* v654: a veces la ventana aún está entrando y el mes queda fuera de la pantalla; esperar a que esté en su sitio. */
    for(let i=0;i<60;i++){const wr=b.getBoundingClientRect();if(wr.top>=0&&wr.bottom<=innerHeight+1)break;await new Promise(r=>requestAnimationFrame(r));}
    const r=b.getBoundingClientRect(),w=b.querySelector('.ev-month-wrap').getBoundingClientRect(),h=b.querySelector('.ev-week-hdr').getBoundingClientRect();
    return Math.round((Math.max(r.top,w.top,h.bottom)+Math.min(r.bottom,w.bottom))/2);
  });
}
async function dragBy(page,cdp,delta){
  const from=await startY(page);
  await touch(cdp,'touchStart',from);
  await page.waitForTimeout(650);
  for(let i=1;i<=8;i++){await touch(cdp,'touchMove',from+delta*i/8);await page.waitForTimeout(16);}
  return from+delta;
}
const continuous=page=>page.locator('#eventsOverlay .ev-month-continuous');
const idle=page=>expect.poll(()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity).length)).toBe(0);

test('pulsar, arrastrar hacia arriba más de la mitad pasa al mes siguiente con título doble durante el gesto',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await dragBy(page,cdp,-310);
  await expect(continuous(page)).toHaveCount(1);
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toContainText('Noviembre – Diciembre');
  await expect(page.locator('#eventsOverlay .ev-month-continuous .out-m')).toHaveCount(0);
  /* v634: frontera marcada con la línea en escalón y la etiqueta del día 1. */
  await expect(page.locator('#eventsOverlay .ev-month-edges .ev-month-tag',{hasText:'Diciembre'})).toHaveCount(1);
  expect(await page.locator('#eventsOverlay .ev-month-edges .ev-month-edge-h').count()).toBeGreaterThan(0);
  await touch(cdp,'touchEnd');
  await expect.poll(()=>page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-11');
  await expect(continuous(page)).toHaveCount(0);
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toContainText('Diciembre');
  await expect(page.locator('#eventsOverlay .ev-month-edges')).toHaveCount(0);
  await expect(page.locator('#evFormOv.open')).toHaveCount(0);
});

test('un arrastre corto vuelve al mes de partida y conserva el calendario original',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await page.evaluate(()=>{document.querySelector('#eventsOverlay .ev-month-wrap').dataset.original='1';});
  await dragBy(page,cdp,-60);
  await touch(cdp,'touchEnd');
  await expect(continuous(page)).toHaveCount(0);
  expect(await page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-10');
  await expect(page.locator('#eventsOverlay .ev-month-wrap[data-original="1"]')).toBeVisible();
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toHaveText(/^Noviembre/);
});

test('pulsar y arrastrar hacia abajo pasa al mes anterior; dos dedos no lo activan',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:500,id:1},{x:250,y:500,id:2}]});
  await page.waitForTimeout(650);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:150,y:560,id:1},{x:250,y:560,id:2}]});
  await expect(continuous(page)).toHaveCount(0);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await idle(page);
  await dragBy(page,cdp,310);
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toContainText('Octubre – Noviembre');
  await touch(cdp,'touchEnd');
  await expect.poll(()=>page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-9');
});

test('sin pulsación larga no se activa: el arrastre queda para el navegador (scroll y refresco)',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await page.evaluate(()=>{window._blocked=0;document.addEventListener('touchmove',e=>{if(e.defaultPrevented)window._blocked++;});});
  const from=await startY(page);
  for(const dir of [1,-1]){
    await touch(cdp,'touchStart',from);
    for(let i=1;i<=8;i++){await touch(cdp,'touchMove',from+dir*30*i);await page.waitForTimeout(16);}
    await page.waitForTimeout(600);
    await expect(continuous(page)).toHaveCount(0);
    await touch(cdp,'touchEnd');
  }
  expect(await page.evaluate(()=>window._blocked)).toBe(0);
  expect(await page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-10');
});

test('mantener pulsado sin mover no abre el día; un toque normal sí',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  const from=await startY(page);
  await touch(cdp,'touchStart',from);await page.waitForTimeout(700);await touch(cdp,'touchEnd');
  await page.waitForTimeout(400);
  await expect(page.locator('#evFormOv.open')).toHaveCount(0);
  await expect(continuous(page)).toHaveCount(0);
  await page.locator('#eventsOverlay .ev-cell[data-ds="2026-11-12"]').tap();
  await expect(page.locator('#evFormOv.open')).toHaveCount(1);
});

test('con el dedo en el borde derecho un segundo, la etiqueta del mes salta hacia la derecha hasta volver al centro',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  const y=await dragBy(page,cdp,-310);
  const tag=page.locator('#eventsOverlay .ev-month-edges .ev-month-tag',{hasText:'Diciembre'});
  await expect(tag).toHaveCount(1);
  const left=()=>tag.evaluate(t=>parseFloat(t.style.left));
  const start=await left();
  await touch(cdp,'touchMove',y,395);
  await page.waitForTimeout(700);
  expect(await left()).toBe(start);
  await expect.poll(left,{timeout:3000,intervals:[50]}).toBeGreaterThan(start);
  await touch(cdp,'touchMove',y,200);
  const stopped=await left();await page.waitForTimeout(900);
  expect(await left()).toBe(stopped);
  await touch(cdp,'touchEnd');
  await expect(page.locator('#eventsOverlay .ev-month-tag')).toHaveCount(0);
});
