const {test,expect}=require('@playwright/test');
const {toCategory,toDetails,pickKind,pickCategory}=require('./event-form-steps-helper');
const {chooseTime}=require('./time-picker-helper');
/* Fecha fija por defecto: en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
test('referencia invisible, cancelar, minutos exactos y quitar hora de inicio',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('excelia-popup-dismissed','1'));
  await page.goto('/');await page.locator('#eventsBtn').click();
  await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
  await pickCategory(page,'Cena');
  await expect(page.locator('#evFTime')).toHaveValue('');
  await expect(page.locator('input[type="time"]')).toHaveCount(0);
  await toDetails(page);await page.locator('#evFTime').click();
  await expect(page.locator('#timePickerHours')).toHaveAttribute('aria-valuenow','21');
  await expect(page.locator('#timePickerMinutes')).toHaveAttribute('aria-valuenow','0');
  await page.locator('#timePickerCancel').click();
  await expect(page.locator('#evFTime')).toHaveValue('');
  await toDetails(page);await chooseTime(page,'#evFTime','20:37');
  await toDetails(page);await chooseTime(page,'#evFEndTime','22:43');
  await toDetails(page);await page.locator('#evFTime').click();
  await expect(page.locator('#timePickerMinutes')).toHaveAttribute('aria-valuenow','37');
  await page.locator('#timePickerClear').click();
  await expect(page.locator('#evFTime')).toHaveValue('');
  await expect(page.locator('#evFEndTime')).toHaveValue('');
  await expect(page.locator('#evFEndTime')).toBeDisabled();
  await toDetails(page);await page.locator('#evFSave').click();
  const event=await page.evaluate(()=>EVENTS[0]);
  expect(event.time).toBeFalsy();expect(event.endTime).toBeFalsy();
});
