const {test,expect}=require('@playwright/test');
/* Al recargar se vuelve a la ventana y pestaña abiertas; en Inicio, Inicio. */
test.beforeEach(async({page})=>{
  await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));
  await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');});
  await page.goto('/');
});
test('recargar conserva Wedding Moves › Parejas, Comparar › Hipotecas y vuelve a Inicio desde Inicio',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluate(()=>{openEvents();});
  await expect(page.locator('#eventsOverlay')).toHaveClass(/open/);
  await page.evaluate(()=>{EV_VIEW='bodas';BODA_SUBTAB='parejas';refreshEvents();});
  await page.reload();
  await expect(page.locator('#eventsOverlay')).toHaveClass(/open/);
  await expect(page.locator('#bodaPSort')).toBeVisible();
  await page.evaluate(()=>navigateMain('estudio'));await expect(page.locator('#estudioOverlay')).toHaveClass(/open/);
  await page.locator('#ecSubHip').click();
  await page.reload();
  await expect(page.locator('#estudioOverlay')).toHaveClass(/open/);await expect(page.locator('#ecSubHip')).toHaveClass(/active/);
  await page.evaluate(()=>navigateMain('home'));await expect(page.locator('.full-overlay.open')).toHaveCount(0);
  await page.reload();
  await page.waitForTimeout(400);await expect(page.locator('.full-overlay.open')).toHaveCount(0);
  expect(errors).toEqual([]);
});
