/* Formulario de eventos en dos pasos (v594): categoría y datos.
   Ayudas para que las pruebas recorran el mismo camino que una persona. */
async function formStep(page){return page.locator('#evFormOv .ev-event-form-sheet').getAttribute('data-step');}
/* Paso 1 (categoría): desde los datos se llega con «Cambiar ›». */
async function toCategory(page){if(await formStep(page)==='details')await page.locator('#evFCatSummary').click();}
/* Paso 2 (datos): si la categoría elegida deja opciones en el paso 1, «Continuar». */
async function toDetails(page){if(await formStep(page)==='category')await page.locator('#evFNext').click();}
async function pickKind(page,kind){await toCategory(page);await page.locator('.ev-kind-btn[data-kind="'+kind+'"]').click();}
/* v611: pulsar otra vez la categoría elegida la desmarca, así que solo se pulsa si no lo está.
   Con {stay:true} se queda en el paso 1 (color y forma de «Otros» solo están ahí). */
async function pickCategory(page,type,kind,opts){
  await toCategory(page);
  if(kind)await page.locator('.ev-kind-btn[data-kind="'+kind+'"]').click();
  const option=page.locator('#evFTypePicker [data-type="'+type+'"]').first();
  if(!await option.evaluate(el=>el.classList.contains('selected')))await option.click();
  if(!(opts&&opts.stay))await toDetails(page);
}
/* v674: Elige tu Plan agrupado. Devuelve la casilla de un plan; si está dentro de un grupo,
   abre antes el grupo (un plan puede estar también en la fila de favoritos). Un plan con
   opciones se elige sin opción con «Otro» (data-option=""). */
async function planOption(page,type){
  const picker=page.locator('#evPlanPickerOv'),inner=picker.locator('[data-group-pick]').filter({has:page.locator('[data-type="'+type+'"]')});
  if(!await inner.count())return picker.locator('.ev-plan-options [data-type="'+type+'"]').first();
  if(!await inner.evaluate(el=>el.classList.contains('open')))await picker.locator('[data-plan-group="'+await inner.getAttribute('data-group-pick')+'"]').click();
  return inner.locator('[data-type="'+type+'"]:not([data-option]), [data-type="'+type+'"][data-option=""]');
}
async function choosePlan(page,type){const option=await planOption(page,type);await option.scrollIntoViewIfNeeded();await option.click();}
module.exports={formStep,toCategory,toDetails,pickKind,pickCategory,planOption,choosePlan};
