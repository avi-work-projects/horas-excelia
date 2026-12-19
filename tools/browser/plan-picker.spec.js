const {test,expect}=require('./fixtures.cjs');
const {toCategory,toDetails,pickKind,pickCategory,planOption,choosePlan}=require('./event-form-steps-helper');
/* Fecha fija por defecto: en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
test('planes: cuatro accesos, selección provisional, confirmar fijo y persistencia',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('excelia-popup-dismissed','1'));
  await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
  const quick=page.locator('[data-quick=plans]>button');await expect(quick).toHaveCount(4);
  expect(await quick.allTextContents()).toEqual(['Comida','Tomar Algo','Cena','Otros']);
  await page.locator('#evFTypePicker [data-type="Cena"]').click();
  await page.locator('[data-picker=plans]').click();await choosePlan(page,'Brunch');
  await expect(page.locator('#evFTitle')).toHaveValue('Cena');
  await page.locator('#evPlanCancel').click();await expect(page.locator('#evPlanPickerWrap')).toHaveCount(0);
  await expect(page.locator('#evFTitle')).toHaveValue('Cena');
  await page.locator('[data-picker=plans]').click();await choosePlan(page,'Videollamada con');
  await expect(page.locator('.ev-plan-header [data-type="Plan/Quedada"]')).toHaveText('');
  await expect(page.locator('.ev-plan-options [data-type="Plan/Quedada"]')).toHaveCount(0);
  await expect(page.locator('#evPlanConfirm')).toBeInViewport();
  await choosePlan(page,'Brunch');await page.locator('#evPlanConfirm').click();
  await expect(page.locator('#evFTitle')).toHaveValue('Brunch');await expect(page.locator('#evFTime')).toHaveValue('');
  await expect(page.locator('#evPlanPickerWrap')).toHaveCount(0);
  await toDetails(page);await page.locator('#evFTime').click();await expect(page.locator('#timePickerHours')).toHaveAttribute('aria-valuenow','11');
  await page.locator('#timePickerCancel').click();await expect(page.locator('#timePickerWrap')).toHaveCount(0);
  await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
  expect(await page.evaluate(()=>EVENTS[0].type)).toBe('Brunch');expect(await page.evaluate(()=>EVENTS[0].time)).toBeFalsy();
  await page.evaluate(()=>openEvForm(EVENTS[0]));await expect(page.locator('[data-group=plans] .ev-quick-selection')).toContainText('Brunch');
  await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
  expect(await page.evaluate(()=>EVENTS[0].type)).toBe('Brunch');
});

test('nuevos planes: símbolos y selección en móvil',async({page},info)=>{
 await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
 await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
 for(const width of [320,400]){
  await page.setViewportSize({width,height:880});await page.locator('[data-picker=plans]').click();
  for(const type of ['Plan cultural','Plan exterior','Retransmisión'])await expect(page.locator('#evPlanPickerOv [data-type="'+type+'"] svg')).toBeVisible();
  await expect(page.locator('#evPlanPickerOv [data-plan-group] svg.ev-plan-chevron')).toHaveCount(6);
  await page.locator('#evPlanPickerOv [data-type="Plan cultural"]').click();
  const culture=page.locator('[data-family-pick="Plan cultural"]');
  const cards=culture.locator('[data-plan-option-pick]');
  await expect(cards).toHaveText(['Monólogo','Teatro','Scape Room','Ponencia']);
  await expect(cards.locator('svg')).toHaveCount(4);
  await culture.scrollIntoViewIfNeeded();
  const layout=await culture.evaluate(row=>({
   cardHeights:[...row.querySelectorAll('button')].map(button=>button.offsetHeight),
   planHeight:document.querySelector('#evPlanPickerOv .ev-plan-option [data-type="Plan cultural"]').offsetHeight,
   /* Los desplegables plegados no ocupan sitio: la siguiente fila visible es la de Retransmisión. */
   gap:document.querySelector('#evPlanPickerOv .ev-plan-option [data-type="Retransmisión"]').parentElement.offsetTop-row.offsetTop-row.offsetHeight
  }));
  expect(layout.cardHeights.every(height=>height<layout.planHeight)).toBe(true);
  expect(layout.gap).toBe(6);
  await page.screenshot({path:info.outputPath('planes-'+width+'.png')});await expect(page.locator('#evPlanConfirm')).toBeInViewport();
  await page.locator('#evPlanCancel').click();await expect(page.locator('#evPlanPickerWrap')).toHaveCount(0);
 }
 for(const type of ['Carrera','Merendar']){
  await page.locator('[data-picker=plans]').click();await choosePlan(page,type);await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue(type);
 }
 await page.locator('[data-picker=plans]').click();await page.locator('#evPlanPickerOv [data-type="Plan cultural"]').click();await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Plan cultural');await toCategory(page);await expect(page.locator('#evFCultureBlock [aria-pressed=true]')).toHaveCount(0);
 await toDetails(page);await page.locator('#evFTitle').fill('Visita al museo');await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(()=>({type:EVENTS[0].type,title:EVENTS[0].title}))).toEqual({type:'Plan cultural',title:'Visita al museo'});
 await page.evaluate(()=>openEvForm(EVENTS[0]));await expect(page.locator('#evFTitle')).toHaveValue('Visita al museo');
 // v666: Retransmisión despliega sus tres opciones; al cambiar de plan la opción se olvida.
 await page.evaluate(()=>closeEvForm());await expect(page.locator('#evFWrap')).toHaveCount(0);await page.locator('#evAdd').click();await page.locator('[data-picker=plans]').click();
 await page.locator('#evPlanPickerOv [data-type="Retransmisión"]').click();
 const broadcast=page.locator('[data-family-pick="Retransmisión"]');await expect(broadcast).toHaveClass(/open/);await expect(page.locator('[data-family-pick="Plan cultural"]')).not.toHaveClass(/open/);
 await expect(broadcast.locator('[data-plan-option-pick]')).toHaveText(['Online','Televisión','Partido de fútbol']);
 await broadcast.locator('[data-plan-option-pick="Online"]').click();await page.screenshot({path:info.outputPath('retransmision.png')});
 await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Retransmisión online');
 await toCategory(page);await expect(page.locator('#evFBroadcastBlock [data-plan-option="Online"]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#evFCultureBlock')).toBeHidden();

});

/* v674: grupos que solo se despliegan, favoritos y planes con opciones (Plan exterior · Montaña). */
test('Elige tu Plan agrupado: grupos, favoritos y opciones',async({page},info)=>{
 await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
 await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
 await page.locator('[data-picker=plans]').click();const picker=page.locator('#evPlanPickerOv');
 // Sin eventos, los favoritos son Comida, Tomar algo, Cena y Barbacoa, antes del separador.
 expect(await picker.locator('.ev-plan-options>.ev-plan-option [data-type]').evaluateAll(els=>els.slice(0,4).map(e=>e.dataset.type))).toEqual(['Comida','Tomar algo','Cena','Barbacoa']);
 await expect(picker.locator('.ev-plan-group .ev-type-name')).toHaveText(['Comer y Beber','Quedada','Hacer Deporte','Celebrar','Ocio','Noche']);
 await expect(picker.locator('[data-group-pick="noche"] [data-type]')).toHaveText(['Salir de Fiesta','Salir a Bailar','Copas']);
 await expect(picker.locator('[data-group-pick="quedada"] [data-type="Videollamada con"]')).toHaveCount(1);
 await expect(picker.locator('[data-type="Ponencia"],[data-type="Montaña"],[data-type="Reunión con"]')).toHaveCount(0);
 // Un grupo se abre y se cierra, uno cada vez, y nunca queda elegido.
 const food=picker.locator('[data-plan-group="comer"]'),sport=picker.locator('[data-plan-group="deporte"]');
 await food.click();await expect(food).toHaveAttribute('aria-expanded','true');await expect(picker.locator('[data-group-pick="comer"]')).toBeVisible();
 await sport.click();await expect(food).toHaveAttribute('aria-expanded','false');await expect(picker.locator('[data-group-pick="comer"]')).toBeHidden();
 await sport.click();await expect(sport).toHaveAttribute('aria-expanded','false');await expect(picker.locator('#evPlanConfirm')).toBeDisabled();
 // Elegir un plan de dentro no cambia el nombre ni el símbolo del grupo: solo ✓ y borde naranja.
 const symbol=await sport.locator('.ev-type-dot').innerHTML();
 await choosePlan(page,'Pádel');await expect(sport).toHaveClass(/has/);await expect(sport.locator('.ev-type-name')).toHaveText('Hacer Deporte');
 expect(await sport.locator('.ev-type-dot').innerHTML()).toBe(symbol);await expect(sport).toHaveCSS('border-top-color','rgb(189, 97, 25)');
 await expect(picker.locator('#evPlanConfirm')).toBeEnabled();
 await choosePlan(page,'Pádel');await expect(sport).not.toHaveClass(/has/);await expect(picker.locator('#evPlanConfirm')).toBeDisabled();
 // Un favorito y su casilla del grupo se marcan a la vez.
 await picker.locator('.ev-plan-options>.ev-plan-option [data-type="Cena"]').click();await expect(picker.locator('[data-type="Cena"].selected')).toHaveCount(2);await expect(food).toHaveClass(/has/);
 await page.screenshot({path:info.outputPath('agrupado-cena.png'),animations:'disabled'});
 // Plan con opciones: tres puntos, se elige, pliega el grupo abierto y despliega sus opciones.
 await food.click();await expect(food).toHaveAttribute('aria-expanded','true');
 const outdoor=picker.locator('.ev-plan-options [data-type="Plan exterior"]');await expect(outdoor.locator('.ev-plan-dots i')).toHaveCount(3);
 await outdoor.click();await expect(food).toHaveAttribute('aria-expanded','false');await expect(food).not.toHaveClass(/has/);
 const options=picker.locator('[data-family-pick="Plan exterior"]');await expect(options).toHaveClass(/open/);await expect(options.locator('[data-plan-option-pick]')).toHaveText(['Montaña']);
 await options.locator('[data-plan-option-pick="Montaña"]').click();await page.screenshot({path:info.outputPath('agrupado-exterior.png'),animations:'disabled'});
 await picker.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Montaña');
 await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(()=>({type:EVENTS[0].type,outdoorPlan:EVENTS[0].outdoorPlan}))).toEqual({type:'Plan exterior',outdoorPlan:'Montaña'});
 // Al reabrir con un plan de grupo elegido, su grupo aparece desplegado; los favoritos cuentan los eventos.
 await page.evaluate(()=>{EVENTS.push(...['Copas','Copas','Copas'].map((type,i)=>({id:'fav'+i,kind:'puntual',type,title:type,start:'2026-11-2'+i})));});
 await page.locator('#evAdd').click();await page.locator('#evFTypePicker [data-type="Cena"]').click();await page.locator('[data-picker=plans]').click();
 await expect(food).toHaveAttribute('aria-expanded','true');await expect(food).toHaveClass(/has/);
 await expect(picker.locator('.ev-plan-options>.ev-plan-option [data-type]').first()).toHaveAttribute('data-type','Copas');
});
