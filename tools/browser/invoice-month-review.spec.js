const {test,expect}=require('@playwright/test');
const {execFileSync}=require('node:child_process');
/* Fecha fija por defecto: en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
function invoiceFixture(state='review'){return execFileSync(process.platform==='win32'?'python':'python3',['-c',`from invoice_month_review import render
from datetime import datetime, timezone
row={'id':2,'status':'${state}','data':{'period':'2026-11','number':'11-01/2026','send_date':'2026-11-20','display':{'total':1234.56,'days':20,'base':1200,'vat':252,'withholding':217.44},'to':'destino@example.invalid','subject':'Factura de noviembre','body':'Correo sintético de revisión.'}}
print(render('2026-11',row,2,{'commissioned':True,'mail_enabled':True},'synthetic-csrf','synthetic-hash',datetime(2026,11,2,tzinfo=timezone.utc)))`],{cwd:'tools/kairo',encoding:'utf8',env:{...process.env,PYTHONIOENCODING:'utf-8'}});}
const html=invoiceFixture();

for(const width of [320,400])test('revisión de noviembre compacta a '+width+' px, con confirmación explícita',async({page},info)=>{
 await page.setViewportSize({width,height:740});let writes=[];
 await page.route('**/synthetic-invoice',r=>r.fulfill({contentType:'text/html',body:html}));
 await page.route('**/facturas/approve',r=>{writes.push(r.request().postDataJSON());return r.fulfill({status:409,json:{message:'La versión ha cambiado. Vuelve a revisar.'}});});
 await page.goto('/synthetic-invoice');await expect(page.getByRole('heading',{name:'Noviembre 2026'})).toBeVisible();
 await expect(page.locator('[aria-current=step]')).toHaveAttribute('data-step','2');
 const step=page.getByRole('button',{name:'Paso 5, Programación'});
 expect(await step.evaluate(el=>{const range=document.createRange();range.selectNodeContents(el.lastChild);const box=range.getBoundingClientRect();return range.getClientRects().length===1&&box.right<=innerWidth&&box.left>=0;})).toBe(true);
 await expect(page.getByRole('link',{name:'Volver a Gestify'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight)).toBe(true);
 await expect(page.getByRole('link',{name:'Revisar borrador PDF'})).toHaveAttribute('href','/facturas/documento/2/draft');
 await page.screenshot({path:info.outputPath('revision-noviembre-'+width+'.png')});
 await page.locator('[data-go="3"]').click();
 await expect(page.locator('.k-mail pre')).toHaveText('Correo sintético de revisión.');
 await expect(page.getByRole('region',{name:'Contenido del correo'})).toContainText('Correo sintético de revisión.');
 await expect(page.getByRole('region',{name:'Contenido del correo'})).not.toContainText('destino@example.invalid');
 await expect(page.getByRole('region',{name:'Contenido del correo'})).not.toContainText('Factura de noviembre');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await expect(page.locator('.k-mail')).not.toContainText('IVA:');
 await expect(page.locator('.k-mail')).not.toContainText('Días:');
 await page.screenshot({path:info.outputPath('correo-exacto-'+width+'.png')});
 await page.locator('[data-step="4"]').click();
 await page.getByRole('button',{name:'Aprobar emisión y envío',exact:true}).click();
 await expect(page.locator('#confirm')).toBeVisible();expect(writes).toHaveLength(0);
 await page.getByRole('button',{name:'Volver a revisar',exact:true}).click();expect(writes).toHaveLength(0);
 await page.getByRole('button',{name:'Aprobar emisión y envío',exact:true}).click();await page.getByRole('button',{name:'Confirmar',exact:true}).click();
 await expect(page.locator('#result')).toContainText('La versión ha cambiado');expect(writes).toEqual([{hash:'synthetic-hash',planId:2}]);
});

test('cancelar requiere confirmar el mes y el estado de la factura programada',async({page})=>{
 await page.setViewportSize({width:320,height:740});const writes=[];
 await page.route('**/synthetic-invoice',r=>r.fulfill({contentType:'text/html',body:invoiceFixture('approved')}));
 await page.route('**/facturas/cancel',r=>{writes.push(r.request().postDataJSON());return r.fulfill({status:409,json:{message:'El estado ha cambiado.'}});});
 await page.goto('/synthetic-invoice');
 const cancel=page.getByRole('button',{name:'Cancelar programación',exact:true}),agenda=page.locator('[data-panel="4"]').getByRole('link',{name:'Ver programación'});
 const [a,b]=await Promise.all([agenda.boundingBox(),cancel.boundingBox()]);expect(b.x).toBeGreaterThanOrEqual(a.x+a.width);expect(b.width).toBeLessThan(a.width);
 await cancel.click();await expect(page.getByRole('dialog',{name:'¿Seguro que desea hacer esto?'})).toBeVisible();
 await expect(page.locator('#close')).toBeFocused();await page.keyboard.press('Escape');expect(writes).toHaveLength(0);
 await cancel.click();await page.getByRole('button',{name:'Sí, cancelar'}).click();
 await expect(page.locator('#result')).toHaveText('El estado ha cambiado.');
 expect(writes).toEqual([{hash:'synthetic-hash',planId:2,expectedState:'approved'}]);
});
