/* Formulario de eventos en dos pasos (v594): categoría y datos.
   Ayudas para que las pruebas recorran el mismo camino que una persona. */
async function formStep(page){return page.locator('#evFormOv .ev-event-form-sheet').getAttribute('data-step');}
/* Paso 1 (categoría): desde los datos se llega con «Cambiar ›». */
async function toCategory(page){if(await formStep(page)==='details')await page.locator('#evFCatSummary').click();}
/* Paso 2 (datos): si la categoría elegida deja opciones en el paso 1, «Continuar». */
async function toDetails(page){if(await formStep(page)==='category')await page.locator('#evFNext').click();}
async function pickKind(page,kind){await toCategory(page);await page.locator('.ev-kind-btn[data-kind="'+kind+'"]').click();}
async function pickCategory(page,type,kind){
  await toCategory(page);
  if(kind)await page.locator('.ev-kind-btn[data-kind="'+kind+'"]').click();
  await page.locator('#evFTypePicker [data-type="'+type+'"]').first().click();
  await toDetails(page);
}
module.exports={formStep,toCategory,toDetails,pickKind,pickCategory};
