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
  // v678: Plan cultural, Plan exterior y Retransmisión son casillas padre como los demás grupos.
  for(const id of ['cultural','exterior','retransmision'])await expect(page.locator('#evPlanPickerOv [data-plan-group="'+id+'"] .ev-type-dot svg')).toBeVisible();
  await expect(page.locator('#evPlanPickerOv [data-plan-group] svg.ev-plan-chevron')).toHaveCount(9);
  const tile=page.locator('[data-plan-group="cultural"]');await tile.click();
  const cards=page.locator('[data-group-pick="cultural"] [data-option]');
  await expect(cards).toHaveText(['Monólogo','Teatro','Scape Room','Ponencia','Otro']);
  await expect(cards.locator('svg')).toHaveCount(5);
  const heights=await cards.evaluateAll(els=>els.map(b=>b.offsetHeight)),tileHeight=await tile.evaluate(el=>el.offsetHeight);
  expect(heights.every(h=>h<tileHeight)).toBe(true);
  await page.screenshot({path:info.outputPath('planes-'+width+'.png')});await expect(page.locator('#evPlanConfirm')).toBeInViewport();
  await page.locator('#evPlanCancel').click();await expect(page.locator('#evPlanPickerWrap')).toHaveCount(0);
 }
 for(const type of ['Carrera','Merendar']){
  await page.locator('[data-picker=plans]').click();await choosePlan(page,type);await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue(type);
 }
 // «Otro» es Plan cultural sin opción, con el símbolo del plan.
 await page.locator('[data-picker=plans]').click();await choosePlan(page,'Plan cultural');await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Plan cultural');await toCategory(page);await expect(page.locator('#evFCultureBlock [aria-pressed=true]')).toHaveCount(0);
 await toDetails(page);await page.locator('#evFTitle').fill('Visita al museo');await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(()=>({type:EVENTS[0].type,title:EVENTS[0].title}))).toEqual({type:'Plan cultural',title:'Visita al museo'});
 await page.evaluate(()=>openEvForm(EVENTS[0]));await expect(page.locator('#evFTitle')).toHaveValue('Visita al museo');
 // Retransmisión: tres opciones y sin «Otro».
 await page.evaluate(()=>closeEvForm());await expect(page.locator('#evFWrap')).toHaveCount(0);await page.locator('#evAdd').click();await page.locator('[data-picker=plans]').click();
 await page.locator('[data-plan-group="retransmision"]').click();
 const broadcast=page.locator('[data-group-pick="retransmision"]');await expect(broadcast).toHaveClass(/open/);await expect(page.locator('[data-group-pick="cultural"]')).not.toHaveClass(/open/);
 await expect(broadcast.locator('[data-option]')).toHaveText(['Online','Televisión','Partido de fútbol']);
 await broadcast.locator('[data-option="Online"]').click();await page.screenshot({path:info.outputPath('retransmision.png')});
 await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Retransmisión online');
 await toCategory(page);await expect(page.locator('#evFBroadcastBlock [data-plan-option="Online"]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#evFCultureBlock')).toBeHidden();
});

/* v674/v678: casillas padre que solo se despliegan, panel de favoritos y opciones como casillas del grupo. */
test('Elige tu Plan agrupado: grupos, favoritos y opciones',async({page},info)=>{
 await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
 await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
 await page.locator('[data-picker=plans]').click();const picker=page.locator('#evPlanPickerOv');
 // Sin eventos, los favoritos son Comida, Tomar algo, Cena y Barbacoa, en su panel con título.
 await expect(picker.locator('.ev-plan-favorites .ev-culture-pick-title')).toHaveText('★ Favoritos');await expect(picker.locator('.ev-plan-all-title')).toHaveText('Todos los planes');
 // v682: Ver más despliega una segunda fila de favoritos y se recuerda al reabrir.
 {const tog=picker.locator('[data-fav-toggle]');await expect(tog).toHaveText('Ver más');await expect(picker.locator('#evPlanFavExtra')).toBeHidden();
  await tog.click();await expect(tog).toHaveAttribute('aria-expanded','true');await expect(tog).toHaveText('Ver menos');await expect(picker.locator('#evPlanFavExtra [data-type]')).toHaveCount(4);
  await page.screenshot({path:info.outputPath('favoritos-abiertos.png'),animations:'disabled'});
  await tog.click();await expect(picker.locator('#evPlanFavExtra')).toBeHidden();}
 // v682: cerrar un panel de arriba no desplaza la casilla pulsada (antes saltaba ~100 px).
 {const box=picker.locator('.ev-plan-options');await picker.locator('[data-plan-group=comer]').click();await box.evaluate(e=>e.scrollTop=e.scrollHeight);
  const shift=await picker.locator('[data-plan-group=ocio]').evaluate(t=>{const a=t.getBoundingClientRect().top;t.click();return Math.abs(t.getBoundingClientRect().top-a);});expect(shift).toBeLessThan(20);
  await picker.locator('[data-plan-group=ocio]').click();await box.evaluate(e=>e.scrollTop=0);}
 expect(await picker.locator('.ev-plan-favorites [data-type]').evaluateAll(els=>els.map(e=>e.dataset.type))).toEqual(['Comida','Tomar algo','Cena','Barbacoa','Quedar con','En mi casa','Cine','Salir de fiesta']);
 await expect(picker.locator('.ev-plan-group .ev-type-name')).toHaveText(['Comer y Beber','Quedada','Hacer Deporte','Celebrar','Ocio','Noche','Plan Cultural','Plan Exterior','Retrans\u00admisión']);
 await expect(picker.locator('[data-group-pick="noche"] [data-type]')).toHaveText(['Salir de Fiesta','Salir a Bailar','Copas']);
 await expect(picker.locator('[data-group-pick="quedada"] [data-type="Videollamada con"]')).toHaveCount(1);
 await expect(picker.locator('[data-type="Ponencia"],[data-type="Montaña"],[data-type="Reunión con"]')).toHaveCount(0);
 await expect(picker.locator('.ev-plan-dots')).toHaveCount(0);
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
 await picker.locator('.ev-plan-favorites [data-type="Cena"]').click();await expect(picker.locator('[data-type="Cena"].selected')).toHaveCount(2);await expect(food).toHaveClass(/has/);
 await page.screenshot({path:info.outputPath('agrupado-cena.png'),animations:'disabled'});
 // Plan exterior: Montaña y «Otro»; elegir una opción quita la anterior y marca el grupo.
 const outdoor=picker.locator('[data-plan-group="exterior"]');await outdoor.click();await expect(food).toHaveAttribute('aria-expanded','false');
 const options=picker.locator('[data-group-pick="exterior"] [data-option]');await expect(options).toHaveText(['Montaña','Otro']);
 await options.first().click();await expect(food).not.toHaveClass(/has/);await expect(outdoor).toHaveClass(/has/);await expect(picker.locator('[data-type].selected')).toHaveCount(1);
 await page.screenshot({path:info.outputPath('agrupado-exterior.png'),animations:'disabled'});
 await picker.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Montaña');
 await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(()=>({type:EVENTS[0].type,outdoorPlan:EVENTS[0].outdoorPlan}))).toEqual({type:'Plan exterior',outdoorPlan:'Montaña'});
 // Al reabrir con un plan de grupo elegido, su grupo aparece desplegado; los favoritos cuentan los eventos.
 await page.evaluate(()=>{EVENTS.push(...['Copas','Copas','Copas'].map((type,i)=>({id:'fav'+i,kind:'puntual',type,title:type,start:'2026-11-2'+i})));});
 await page.locator('#evAdd').click();await page.locator('#evFTypePicker [data-type="Cena"]').click();await page.locator('[data-picker=plans]').click();
 await expect(food).toHaveAttribute('aria-expanded','true');await expect(food).toHaveClass(/has/);
 await expect(picker.locator('.ev-plan-favorites [data-type]').first()).toHaveAttribute('data-type','Copas');
});

/* Comparación temporal (20/12/2026): «Antes» vuelve a la cuadrícula plana; «Agrupado», a los grupos. */
test('Elige tu Plan: conmutador Antes / Agrupado dentro del selector',async({page},info)=>{
 await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
 await page.setViewportSize({width:320,height:760});
 await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
 await expect(page.locator('[data-group=plans] [data-plan-mode]')).toHaveCount(0);
 await page.locator('[data-picker=plans]').click();const picker=page.locator('#evPlanPickerOv');
 const modes=picker.locator('[data-plan-mode]');await expect(modes).toHaveText(['Antes','Agrupado']);await expect(picker.locator('[data-plan-mode=grupos]')).toHaveAttribute('aria-pressed','true');
 await picker.locator('[data-plan-mode=antes]').click();await expect(picker.locator('[data-plan-mode=antes]')).toHaveAttribute('aria-pressed','true');
 await expect(picker.locator('[data-plan-group]')).toHaveCount(0);await expect(picker.locator('.ev-plan-favorites')).toHaveCount(0);
 await expect(picker.locator('.ev-plan-options>.ev-plan-option [data-type]')).toHaveCount(32);
 // Plan cultural se elige y despliega sus opciones; quitar la opción conserva el plan.
 const culture=picker.locator('.ev-plan-option [data-type="Plan cultural"]');await culture.click();await expect(culture).toHaveClass(/selected/);
 const pick=picker.locator('[data-family-pick="Plan cultural"]');await expect(pick).toBeVisible();await expect(pick.locator('[data-option]')).toHaveText(['Monólogo','Teatro','Scape Room','Ponencia']);
 await pick.locator('[data-option="Teatro"]').click();await expect(culture).toHaveClass(/selected/);await expect(pick.locator('[data-option="Teatro"]')).toHaveClass(/selected/);
 await pick.locator('[data-option="Teatro"]').click();await expect(culture).toHaveClass(/selected/);await expect(pick.locator('[data-option="Teatro"]')).not.toHaveClass(/selected/);
 await pick.locator('[data-option="Teatro"]').click();await page.screenshot({path:info.outputPath('antes-teatro.png'),animations:'disabled'});
 // Al volver a «Agrupado» sin cerrar, el mismo plan aparece en su grupo desplegado.
 await picker.locator('[data-plan-mode=grupos]').click();
 await expect(picker.locator('[data-plan-group="cultural"]')).toHaveAttribute('aria-expanded','true');await expect(picker.locator('[data-group-pick="cultural"] [data-option="Teatro"]')).toHaveClass(/selected/);
 await page.screenshot({path:info.outputPath('agrupado-teatro.png'),animations:'disabled'});
 // Confirmar no vuelve a preguntar el tipo en el formulario: la opción queda guardada y oculta.
 await picker.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Teatro');
 await expect(page.locator('#evFCultureBlock')).toBeHidden();await expect(page.locator('#evFCultureBlock [data-plan-option=Teatro]')).toHaveAttribute('aria-pressed','true');
 await page.screenshot({path:info.outputPath('formulario.png'),animations:'disabled'});
});
