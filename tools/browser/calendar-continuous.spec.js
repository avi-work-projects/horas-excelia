const {test,expect}=require('@playwright/test');
/* El mes debe caber entero: con scroll propio, el navegador desplaza la vista a la vez que el gesto
   (limitación conocida, ver DEVELOPMENT.md). En CI las fuentes hacen las filas más altas. */
test.use({viewport:{width:400,height:1000}});
/* v633: Calendario 1 mes continuo. Se simula el dedo con eventos táctiles reales (CDP). */
test.beforeEach(async({page})=>{
  await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));
  await page.addInitScript(()=>sessionStorage.setItem('excelia-popup-dismissed','1'));
  await page.goto('/');
  await page.locator('#eventsBtn').click();
  await expect(page.locator('#eventsOverlay .ev-month-wrap')).toBeVisible();
  /* Medir y tocar cuando la ventana ha terminado de abrirse (sin animaciones en curso). */
  await expect.poll(()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity).length)).toBe(0);
});
async function touch(cdp,type,y){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:200,y}]});}
/* v638: el gesto se inicia subiendo el dedo un poco y bajándolo; después sigue al dedo.
   Se parte con el scroll del mes abajo (subir el dedo con scroll por debajo es scroll) y
   desde la zona visible del mes. */
async function dragBy(page,cdp,delta){
  const from=await page.evaluate(async()=>{
    const b=document.querySelector('#eventsOverlay .sy-body');b.scrollTop=b.scrollHeight;
    /* Esperar a que el scroll programático llegue al compositor antes del toque CDP (v639). */
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const r=b.getBoundingClientRect(),w=b.querySelector('.ev-month-wrap').getBoundingClientRect(),h=b.querySelector('.ev-week-hdr').getBoundingClientRect();
    const top=Math.max(r.top,w.top,h.bottom),bottom=Math.min(r.bottom,w.bottom);
    return Math.round((top+bottom)/2);
  });
  await touch(cdp,'touchStart',from);
  for(const y of [from-8,from-16,from-22,from-12,from-4]){await touch(cdp,'touchMove',y);await page.waitForTimeout(16);}
  const start=from-4;
  for(let i=1;i<=8;i++){await touch(cdp,'touchMove',start+delta*i/8);await page.waitForTimeout(16);}
  return start+delta;
}

test('arrastrar hacia arriba más de la mitad pasa al mes siguiente con título doble durante el gesto',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await dragBy(page,cdp,-310);
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(1);
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toContainText('Noviembre – Diciembre');
  await expect(page.locator('#eventsOverlay .ev-month-continuous .out-m')).toHaveCount(0);
  /* v634: frontera marcada con la línea en escalón y la etiqueta del día 1. */
  await expect(page.locator('#eventsOverlay .ev-month-continuous .ev-cell[data-ds="2026-12-01"] .ev-month-tag')).toHaveText('Diciembre');
  expect(await page.locator('#eventsOverlay .ev-month-continuous .ev-month-edge-top').count()).toBeGreaterThan(0);
  await touch(cdp,'touchEnd');
  await expect.poll(()=>page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-11');
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(0);
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toContainText('Diciembre');
  await expect(page.locator('#eventsOverlay .ev-month-tag, #eventsOverlay .ev-month-edge-top')).toHaveCount(0);
});

test('un arrastre corto vuelve al mes de partida y conserva el calendario original',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await page.evaluate(()=>{document.querySelector('#eventsOverlay .ev-month-wrap').dataset.original='1';});
  await dragBy(page,cdp,-60);
  await touch(cdp,'touchEnd');
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(0);
  expect(await page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-10');
  await expect(page.locator('#eventsOverlay .ev-month-wrap[data-original="1"]')).toBeVisible();
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toHaveText(/^Noviembre/);
});

test('arrastrar hacia abajo pasa al mes anterior y dos dedos no activan el arrastre',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:400,id:1},{x:250,y:400,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:150,y:460,id:1},{x:250,y:460,id:2}]});
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(0);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect.poll(()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity).length)).toBe(0);
  await dragBy(page,cdp,310);
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toContainText('Octubre – Noviembre');
  await touch(cdp,'touchEnd');
  await expect.poll(()=>page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-9');
});

test('con el dedo en el borde derecho un segundo, la etiqueta del mes salta hacia la derecha hasta volver al centro',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  const y=await dragBy(page,cdp,-310);
  const tag=page.locator('#eventsOverlay .ev-month-continuous .ev-month-tag[data-first="2026-12-01"]');
  await expect(tag).toHaveCount(1);
  const host=()=>tag.evaluate(t=>t.parentNode.dataset.ds);
  expect(await host()).toBe('2026-12-01');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:395,y}]});
  await page.waitForTimeout(700);
  expect(await host()).toBe('2026-12-01');
  await expect.poll(host,{timeout:3000,intervals:[50]}).not.toBe('2026-12-01');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200,y}]});
  const stopped=await host();await page.waitForTimeout(900);
  expect(await host()).toBe(stopped);
  expect(stopped>'2026-12-01').toBe(true);
  await touch(cdp,'touchEnd');
  await expect(page.locator('#eventsOverlay .ev-month-tag')).toHaveCount(0);
});

test('un arrastre que empieza hacia abajo no inicia el modo continuo ni bloquea el refresco, aunque luego suba',async({page})=>{
  const cdp=await page.context().newCDPSession(page);
  await page.evaluate(()=>{window._blocked=0;document.addEventListener('touchmove',e=>{if(e.defaultPrevented)window._blocked++;});});
  const from=await page.evaluate(()=>{const w=document.querySelector('#eventsOverlay .ev-month-wrap .ev-week-outer').getBoundingClientRect();return Math.round(w.top+30);});
  await touch(cdp,'touchStart',from);
  for(let i=1;i<=10;i++){await touch(cdp,'touchMove',from+25*i);await page.waitForTimeout(16);}
  for(let i=1;i<=6;i++){await touch(cdp,'touchMove',from+250-30*i);await page.waitForTimeout(16);}
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(0);
  expect(await page.evaluate(()=>window._blocked)).toBe(0);
  await touch(cdp,'touchEnd');
  expect(await page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-10');
  /* Solo subir tampoco lo inicia: hace falta volver a bajar. */
  await touch(cdp,'touchStart',from+200);
  for(let i=1;i<=8;i++){await touch(cdp,'touchMove',from+200-20*i);await page.waitForTimeout(16);}
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(0);
  await touch(cdp,'touchEnd');
});
