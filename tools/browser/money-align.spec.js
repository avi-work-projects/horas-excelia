const {test,expect}=require('@playwright/test');
/* v648: cifras redondas sin «,00», salvo en columnas o listas apiladas donde otra lleva céntimos. */
test('céntimos: redondas sin ,00 y alineadas en columnas con decimales',async({page})=>{
  await page.addInitScript(()=>{localStorage.setItem('excelia-theme-v1','light');});
  await page.goto('/');
  expect(await page.evaluate(()=>[fcPlain(76500),fcPlain(1234.5),fcPlain(0)])).toEqual(['76.500€','1.234,50€','0€']);
  await page.evaluate(()=>{
    const d=document.createElement('div');d.id='moneyProbe';
    d.innerHTML='<table><tr><td>A</td><td>'+fcPlain(30)+'</td><td>'+fcPlain(10)+'</td></tr><tr><td>B</td><td>'+fcPlain(12.5)+'</td><td>'+fcPlain(20)+'</td></tr></table>'
      +'<div class="lst"><div class="it"><b>'+fcPlain(5)+'</b></div><div class="it"><b>'+fcPlain(7.25)+'</b></div></div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr"><div class="card">'+fcPlain(100)+'</div><div class="card">'+fcPlain(3.5)+'</div></div>';
    document.body.appendChild(d);
  });
  const cells=page.locator('#moneyProbe td');
  await expect(cells.nth(1)).toHaveText('30,00€');await expect(cells.nth(4)).toHaveText('12,50€');
  await expect(cells.nth(2)).toHaveText('10€');await expect(cells.nth(5)).toHaveText('20€');
  await expect(page.locator('#moneyProbe .it b').first()).toHaveText('5,00€');
  await expect(page.locator('#moneyProbe .card').first()).toHaveText('100€');
});
