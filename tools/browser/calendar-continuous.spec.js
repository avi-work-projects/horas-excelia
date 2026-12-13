const {test,expect}=require('@playwright/test');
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
async function drag(page,cdp,from,to){
  await touch(cdp,'touchStart',from);
  for(let i=1;i<=8;i++){await touch(cdp,'touchMove',from+(to-from)*i/8);await page.waitForTimeout(16);}
}
async function weekTop(page){return page.locator('#eventsOverlay .ev-month-wrap .ev-week-outer').first().evaluate(el=>el.getBoundingClientRect().top);}

test('arrastrar hacia arriba más de la mitad pasa al mes siguiente con título doble durante el gesto',async({page})=>{
  const cdp=await page.context().newCDPSession(page),top=await weekTop(page);
  await drag(page,cdp,top+330,top+20);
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
  const cdp=await page.context().newCDPSession(page),top=await weekTop(page);
  await page.evaluate(()=>{document.querySelector('#eventsOverlay .ev-month-wrap').dataset.original='1';});
  await drag(page,cdp,top+300,top+240);
  await touch(cdp,'touchEnd');
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(0);
  expect(await page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-10');
  await expect(page.locator('#eventsOverlay .ev-month-wrap[data-original="1"]')).toBeVisible();
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toHaveText(/^Noviembre/);
});

test('arrastrar hacia abajo pasa al mes anterior y dos dedos no activan el arrastre',async({page})=>{
  const cdp=await page.context().newCDPSession(page),top=await weekTop(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:top+200,id:1},{x:250,y:top+200,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:150,y:top+260,id:1},{x:250,y:top+260,id:2}]});
  await expect(page.locator('#eventsOverlay .ev-month-continuous')).toHaveCount(0);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect.poll(()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity).length)).toBe(0);
  await drag(page,cdp,top+20,top+330);
  await expect(page.locator('#eventsOverlay .sy-year-2line')).toContainText('Octubre – Noviembre');
  await touch(cdp,'touchEnd');
  await expect.poll(()=>page.evaluate(()=>EV_YEAR+'-'+EV_MONTH)).toBe('2026-9');
});

test('con el dedo en el borde derecho un segundo, la etiqueta del mes salta hacia la derecha hasta volver al centro',async({page})=>{
  const cdp=await page.context().newCDPSession(page),top=await weekTop(page);
  await drag(page,cdp,top+330,top+60);
  const tag=page.locator('#eventsOverlay .ev-month-continuous .ev-month-tag[data-first="2026-12-01"]');
  await expect(tag).toHaveCount(1);
  const host=()=>tag.evaluate(t=>t.parentNode.dataset.ds);
  expect(await host()).toBe('2026-12-01');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:395,y:top+60}]});
  await page.waitForTimeout(700);
  expect(await host()).toBe('2026-12-01');
  await expect.poll(host,{timeout:3000}).toBe('2026-12-03');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200,y:top+60}]});
  const stopped=await host();await page.waitForTimeout(900);
  expect(await host()).toBe(stopped);
  await touch(cdp,'touchEnd');
  await expect(page.locator('#eventsOverlay .ev-month-tag')).toHaveCount(0);
});
