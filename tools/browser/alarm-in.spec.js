const {test,expect}=require('@playwright/test');
/* «Dentro de…» (v621): ruedas de duración 0–24 h y 0–59 min en el mismo panel de alarma.
   Zona horaria fija: CI corre en UTC y las horas esperadas son de Madrid. */
test.use({timezoneId:'Europe/Madrid'});
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-10-15T15:20:00+02:00'));await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});await page.goto('/');});
const value=(page,id)=>page.locator('#'+id+' .drum-selected');
async function press(page,id,key,times){await page.locator('#'+id).focus();for(let i=0;i<times;i++)await page.keyboard.press(key);}

test('Dentro de abre en 0 h 30 min, da la vuelta en ambas ruedas y los minutos arrastran la hora',async({page},info)=>{
 await page.locator('#alarmTestBtn').click();
 await expect(page.locator('#alarmNapBtn')).toContainText('22 minutos');
 await expect(page.locator('#alarmNapBtn')).not.toContainText('Alarma dentro');
 const quick=await page.locator('#alarmInBtn').boundingBox(),nap=await page.locator('#alarmNapBtn').boundingBox();
 expect(Math.abs(quick.width-nap.width)).toBeLessThan(1);expect(Math.abs(quick.height-nap.height)).toBeLessThan(1);expect(Math.abs(quick.y-nap.y)).toBeLessThan(1);expect(quick.x).toBeLessThan(nap.x);
 await page.locator('#alarmInBtn').click();
 await expect(page.locator('#alarmInView')).toBeVisible();await expect(page.locator('#drumHour')).toBeHidden();await expect(page.locator('#alarmCreateBtn')).toBeHidden();
 await expect(value(page,'drumInHour')).toHaveText('00');await expect(value(page,'drumInMin')).toHaveText('30');
 await expect(page.locator('#alarmInResult')).toHaveText('Sonará a las 15:50');
 await page.screenshot({path:info.outputPath('dentro-de.png')});
 // v650: minutos más allá de 59 vuelven a 00 SIN cambiar la hora (cada rueda va por su cuenta).
 await press(page,'drumInMin','ArrowDown',31);
 await expect(value(page,'drumInMin')).toHaveText('01');await expect(value(page,'drumInHour')).toHaveText('00');
 await expect(page.locator('#alarmInResult')).toHaveText('Sonará a las 15:21');
 // Horas: de 00 hacia arriba pasa a 24 y el máximo es 24 h justas.
 await press(page,'drumInHour','ArrowUp',1);
 await expect(value(page,'drumInHour')).toHaveText('24');
 await expect(page.locator('#alarmInResult')).toHaveText('Máximo 24 h');await expect(page.locator('#alarmInCreate')).toBeDisabled();
 await press(page,'drumInMin','ArrowUp',1);
 await expect(value(page,'drumInMin')).toHaveText('00');await expect(value(page,'drumInHour')).toHaveText('24');
 await expect(page.locator('#alarmInResult')).toHaveText('Sonará a las 15:20 de mañana');await expect(page.locator('#alarmInCreate')).toBeEnabled();
 // Por debajo de 00 los minutos pasan a 59 y la hora tampoco cambia.
 await press(page,'drumInMin','ArrowUp',1);
 await expect(value(page,'drumInMin')).toHaveText('59');await expect(value(page,'drumInHour')).toHaveText('24');
 // Atrás vuelve al formulario normal; al reabrir Dentro de, empieza otra vez en 0 h 30 min.
 await page.locator('#alarmInBack').click();
 await expect(page.locator('#alarmInView')).toBeHidden();await expect(page.locator('#alarmCreateBtn')).toBeVisible();
 await page.locator('#alarmInBtn').click();
 await expect(value(page,'drumInHour')).toHaveText('00');await expect(value(page,'drumInMin')).toHaveText('30');
 // Cerrar el panel deja la vista normal para la próxima vez.
 await page.keyboard.press('Escape');await page.locator('#alarmTestBtn').click();
 await expect(page.locator('#alarmInView')).toBeHidden();await expect(page.locator('#drumHour')).toBeVisible();
});

test('Dentro de programa una sola alarma con el mensaje escrito y sin días',async({page})=>{
 const sent=[];await page.route('https://example.invalid/in/**',async route=>{sent.push(route.request().url());await route.fulfill({status:200,body:'ok'});});
 await page.evaluate(()=>appStorage.setItem('excelia-alarm-url','https://example.invalid/in'));
 await page.locator('#alarmTestBtn').click();await page.locator('#alarmMsg').fill('Horno');await page.locator('#alarmDaysBtns button').first().click();
 await page.locator('#alarmInBtn').click();await expect(value(page,'drumInMin')).toHaveText('30');
 await press(page,'drumInHour','ArrowDown',1);await expect(page.locator('#alarmInResult')).toHaveText('Sonará a las 16:50');
 await page.locator('#alarmInCreate').click();
 await expect.poll(()=>sent.length).toBe(1);
 const url=new URL(sent[0]);
 expect(url.searchParams.get('alarmH')).toBe('16');expect(url.searchParams.get('alarmM')).toBe('50');
 expect(url.searchParams.get('alarmMsg')).toBe('Horno');expect(url.searchParams.get('alarmDays')).toBe('');
 await expect(page.locator('#alarmPanel')).toBeHidden();
});
