/* Punto de entrada de las pruebas de navegador: usar este módulo en lugar de
   `@playwright/test`. Con Edge, el navegador de cada worker se abre con un perfil
   reservado (ver edge-profile.cjs) para no sumar inicios de sesión fallidos en
   Windows. Cada prueba sigue recibiendo un contexto nuevo y aislado. */
const base=require('@playwright/test');
const {channel}=require('./browser-channel.cjs');
const {launchEdge}=require('./edge-profile.cjs');

const test=channel!=='msedge'?base.test:base.test.extend({
  browser:[async({playwright,headless,launchOptions},use)=>{
    const browser=await launchEdge(playwright.chromium,{...launchOptions,headless});
    await use(browser);
    await browser.close({reason:'Test ended.'});
  },{scope:'worker',timeout:0}]
});

module.exports={...base,test};
