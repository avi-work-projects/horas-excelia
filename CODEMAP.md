# CODEMAP — índice de símbolos

> Generado por `node tools/codemap.js`. **Regenerar tras cambios grandes.**
> Formato: `nombre:línea`. Para leer solo lo necesario: localiza el símbolo aquí
> con grep y abre ese fichero con `offset`/`limit` alrededor de la línea.

## JavaScript

### js/alarm-panel.js  _(129 líneas)_
**Estado global:** ALARM_PANEL_ANCHOR:3 · ALARM_PANEL_BACK:4 · ALARM_PANEL_PREPARE:5 · ALARM_IN_CYCLES:48

**Funciones:** closeAlarmPanel:7 · positionAlarmPanel:18 · toggleAlarmPanel:21 · initAlarmPanel:32 · alarmLoopDrum:49 · alarmLoopIndex:76 · alarmLoopValue:77 · alarmLoopMark:78 · alarmLoopMove:83 · alarmLoopRecenter:86 · alarmInMinutes:94 · alarmInTarget:100 · alarmInRefresh:105 · openAlarmIn:114 · closeAlarmIn:124

### js/alarms.js  _(61 líneas)_
**Estado global:** ALARMS_SK:8 · ALARM_REQUESTS:9 · ALARMS:10

**Funciones:** saveAlarms:18 · addAlarm:24 · removeAlarm:31 · isAlarmPast:36 · nextAlarmTime:44 · requestMacroAlarm:50 · settled:54

### js/app-symbols.js  _(57 líneas)_
**Estado global:** APP_SYMBOL_STROKE:3 · APP_SYMBOLS:6

**Funciones:** appSymbolHtml:38 · weddingRingsHtml:43 · trashIconHtml:45 · bulbIconHtml:50

### js/birthdays-bind.js  _(357 líneas)_
**Funciones:** bindBdayFormEvents:1 · openBday:49 · closeBday:53 · refreshBday:54 · applyBdaySearch:58 · bindBdayEvents:93 (!208) · updateListOffset:99 · _bdResetScroll:139 · _bdScrollToToday:141 · bindBdayUpcoming:301 · bdayPanelHost:341 · openBdayCalendarDay:348 · close:349

### js/birthdays-groups.js  _(95 líneas)_
**Estado global:** BDAY_GROUP_DEFAULTS:2 · BDAY_GROUP_FILTER:3 · BDAY_EDIT_GROUP:4 · BDAY_GROUP_PENDING:5 · BDAY_SHOW_GROUPS:6

**Funciones:** bdayNormalizeGroup:7 · bdayGroups:14 · bdayGroupCatalog:15 · bdayGroupHue:17 · bdayGroupTags:18 · bdayGroupMatch:19 · bdayGroupChips:20 · renderBdayGroupTools:21 · bdayGroupFilterLabel:29 · renderBdayGroupPickerFields:30 · renderBdayGroupFields:31 · renderBdayPersonGroups:32 · bindBdayCategoryButton:33 · openBdayCategoryPicker:37 · close:38 · bdayReadGroupFields:45 · updateBdayGroupStatus:46 · bindBdayGroupTools:57 · bdaySaveGroupDraft:64 · cancelBdayGroupEdit:70 · openBdayGroupEdit:71 · close:72 · bindBdayGroupEdit:81 · toggleBdayGroupPerson:89

### js/birthdays-panels.js  _(326 líneas)_
**Funciones:** bdaySwitchPanel:1 · renderBdayNameVip:6 · updateBdayNameVip:7 · renderBdayVipToggle:8 · renderBdayDetail:9 · renderBdayAlarmPanel:30 · fmtDate:41 · dayLbl:45 · bdAlarmTimeField:82 · bdAlarmTimeRead:85 · openBdayAlarm:89 · back:94 · _bdRefreshBoth:98 · closeBdayAlarm:103 · bindBdayAlarmEvents:105 (!109) · fmtD:195 · rememberDay:198 · onOk:199 · onErr:200 · renderBdayForm:214 · openBdayDetail:241 · savePerson:245 · closeBdayDetail:261 · openBdayForm:264 · back:265 · closeBdayForm:274 · deleteBdayPerson:278 · persist:281 · bindBdayDateFields:284 · update:286 · openBdayDatePicker:298 · close:299 · index:315 · mark:316 · select:317

### js/birthdays-render.js  _(248 líneas)_
**Estado global:** DN7:95

**Funciones:** renderBdayVipFilter:1 · renderBdayUpcoming:5 · getBdaysInRange:10 · renderGroup:18 · bdayCalendarPeople:77 · bdayCalendarName:80 · renderBdayCalendarDay:87 · renderBdayCalMonth:93 · renderBdayList:134 · getEffVip:142 · renderBdayAddButton:190 · renderBdayContent:193

### js/birthdays.js  _(190 líneas)_
**Estado global:** BDAY_STORAGE_KEY:5 · BDAY_YEAR:6 · BDAY_CAL_VIP:7 · BDAY_EDIT:8 · BDAY_SEARCH:9 · BDAY_LIST_TOP:10 · BDAY_UP_VIP:11 · BDAY_FILTER_VIP:12 · BDAY_EDIT_VIP:13 · BDAY_VIP_PENDING:14 · BDAY_ALARM_SET_KEY:68 · BDAY_ALARM_SET:69 · BDAY_ALARM_COUNT_KEY:70 · BDAY_ALARM_COUNT:71 · BDAY_PALETTE:75 · BDAYS:79 · BDAY_RECENT_DAYS:102

**Funciones:** _showBdayInlineCtrl:20 · tc:88 · bdName:89 · getBdayColor:91 · getBdaysOn:100 · bdayItemsInRange:104 · bdayRelativeLabel:114 · daysUntil:123 · bdayCanSetAlarm:131 · hasUpcomingBday:137 · updateBdayBtn:143 · getBdayAlarmKey:153 · isBdayAlarmSet:154 · setBdayAlarmState:158 · syncVipBdaysToEvents:165

### js/bodas-assign.js  _(466 líneas)_
**Estado global:** DN2:171 · BODA_ASSIGN:204

**Funciones:** bodaOpenSheet:1 · bodaCloseSheet:4 · bodaCreatedAt:10 · bodaIssues:15 · _renderBodaIssueCards:31 · card:34 · openBodaIssue:55 (!82) · findEv:98 · closeBodaIssue:137 · _bodaWeekKey:140 · bodaStatsOverview:148 · _renderBodaStats:157 · openBodaAssign:205 · closeBodaAssign:228 · renderBodaAssign:232 · renderBodaAssignHtml:236 (!88) · bindBodaAssign:324 · openBodaPlacePicker:396 · closeBodaPlacePicker:429 · bodaAplicarCampo:433 · bodaTrasElegir:443 · bodaEndAt:455

### js/bodas-bind.js  _(364 líneas)_
**Estado global:** BODA_RENDER_CLASSES:359

**Funciones:** bodaWedHint:2 · renderBodaCoupleForm:7 · openBodaCoupleForm:47 · closeBodaCoupleForm:101 · bodaRefreshRow:105 · bodaCalRefresh:137 · bodaCalMove:143 · bindBodaCalendar:150 · selectDay:165 · toggleCouple:170 · bindBodasEvents:181 (!167) · _guardaPendientes:200 · findClass:282 · bodaMatchesDate:348 · bodaMatchesClasses:354 · renderBodasBody:360

### js/bodas-class-form.js  _(276 líneas)_
**Estado global:** BODA_FORM:1

**Funciones:** openBodaClaseForm:2 · bodaDuplicarClase:24 · _bodaFormRender:33 (!143) · closeBodaClaseForm:176 · openBodaCouplePicker:183 · row:194 · apply:211 · closeBodaCouplePicker:225 · openBodaTimePicker:228 · closeBodaTimePicker:240 · openBodaDurationPicker:244 · close:249 · bodaTeachersLabel:254 · openBodaTeachersPicker:257 · close:263

### js/bodas-config.js  _(174 líneas)_
**Estado global:** BODA_CONFIG_SK:2 · BODA_CONFIG:3

**Funciones:** bodaLoadConfig:4 · bodaApplyConfig:15 · saveBodaConfig:24 · validateBodaConfig:25 · importBodaConfig:42 · bodaPackOf:58 · bodaDuration:59 · bodaDefaultDuration:60 · bodaDurationOf:61 · bodaConfigUsed:62 · bodaSetCatalogItem:66 · bodaDeleteCatalogItem:75 · bodaTaken:80 · bodaPackStats:85 · bodaTeacherName:97 · bodaTeacherCount:98 · bodaTeacherStats:99 · renderBodaPackStats:105 · renderBodaConfig:123 · openBodaConfig:142 · bindBodaConfig:143 · openBodaCatalogForm:152

### js/bodas-stats-history.js  _(150 líneas)_
**Estado global:** BODA_MONTHS_MIN:123

**Funciones:** bodaMonthSeries:9 · bodaWeekSeries:25 · bodaStatsRecords:41 · best:45 · bodaFmtRate:62 · renderBodaRecords:63 · bodaScrollBarChart:82 · bodaPadMonths:124 · renderBodaHistoryCharts:132 · bindBodaHistoryCharts:144

### js/bodas-stats-insights.js  _(118 líneas)_
**Estado global:** BODA_STATS_YEAR:4 · DAYS:102

**Funciones:** bodaStatsYears:6 · bodaStatsInYear:12 · bodaStatsCouples:13 · renderBodaYearPicker:18 · bodaComplianceStats:32 · bodaLeadStats:42 · bodaSumRow:55 · bodaSumPart:59 · renderBodaSummary:62 · n:65 · renderBodaSeason:82 · bodaHeatData:89 · renderBodaHeatmap:99

### js/bodas.js  _(714 líneas)_
**Estado global:** BODAS_SK:13 · BODA_COUPLES:14 · BODA_PLACE_LIST:25 · BODA_PLACE_DEFAULT:31 · BODA_PLACE_NONE:34 · BODA_PLACE_SHORT:35 · BODA_PLACE_DESC:36 · BODA_PLACE_EMOJI:39 · BODA_WHITE:56 · BODA_SLOTS:57 · BODA_NO_TIME_COLOR:63 · BODA_NO_COUPLE_COLOR:64 · BODA_DEFAULT_TIME:65 · BODA_PALETTE:68 · BODA_CLOSED_SK:236 · BODA_CLOSED:237 · BODA_PENDING:256 · BODA_SUBTAB:298 · BODA_CLASS_MODE:299 · BODA_CLASES_SEARCH:300 · BODA_HIDE_PAST:301 · BODA_HIDE_CLOSED:302 · BODA_CARD_OPEN:303 · BODA_PAREJAS_SEARCH:304 · BODA_PAREJAS_SORT:306 · BODA_PAREJAS_CLASSES:307 · BODA_PAREJAS_FILTER:308 · BODA_CAL_DAY:309 · BODA_CAL_HL:310 · BODA_CAL_YEAR:311 · BODA_CAL_MONTH:312 · BODA_PAREJAS_SORTS:474

**Funciones:** saveBodas:18 · bodaPlaceEmoji:40 · bodaPlaceOf:44 · bodaPlaceLabel:49 · bodaNextColor:70 · bodaCouple:78 · bodaSlot:82 · bodaSlotColors:92 · bodaMarkFor:97 · evBodaSvg:103 · bodaClasses:120 · bodaPrimeraClase:124 · bodaClassesOfCouple:128 · bodaEsUltimoEnsayo:132 · bodaUltimoEnsayoHtml:138 · bodaFreeClasses:141 · bodaClaseById:144 · bodaSortClasses:148 · bodaClassesOnDay:155 · bodaNewClass:158 · bodaNormalizeClasses:173 · bodaPlaceForNewOn:210 · bodaDayFull:215 · bodaBulkCreate:219 · bodaProgress:230 · saveBodaClosed:241 · bodaIsClosed:242 · bodaReopenDay:243 · bodaToggleClosed:247 · bodaPendingCount:257 · bodaEff:259 · bodaSetPending:268 · bodaPendingApply:272 · bodaPendingDiscard:295 · _bodaLegendHtml:315 · _renderBodaCalendario:326 (!109) · _renderBodasBody:435 · _bodaCmpFecha:465 · bodaSortOption:479 · openBodaSortPicker:481 · close:492 · bodaFaltaUrgente:497 · bodaFaltaHtml:502 · bodaUrgentCouples:506 · _renderBodaParejas:510 (!82) · _bodaFmt:592 · bodaClassRoHtml:594 · _bodaFmtCorto:608 · _renderBodaClases:615 (!99)

### js/core.js  _(901 líneas)_
**Estado global:** APP_VERSION:6 · SWIPE_ACTIVE_STOP:22 · NAV_BACK:123 · THEME_STORAGE_KEY:126 · THEME:127 · THEME_LABELS:133 · THEME_META:134 · THEME_SEQUENCE:135 · ACTION_STYLE_KEY:151 · ACTION_STYLE:152 · ECON_YEAR_CONFIG:169 · MN_SHORT:171 · INK_DARK:226 · DN5:561 · FESTIVOS_ANIO:765 · HOURS_WEEK_UNLOCKED:775 · NAV_SWITCH_TIMER:882

**Funciones:** normalizeMacroBase:9 · addSwipe:23 · startedInScrollX:30 · startedInPanel:43 · addLongPress:88 · start:92 · move:106 · end:109 · applyTheme:136 · cycleTheme:143 · applyActionStyle:153 · updateThemeBtn:158 · fmtTimeRange:173 · load:178 · save:190 · loadEconYear:195 · saveEconYear:214 · inkOn:227 · fakeTrans:233 · simpleBarChart:250 · hBarRows:274 · shareOrDownload:291 · fallback:298 · download:299 · dispatchIcon:329 · homeScheduleLabel:330 · renderDocumentIcon:331 · menuTitle:333 · escHtml:339 · mkey:344 · getMonthH:345 · defH:351 · dayH:352 · dayT:353 · dk:354 · fd:355 · ad:356 · fh:357 · fhP:358 · isToday:359 · isPast:360 · wn:361 · weeks:364 · homeSubmissionStatus:378 · homeSubmissionShowsSummary:394 · paintHomeMonthFoot:399 · renderHomeSubmissionStatus:407 · getWD:429 · _toastDuration:446 · _toastToTop:449 · _toastIcon:454 · _toastReset:458 · _toastBindSwipe:468 · end:493 · showToast:511 · sendEmail:540 · editPencilHtml:543 · eyeIconHtml:545 · prohibitionIconHtml:546 · sendManualEmail:547 · buildMailtoBody:560 · render:582 · replaceIfChanged:603 · buildHomeCalendar:611 · openSheet:664 · closeSheet:683 · selectType:689 · contarVacaciones:724 · confirmarCupoVacaciones:737 · contarFestivos:753 · confirmarCupoFestivos:766 · _panelBorrarLuego:796 · _panelCancelarBorrado:807 · abrirPanel:809 · engancharFondo:830 · abrirUnaVez:848 · cerrarPanel:854 · renderNavBar:865 · bindNavBar:872 · navigateMain:884 · open:895

### js/csv-sync.js  _(40 líneas)_
**Estado global:** CSV_EXPORT_KEY:2 · CSV_WARNED:3

**Funciones:** csvYearContent:4 · csvExportRecords:15 · csvRecordExport:18 · csvPendingWarnings:23 · csvCheckChanges:32

### js/data-integrity.js  _(193 líneas)_
**Estado global:** STORAGE_ERROR:2 · MAIL_CFG_SK:139

**Funciones:** fail:5 · validIsoDate:21 · validateImport:25 (!106) · visit:27 · hour:88 · days:89 · schedule:90 · validBirthday:131 · prepareImportRelations:132 · loadMailConfig:140 · saveMailConfig:143 · birthdayValidation:146 · rutLimitExceeded:151 · legacy:182

### js/econ-tone.js  _(27 líneas)_
**Estado global:** ECON_TONE_KEY:4 · ECON_TONES:5

**Funciones:** econToneCurrent:6 · applyEconTone:10 · renderEconToneSetting:14

### js/economics-analisis.js  _(796 líneas)_
**Estado global:** ANALISIS_SUB:6 · ANALISIS_SORT:7 · ANALISIS_FILTER_TEXT:8 · ANALISIS_FILTER_CAT:9 · ANALISIS_CAT_MODE:10 · ANALISIS_DET_MODE:11 · ANALISIS_RES_MODE:12 · ANALISIS_SEG_NORMAL:15

**Funciones:** renderEconAnalisis:17 · _renderAnalisisGastos:32 (!249) · _triDonut:281 · _renderAnalisisHipoteca:303 (!119) · _ahRow:422 · _donutChart:427 · _balanceEvolutionChart:443 · xPos:476 · yPos:477 · _renderSubrogacionAnalysis:511 (!152) · _analisisCard:663 · _analisisHBar:671 · _mortgageDiffChart:691 · xPos:711 · yPos:712 · bindEconAnalisisEvents:761 · _reRenderKeepScroll:768

### js/economics-comp.js  _(251 líneas)_
**Estado global:** ECON_COMP_SK:5 · ECON_SCENARIOS:6 · ECON_COMP_ACCUM:10 · ECON_COMP_DIFF:11 · ECON_COMP_COLORS:13 · SC_LABELS:14 · ECON_COMP_CALC:15 · ECON_SC_TYPES:80

**Funciones:** _salaryMonths:18 · loadEconComp:24 · saveEconComp:30 · econLineChart:36 · xPos:51 · yPos:52 · econScType:86 · renderEconComp:90 (!97) · bindEconCompEvents:187

### js/economics-estudio.js  _(468 líneas)_
**Estado global:** ESTUDIO_HIP_ALTS:33 · ESTUDIO_HIP_CALC:34 · ESTUDIO_GAS_SCENARIOS:228 · ESTUDIO_GAS_CALC:229 · ESTUDIO_GAS_IVA:230 · ESTUDIO_ELECT_SCENARIOS:245 · ESTUDIO_ELECT_CALC:246 · ESTUDIO_ELECT_IVA:247 · ESTUDIO_ELECT_TAX:248

**Funciones:** renderEconEstudio:6 · _defaultVinc:29 · _defaultHipAlt:30 · _renderEstudioHipotecaComp:36 (!95) · bindEconEstudioEvents:131 · _estudioReRender:144 · _bindEstudioHipoteca:149 · _readEstHipAltAt:199 · _readEstHipVincAt:210 · _calcGasCost:232 · _currentGasTariff:233 · _renderEstudioGasComp:242 · _calcElectCost:250 · _currentElectTariff:251 · _renderEstudioElectComp:256 · _renderMultiScenarioResult:259 · _bindEstudioGas:327 · _bindEstudioElect:329 · _bindScenarios:331 · _readScenarios:350 · _bindCompFields:359 · _saveCompFields:394 · renderEstudioContent:410 · openEstudio:424 · closeEstudio:434 · reRenderEstudio:439 · bindEstudioEvents:447

### js/economics-fiscal-bind.js  _(580 líneas)_
**Funciones:** openFiscal:9 · closeFiscal:27 · reRenderFiscal:33 · bindFiscalEvents:44 · _switchTab:48 · _bindYearSelector:82 · _bindTabPersonal:120 · updateField:168 · _bindTabIrpf:183 · _bindTabGastosDesg:228 (!91) · _rebindComprasDel:277 · _bindTabIrpfDeduc:319 · _bindTabDesgrav:332 (!96) · _bindList:334 · _bindTabDespachoOnly:428 (!87) · _syncLiveD:443 · _updateFmt:481 · _saveFiscalAll:515 · _rv:544

### js/economics-fiscal-datos.js  _(346 líneas)_
**Estado global:** FISCAL_SK:10 · DEFAULT_BRACKETS:16 · FISCAL:23 · FISCAL_TAB:26 · FISCAL_IRPF_SUB:27 · FISCAL_YEAR:28 · HOUSEHOLD_TAB_KEY:30 · FISCAL_ENTRY:31 · FISCAL_HIP_SUB:33 · FISCAL_HIP_EDITING:35 · FISCAL_HIP_EDIT_SNAPSHOT:36 · FISCAL_HIP_DETAIL_TARGET:37 · PERSONAL_SK:43 · PERSONAL_DATA:44 · PERSONAL_SAVED:45 · DEFAULT_PERSONAL_GASTOS_REC:48 · DEFAULT_PERSONAL_INVERSIONES:54 · INGRESOS_SK:101 · INGRESOS_ITEMS:102 · GASTOS_SK:119 · GASTOS_DIFICIL_PCT:120 · DEFAULT_GASTOS:121 · GASTOS_ITEMS:139 · COMPRAS_SK:201 · COMPRAS_IVA_ENABLED:202 · DEFAULT_COMPRAS:203 · COMPRAS_ITEMS:209 · DESGRAV_SK:256 · DESGRAV_DEFAULT:258 · DESGRAV_ITEMS:278 · OBSOLETE_IDS:281

**Funciones:** householdTab:32 · setHouseholdTab:34 · _yearKey:40 · personalHasChanges:46 · _ensureDefaults:61 · loadPersonalYear:77 · savePersonalYear:94 · loadIngresos:103 · saveIngresos:106 · findIngreso:109 · ingresoAnual:113 · loadFiscal:141 · saveFiscal:149 · getIrpfPct:152 · getBrackets:153 · _loadGastosFromRaw:155 · loadGastosYear:173 · loadGastos:186 · saveGastosYear:187 · findGasto:190 · gastoAnual:194 · loadCompras:210 · saveCompras:227 · comprasTotal:231 · comprasIvaTotal:241 · loadDesgrav:280 · saveDesgrav:311 · desgravAnual:314 · computeTotalDesgrav:335

### js/economics-fiscal-elect.js  _(217 líneas)_
**Estado global:** FISCAL_ELECT_EDITING:5 · GASTOS_GROUPS:111

**Funciones:** _renderElectDetalle:6 · _renderSegurosNormales:60 · _despField:76 · _despFieldMoney:85 · _renderIngresosDesgList:98 · _renderGastoItem:117 · renderGastosList:132 · _bindElectDetalle:154 · _bindSegurosNormales:201

### js/economics-fiscal-gas.js  _(106 líneas)_
**Estado global:** FISCAL_GAS_EDITING:5

**Funciones:** _ensureGasScenarios:6 · _renderGasDetalle:14 · _bindGasDetalle:69

### js/economics-fiscal-hip.js  _(858 líneas)_
**Estado global:** DESPACHO_SK:5 · DESPACHO:6 · GROUP_CASA:110 · GROUP_UTIL:111

**Funciones:** _defaultCompra:8 · _defaultSubrogacion:9 · loadDespacho:10 · saveDespacho:62 · _despachoGetPct:65 · computeDespachoDeduccion:70 · computeDeclResult:124 · computeIrpfBrackets:177 · _hipEffRate:194 · _buildMortgageSwitches:200 · _computeAnnualInterest:221 · _computeBalanceAtDate:255 · renderFiscalTabDespachoOnly:288 · _getActiveMortgage:352 · _fmtDuration:359 · _hipROvinc:364 · _calcInsOvercost:374 · _renderInlineOvercost:385 · _renderHipResumen:404 · _renderHipDetalle:407 · _renderHipSectionContent:433 · _renderCompraSection:445 · _hipRateDetail:474 · fmt:477 · _renderPrestamoSection:484 · _renderSubSection:529 · renderFiscalTabDespacho:595 · _bindTabDespacho:614 · _bindHipResumen:641 · _bindHipAnalysis:657 · _bindHipDetalle:667 · _rerenderSection:738 · _readSectionInputs:747 · _rv:748 · _rv_s:749 · _bindEditingSection:807

### js/economics-fiscal.js  _(434 líneas)_
**Estado global:** GROUP_CASA_DESP:297 · GROUP_UTIL_DESP:298

**Funciones:** renderFiscalContent:8 · _renderYearSelector:38 · _renderCopyYearBtn:47 · _personalListHtml:70 · _personalTripFilter:73 · _personalTotal:82 · _personalTotalWeekly:86 · renderFiscalTabPersonal:90 · renderFiscalTabIrpf:130 · renderFiscalTabGastosDesg:177 · renderComprasList:208 · renderFiscalTabIrpfDeduc:257 · renderFiscalTabDesgrav:271 · renderDesgravDespachoInfo:293 · _dedCard:334 · renderDesgravList:369

### js/economics-gastos.js  _(699 líneas)_
**Estado global:** GASTOS_TOGGLES_SK:5 · GASTOS_TOGGLES:6 · GROUP_SEMIOBL:95 · GROUP_CASA:96 · GROUP_OTROS_IMP:97 · GROUP_S:470 · GROUP_C:471 · GROUP_S2:569 · GROUP_C2:570

**Funciones:** loadGastosToggles:8 · saveGastosToggles:14 · isTglOn:17 · computeDisponible:22 · renderEconGastos:45 (!153) · _gastosGroup:99 · renderResultadoDeclaracion:198 (!113) · _renderDesgloseAhorroPartida:311 · renderIrpfBreakdown:382 · _renderIrpfTramos:429 · renderIncomeDistrib:455 · pctOf:458 · distRow:459 · grpLbl:495 · _sectorPath:527 · _donutSummaryHtml:535 · renderIncomeDonut:564 · _bindDonutClick:635 · gastosCascRow:656 · gastosResultRow:673 · bindEconGastosEvents:680

### js/economics-helpers.js  _(68 líneas)_
**Funciones:** _fmtMiles:8 · _hipMoney:14 · _hipNum:19 · _hipDate:24 · _hipText:28 · _hipVinc:32 · _hipVincSum:46 · _hipRO:62 · _hipROmoney:65

### js/economics-sim.js  _(180 líneas)_
**Estado global:** SIM_TARGET:5 · SIM_PERIOD:6 · SIM_NET_MODE:7

**Funciones:** _simComputeAll:10 · _inverseSalary:48 · renderEconSim:62 (!81) · bindEconSimEvents:143

### js/economics.js  _(689 líneas)_
**Estado global:** ECON_YEAR:5 · ECON_VIEW:6 · ECON_RESUMEN_MODE:7 · ECON_RATE_MODE:8 · ECON_MULTI_RATE:9 · ECON_TARIFF_OPEN:10 · ECON_RATE_PERIODS:11 · ECON_ESTUDIO_SUB:15 · ESTUDIO_YEAR:16

**Funciones:** computeSalaryNet:24 · fcNumber:44 · fc:49 · fcPlain:50 · _rateForDate:56 · _buildDatePeriods:71 · computeEconEx:85 · econBarChart:144 · _fmtDateEs:172 · _prevDate:177 · _ensureDatePeriods:184 · _renderRateInputs:201 · _econCard:218 · _econCards7:224 · f:226 · _getMultiRateOpts:241 · renderEconResumen:245 (!194) · renderEconContent:439 · openEcon:464 · closeEcon:481 · reRenderEcon:486 · bindEconEvents:498 · bindEconResumenEvents:536 (!153)

### js/electricity-comparator-inputs.js  _(114 líneas)_
**Estado global:** ELECTRIC_COMPARISON_COLORS:2 · ELECTRIC_COMPARISON_COLLAPSED:3

**Funciones:** electricComparisonTaxes:4 · electricComparisonApplied:8 · electricInputValue:12 · electricFixedDay:18 · electricInputField:19 · electricUsageYear:23 · electricInitialScenarios:28 · electricWeightWarning:33 · electricFoldCard:40 · electricUsageYears:46 · bindElectricComparisonCard:51 · validate:53 · save:58 · bindElectricityComparison:90 · refresh:94

### js/electricity-comparator.js  _(85 líneas)_
**Funciones:** energyHistoricalTariffs:2 · electricComparisonTariff:9 · electricHistoricalCopy:16 · electricModesHtml:24 · electricTariffFieldsHtml:28 · electricComparisonCard:46 · electricConsumptionScenariosHtml:55 · electricUsageYearsHtml:63 · renderElectricityComparison:69 · _renderElectricityComparison:72

### js/energy-analysis-bind.js  _(62 líneas)_
**Funciones:** bindEnergyAnalysis:2 · refresh:5 · year:9 · tab:12 · energyBindSwipe:33 · cancel:58

### js/energy-analysis-view.js  _(116 líneas)_
**Estado global:** ENERGY_ANALYSIS_TAB:2 · ENERGY_ANALYSIS_YEAR:3 · ENERGY_SUMMARY_TOTAL:4 · ENERGY_ANALYSIS_KIND:5 · ENERGY_RETURN:6 · ENERGY_ANALYSIS_TABS:7

**Funciones:** energyAnalysisHtml:8 · _energyAnalysisHtml:11 · energyKindSwitchHtml:28 · opt:29 · energyConsumptionHtml:32 · energyCostsHtml:40 · energyTariffsHtml:66 · energyScenarioOptions:91 · energyComparisonHtml:95 · energyArchiveHtml:103 · closeEnergyAnalysis:108 · openEnergyAnalysis:109 · energyRefreshAnalysis:115

### js/energy-analysis.js  _(90 líneas)_
**Estado global:** ENERGY_TAX_KEY:3

**Funciones:** energyUnitPrice:5 · energyWeightedPrice:6 · energyValidateTariff:10 · energyTariffDefaults:21 · energyTariffBase:24 · energyTariffNet:35 · energyTariffGross:36 · energyTaxes:40 · energyValidateTaxes:41 · energyMergeTaxes:45 · energySaveTaxes:46 · energyVatAt:47 · energyUtc:48 · energyDate:49 · energyBillEnd:52 · energyConsumptionMonths:57 · _energyConsumptionMonths:60 · energySimulateMonth:79

### js/energy-bills-view.js  _(13 líneas)_
**Estado global:** ENERGY_BILLS_YEAR:1 · ENERGY_BILLS_COST:2

**Funciones:** energyNumber:3 · energyBillsChart:4 · openEnergyBills:12

### js/energy-bills.js  _(45 líneas)_
**Estado global:** ENERGY_BILLS_KEY:2

**Funciones:** energyBills:3 · validateEnergyBills:4 · energyBillSignature:24 · energyMergeBills:25 · energySaveBills:30 · energyMonthlyBills:31 · energyImportHistory:35 · energyRestoreHistory:44

### js/energy-costs.js  _(60 líneas)_
**Funciones:** energyContractOn:3 · energyContractTariff:8 · energySupplierColor:16 · energyCostMonths:21 · energyCostChart:51

### js/energy-data.js  _(22 líneas)_
**Estado global:** ENERGY_RENDER_CONTEXT:3

**Funciones:** withEnergyData:4 · energyReadData:9 · energyMemo:15

### js/energy-history.js  _(52 líneas)_
**Estado global:** ENERGY_HISTORY_KEY:2

**Funciones:** energyContracts:3 · validateEnergyContracts:9 · energyContractSignature:32 · energyMergeContracts:33 · energySaveContracts:42 · energyHistoryButton:43 · energyContractStatus:45 · openEnergyHistory:50 · bindEnergyHistory:51

### js/energy-import-preview.js  _(25 líneas)_
**Funciones:** energyImportChanges:2 · stable:3 · energyImportPreview:8

### js/energy-reconciliation.js  _(49 líneas)_
**Funciones:** energyBillServices:3 · energyBillSupply:4 · energyBilledDays:5 · energyReconcile:14 · energyValidateCurrent:25 · energyCurrentConfig:31 · energyApplyCurrent:35 · energyCurrentPreview:48

### js/energy-reference.js  _(67 líneas)_
**Funciones:** energyUsageProfile:3 · collect:6 · energyDisplayWeights:22 · energyPriceTotal:31 · energyPricePair:35 · value:36 · energyTaxPrice:39 · energyTariffReference:40 · energyTariffReferenceHtml:53 · metric:55 · number:56 · energyComparisonDefaults:63

### js/energy-study.js  _(99 líneas)_
**Estado global:** ENERGY_COST_VAT:2 · ENERGY_COMPARE_TARIFF:3

**Funciones:** energyDocumentedYears:4 · energyContractInYear:12 · energyYearIndicators:16 · tax:21 · energyMetric:24 · energyInfoHtml:25 · energySectionTitle:26 · energyPeriodsHtml:27 · energySuppliersHtml:40 · energyContractPeriods:50 · energyCommercialPeriods:52 · signature:54 · energyPriceExtremes:60 · energySummaryHtml:66 · energyVatStrip:79 · energyCompareChart:91 · energyCompareTable:95

### js/energy-tariff-editor.js  _(55 líneas)_
**Funciones:** energyNumericField:2 · energyTariffEditorHtml:3 · openEnergyTariff:21 · close:24 · read:25 · update:26 · energyEditLegacyTariff:38 · energySendToScenarios:48

### js/events-alarm-policy.js  _(38 líneas)_
**Funciones:** evAlarmTargets:3 · evAlarmMoment:11 · evAlarmOptions:14 · evDetailAlarmDate:22 · evAlarmNotice:30 · evAlarmCreationAllowed:33

### js/events-appearance.js  _(48 líneas)_
**Estado global:** EV_APPEARANCE_KEY:3 · EV_APPEARANCE_FIELDS:4 · EV_APPEARANCE:23

**Funciones:** evAppearanceDefaults:10 · validateEventAppearance:13 · loadEventAppearance:19 · applyEventAppearance:24 · setEventAppearance:28 · evSymbolStroke:37

### js/events-bind.js  _(790 líneas)_
**Estado global:** EV_RENDER_DAY:7 · EV_MONTH_TITLE_OBSERVER:449 · EV_PINCH_OUT:669 · EV_PINCH_MIN:670

**Funciones:** refreshCalendarDate:8 · initCalendarDateRefresh:14 · resume:16 · _switchEvView:28 · openEvents:46 · closeEvents:56 · openEventsAt:63 · refreshEvents:70 · bindEvYearHeader:91 · setYear:96 · bindEvEvents:108 · _bindEvNav:118 (!202) · _scrollWeekToMonth:127 · _scrollWeekToToday:174 · doScroll:184 · _bindEvCal:320 (!93) · evLayoutWeekTitles:413 · evLayoutMonthDayTitles:437 · _bindEvMonthDayTitles:450 · layout:454 · _bindEvWeekTitleBackground:462 · update:468 · schedule:469 · evFilterCategories:474 · evFilterCategoryFor:483 · evListFilterLabel:484 · evListFilterMatches:492 · evToggleListFilter:498 · openEvTypeFilter:510 · isSelected:512 · option:513 · close:522 · paint:525 · _bindEvListas:529 (!122) · apply:639 · _bindEvGestos:651 · _evPinchReduced:671 · _evPinchLook:673 · _evPinchTargets:677 · _evPinchSet:680 · _evPinchClear:681 · _evPinchAnimate:682 · _evPinchAnnualFrame:691 · _evPinchDrop:718 · _evPinchProgress:720 · _evPinchAnnualLook:721 · _evPinchFrameSet:722 · _bindEvPinch:723 · dist:726 · release:727 · go:732 · _evSwipeUpcoming:770 · _evSwipeBodas:777 · _evSwipeRutinas:784

### js/events-cal-continuous.js  _(256 líneas)_
**Estado global:** EV_CONT_HOLD:14 · EV_CONT_SLOP:15 · EV_CONT_SNAP_MS:16 · EV_CONT_EDGE_FADE:17 · EV_CONT_SIDE:21

**Funciones:** _evContReduced:23 · _evContShift:24 · _evContDate:25 · _evContWeeksHtml:28 · _evContBuild:37 · _evContEdges:70 · r:73 · _evContTagCell:96 · _evContPutTag:100 · _evContShiftTags:105 · _evContTarget:114 · _evContPlace:121 · _evContPaint:126 · _evContVisibleMonths:134 · _evContTitle:143 · _evContRestore:158 · _evContRelease:166 · done:171 · _bindEvContinuous:187 · stopSide:191 · watchSide:192 · wrapFor:201 · cancelHold:209 · abort:210 · end:242

### js/events-cal.js  _(431 líneas)_
**Estado global:** DN7:38

**Funciones:** _renderEvCalMonth:17 (!193) · _renderEvMonthCard:210 (!165) · _renderEvAnnual:375 · _renderEvQuad:384 · _evMonthRemainingOutline:406 · _evMonthRailOutline:422 · renderEvCalMonth:428 · renderEvAnnual:429 · renderEvQuad:430

### js/events-calendar-export.js  _(230 líneas)_
**Estado global:** EV_CAL_EXPORT:3 · EV_ICS_KEY:4 · EV_ICS_UPPER_KEY:5 · EV_ICS_NOTES_KEY:6 · EV_ICS_AUTHOR_KEY:7

**Funciones:** evIcsAuthor:8 · evIcsDescription:9 · evIcsText:14 · evIcsFold:17 · evIcsNextDay:26 · evIcsCandidates:27 · evIcsFile:47 · evIcsRecords:74 · evIcsMergeRecords:77 · evIcsRoutineRows:83 · evIcsRoutineCurrent:93 · evIcsRememberedRows:97 · evIcsPrepare:114 · evIcsExportRows:131 · evIcsExportStatus:134 · evIcsFilterRows:140 · renderEvCalendarExport:145 · openEvCalendarExport:160 · close:163 · find:166 · count:167 · filters:176 · list:182 · dates:198

### js/events-carousel.js  _(60 líneas)_
**Funciones:** bindEvCarouselDrag:2 · preview:6 · position:15 · clear:20 · finish:24

### js/events-detail.js  _(674 líneas)_
**Estado global:** EV_ALARM_RETURN:518

**Funciones:** openEvDeleteSheet:7 · closeEvDeleteSheet:37 · evDetailAlarmAction:41 · renderEvDetailAlarm:44 · evDetailDateText:50 · evDetailDayText:51 · renderEvTripRows:54 · renderEvTripCard:71 · renderEvDetail:84 (!155) · fd2:88 · _dayTitle:110 · _row:146 · _fila:188 · evDayCarItems:239 · evCarGo:252 · _evCarShow:260 · openEvDayCarousel:268 · closeEvDayCarousel:276 · openEvDetail:283 (!157) · back:302 · repaintRoutine:319 · repintar:336 · closeEvDetail:440 · evAlarmWeekday:444 · evAlarmWeekdayPlural:445 · renderEvAlarmPanel:446 · fd2:448 · fdLong:454 · backFromEvAlarm:520 · evAlarmSymbolHtml:521 · openEvAlarm:525 · closeEvAlarm:537 · openBdayAlarmFromEvents:546 · bindEvAlarmEvents:551 (!123) · _syncPre:576 · fmtD:602

### js/events-form-controls.js  _(175 líneas)_
**Funciones:** _evFormEl:2 · _evFormAll:3 · _evFormKind:4 · _evFormColor:5 · _evFormSuggestTitle:9 · _evFormTypeUI:14 · apply:20 · _evFormExtrasAnimate:31 · done:35 · _evFormClearType:48 · _bindEvFormTypes:53 · _bindEvFormCategories:75 · _evFormShapePreviews:94 · _bindEvFormAppearance:97 · _evFormTravelUI:114 · _bindEvFormDetails:120 · _evFormStaysOnCategory:138 · _evFormPickerGroup:142 · _evFormCategoryLabel:145 · _evFormPaintSummary:149 · _evFormStep:158 · _evFormAfterType:164 · _bindEvFormSteps:168

### js/events-form-save.js  _(130 líneas)_
**Funciones:** _evFormRead:2 · _evFormReadDetails:40 · _evFormSaveBodas:64 · _evFormCommit:92 · _evFormDelete:108 · _bindEvFormActions:119

### js/events-form-schedule.js  _(93 líneas)_
**Funciones:** evFormLegacyDays:2 · evFormDateLabel:5 · evFormScheduleControl:6 · renderEvFormLead:9 · renderEvKindSymbols:23 · _evFormUpdateHeading:33 · _evFormScheduleState:37 · syncEvFormTravelTimes:60 · bindEvFormSchedule:67 · bindEvFormTravelTimes:75 · fromTravel:79 · bindEvFormMultiday:84

### js/events-form.js  _(228 líneas)_
**Funciones:** evPuntualDays:6 · _renderEvTypeSwatches:15 · _renderEvTypeButton:29 · evAdmiteRepeticion:48 · renderEvForm:49 (!129) · openEvForm:178 · closeEvForm:205 · evSuggestedTitle:213 · bindEvFormEvents:217

### js/events-management.js  _(39 líneas)_
**Funciones:** evPaymentCoinsSvg:1 · evTaxBuildingSvg:2 · evUtilityHomeSvg:3 · evManagementShapeInner:5 · evManagementCheckable:24 · evManagementDate:25 · evManagementDone:26 · evManagementCheckHtml:27 · bindEvManagementCheck:32

### js/events-order.js  _(87 líneas)_
**Estado global:** EV_PLAN_ORDER_KEY:2 · EV_PLAN_ORDER_DRAFT:3 · EV_PLAN_ORDER_CACHE:4 · EV_PLAN_ORDER_STOP:5

**Funciones:** renderEvPlanOrderButton:6 · evPlanOrderDefaults:7 · validateEvPlanOrder:11 · evPlanOrderData:22 · evPlanReferenceTime:30 · evCompareOrder:34 · evPlanOrderPosition:44 · minutes:45 · closeEvPlanOrder:55 · evPlanOrderReorder:56 · openEvPlanOrder:66 · renderEvPlanOrder:67

### js/events-picker-color.js  _(501 líneas)_
**Estado global:** EV_COLOR_GRID:6 · EV_COLOR_TYPES:25 · EV_MANAGEMENT_SUBTYPES:42 · EV_PLAN_SUBTYPES:43 · EV_PLAN_ALIASES:47 · EV_PLAN_FAMILIES:56 · EV_KINDS:71 · EV_TYPE_COLORS:76 · EV_FREE_COLOR:137 · EV_FREE_SHAPE:138 · EV_OTHER_FIXED_COLORS:140 · EV_FREE_DATES:144 · EV_BAR_SIZES:147 · EV_FREE_BARSIZE:148 · EV_DOT_SOLID:152 · EV_SHAPE_BW:181

**Funciones:** evPlanType:48 · evIsManagement:49 · evIsPlan:50 · evIsRomantic:51 · evPlanFamily:61 · evPlanOption:63 · evPlanOptionShape:68 · evPlanOptionTitle:69 · evFixedSymbol:70 · evOtherShapeColor:141 · evBarSize:153 · evBarSizeCls:161 · evTypeKey:162 · evTypeColor:163 · getEvKind:166 · evPlanShapeInner:182 · evHeartShapeInner:241 · evCakeShapeInner:244 · evIsBirthdayPlan:251 · evIsDoubtPlan:253 · evBadge:256 · evBadgeParts:257 · evBadgeForType:259 · evBadgeTitle:260 · evPlanBadge:261 · evDoubtInner:262 · evDoubtBadgeSvg:268 · evPlanFlagSvg:269 · evBirthdayFlagInner:270 · evBirthdayBadgeSvg:271 · evRomanticFlagInner:274 · evRomanticBadgeSvg:275 · evShapeSvg:278 (!86) · evMorePlusSvg:364 · evTravelColor:373 · getEvType:379 · isEvBarAlways:391 · isEvMultiDayPlan:393 · getEvDisplayColor:395 · renderColorRow:420 · _renderColorPicker:426 · _bindColorPicker:449 · updatePreview:459

### js/events-picker-date.js  _(103 líneas)_
**Estado global:** MNS:12

**Funciones:** openOtrosDatePicker:7 (!96) · _evDk:13 · _count:14 · _render:15 · _attach:56 · _rerender:87 · _close:93

### js/events-plan-picker.js  _(316 líneas)_
**Estado global:** EV_PLAN_PICK:2 · EV_QUICK_PLANS:3 · EV_PLAN_PICKER_LAYOUT:9 · EV_PLAN_PICKER_MODE:23 · EV_PLAN_FLAT_TYPES:24 · EV_PLAN_FAVORITE_DEFAULTS:30 · EV_PLAN_FAV_OPEN:31 · EV_PICKER_GROUPS:33

**Funciones:** renderEvPlanModeSwitch:25 · evPlanLayoutTypes:32 · evPickerHas:37 · evPickerMoreIcon:38 · evQuickSelection:39 · renderEvQuickPlans:42 · evFormBadge:50 · renderEvPlanFlags:51 · flag:54 · paintEvRomanticSymbols:63 · bindEvPlanFlags:71 · sync:73 · bindEvRomanticField:81 · updateEvQuickPlan:86 · evFormRenderTypes:91 · evPlanFavorites:99 · evPlanGroupOf:105 · evPlanPickButton:106 · evPlanFamilyButtons:111 · evPlanCell:118 · renderEvPlanGroupTile:119 · renderEvPlanGroupPanel:124 · renderEvPlanOptions:130 · renderEvPlanFavorites:142 · grid:144 · renderEvPlanFlatOptions:151 · evPlanGroupSync:163 · evPlanKeepInPlace:174 · bindEvPlanGroups:182 · closeEvPlanPicker:193 · evPlanPickerKey:199 · openEvPlanPicker:202 · isOn:218 · paint:222 · bindOptions:223 · renderEvPlanOptionFields:264 · bindEvPlanOptionFields:270 · renderEvPlanOptionPick:283 · evPlanOptionPickSync:289 · bindEvPlanOptionPick:296 · evPlanOptionChipSync:307

### js/events-render.js  _(655 líneas)_
**Estado global:** EV_LIST_TYPES:224

**Funciones:** renderEvListItem:11 · fd2:15 · evUpcomingCompare:45 · renderEvUpcoming:48 (!177) · fd2:55 · renderEvItem:56 · renderEvPanel:107 · occurrenceKey:134 · evListInYear:225 · renderEvByTypes:240 · coincide:260 · renderEvMonthsView:305 · _evWeekLanes:316 · assign:319 · evWeekTravelRow:334 · renderEvWeek:354 (!133) · hexA:358 · renderEvYearHeader:487 · renderEvContent:497 (!158)

### js/events-routines.js  _(63 líneas)_
**Funciones:** evActiveRoutines:2 · evRoutineChoice:6 · renderEvRoutineChoices:9 · bindEvRoutineChoices:13 · choose:14 · close:21 · rutPlanFixedSession:27 · openEvRoutineSession:46 · week:49

### js/events-statistics.js  _(57 líneas)_
**Estado global:** EV_STATS_YEAR:2 · EV_STATS_LAST_YEAR:3 · EV_STATS_PERIOD:4

**Funciones:** evStatsGroup:5 · computeEventStatistics:9 · count:31 · renderEventStatistics:35 · bindEventStatistics:51

### js/events-tax-model.js  _(28 líneas)_
**Estado global:** EV_TAX_MODELS:2

**Funciones:** evTaxTitle:3 · renderEvTaxFields:4 · evFormTaxCode:8 · bindEvTaxFields:9 · change:11 · close:18

### js/events.js  _(1035 líneas)_
**Estado global:** EV_STORAGE_KEY:5 · EV_YEAR:6 · EV_MONTH:7 · EV_LIST_YEAR:8 · EV_LIST_LAST_YEAR:9 · EV_VIEW_STATE:13 · EV_SCROLL_RESET:18 · EV_VIEW:19 · EV_EDIT:20 · EV_EDIT_DS:21 · EV_FORM_CONTAINER:22 · EV_EDIT_MODE:23 · EV_BRIGHT_PAST:24 · EV_ANNUAL_VIEW:25 · EV_ANNUAL_FILTER_HIDDEN:26 · EV_FILTER_GROUPS:35 · EV_FILTER_SHORT:41 · EV_FILTER_COLOR:43 · EV_FILTER_SEP_AFTER:46 · EV_FILTER_CYCLE:47 · EV_PREV_VIEW:65 · EV_QUAD_YEAR:66 · EV_QUAD_MONTH:67 · EV_TO_SUBTAB:68 · EV_TYPES_FILTER:69 · EV_TYPES_PAST:70 · EV_LIST_SORT:71 · EV_LIST_SEARCH:72 · EV_COLORS:73 · EVENTS:74 · EV_ALARM_SK:103 · EV_ALARMS_SET:104 · EV_NO_RUT:213 · EV_MAX_BAR_DIA:269 · EV_MARK_ORDER:377 · EV_MAX_PUNT_DIA:419 · EV_MAX_RUT_DIA:420 · EV_CAL_CORNER_STACK:423 · EV_MAX_VIP_DIA:425 · EV_CAL_VIP_MAX:426 · EV_UP_SHOW_RUT:428 · EV_UP_SHOW_BODA:429 · EV_BAR_Z:481 · EV_COMPARTE_DIA:485 · EV_UNDER_SHIFT:597 · EV_BAR_RANK:665 · EV_HALO_SEQ:666 · EV_HALO_PAD:667 · EV_MNS:858 · EV_CAR:901 · EV_TRANSPORTES:921 · EV_DATE_INDEX:1021

**Funciones:** evCycleFilters:48 · evFilterGroup:54 · saveEvents:98 · loadEvAlarms:105 · saveEvAlarms:106 · _findBdayByEvId:107 · evAlarmRepeatKey:122 · isEvAlarmSet:128 · evAlarmNote:136 · setEvAlarmState:140 · evDk:149 · _evClampDate:158 · eventOccursOn:162 · getEventsOn:206 · evSignature:221 · evMergeIncoming:231 · evMergeMsg:256 · _fmtDayEs:268 · evBarLimitExceeded:270 · evDayLimitExceeded:280 · rutDayCount:316 · hasUpcomingEvent:323 · updateEventsBtn:332 · evDefaultShape:346 · evMarkerHtml:355 · evMorePlusHtml:371 · evMarkPriority:378 · evBodaMinutes:386 · evSortMarks:397 · ev0:398 · evAnnualXsHtml:430 · vipStarSvgHtml:440 · vipIconHtml:449 · evIsoDate:455 · _isVipBdayTooFar:456 · evUpcomingMarkHtml:463 · _evRowOcc:482 · evComparteDia:486 · _evSoloSeRozan:491 · _evTrozosSeRozan:502 · _evAssignRow:510 · evBarTravelTimes:524 · _evMarcarMitades:529 · _evMitadesStyle:549 · evBarZ:556 · evItemZ:559 · _evBarSegments:563 · _evBarBand:589 · _evItemExtent:598 · _evBarSegmentStyle:602 · _evBarExtent:607 · _evRoundedOutline:618 · near:627 · _evBarMutedColor:647 · _evBarPast:652 · _evBarEvDays:674 · _evBarHaloSame:675 · _evBarHaloRects:680 · _evBarHaloHtml:708 · _evBarNextToSame:720 · _evBarOverThicker:721 · _evSteppedBar:729 · wholeX:744 · position:770 · _evMonthBarTitle:801 · width:811 · _evMonthBarTitleRepeats:831 · _evAnnualCtx:861 · visible:862 · _evLoadPuentes:880 · _evScheduleRemove:908 · _evCancelRemove:909 · evTransportIconHtml:928 · evStartTime:932 · evCompareTime:938 · evEndTime:939 · evTimeLabel:946 · evTramos:953 · evTramoTexto:964 · evTramoPendienteIconHtml:972 · evTramosFilasHtml:977 · evHorarioSinTramos:986 · dicha:989 · evMinutosDe:995 · _positionEvBright:1005 · withEventDateIndex:1022

### js/export-files.js  _(91 líneas)_
**Estado global:** EXPORT_DIRECTORY:3 · EXPORT_DIRECTORY_LABEL:4 · EXPORT_DIRECTORY_READY:5 · EXPORT_NAME_LAST:6

**Funciones:** exportFileName:7 · exportDirectoryStore:15 · initExportDirectory:32 · openExportDirectory:52 · close:54 · status:60 · load:61 · renderExportActionIcon:75 · openExportChoice:79 · close:80 · location:85

### js/gas-comparator.js  _(121 líneas)_
**Estado global:** GAS_COMPARISON_COLLAPSED:4 · ESTUDIO_GAS_TAX:5

**Funciones:** gasComparisonTaxes:7 · gasComparisonApplied:12 · gasComparisonTariff:16 · gasHistoricalCopy:20 · gasTariffFieldsHtml:26 · gasComparisonCard:37 · gasConsumptionScenariosHtml:46 · renderGasComparison:53 · _renderGasComparison:54 · bindGasComparisonCard:67 · validate:69 · save:73 · bindGasComparison:98 · refresh:102

### js/history-back.js  _(63 líneas)_
**Estado global:** BACK_GUARD_STATE:8 · BACK_BACKDROPS:10

**Funciones:** backVisible:11 · backTopDialog:12 · backTopBackdrop:14 · backTopFullOverlay:22 · backCloseTop:28 · backOnPop:51 · initHistoryBack:57

### js/home-hours.js  _(57 líneas)_
**Estado global:** HOME_FORMULA_OPEN:3

**Funciones:** homeHourClass:4 · homeMonthHours:5 · renderHomeMonthHours:20 · hours:21 · row:22 · homeHoursTerms:32 · renderHomeMonthSummary:36 · hours:37 · lineTerms:40

### js/home-popup.js  _(293 líneas)_
**Estado global:** HOME_BIRTHDAYS_OPEN:2 · HOME_REMINDER_EDITING:3 · HOME_WARN_ICONS:6 · HOME_POPUP_AUTO_KEY:209 · HOME_POPUP_AUTO_GAP:210 · HOME_POPUP_KEYS:211

**Funciones:** homeReminderColor:4 · homeWarnIconHtml:12 · homeWarnHtml:13 · homeWarnGroupHtml:18 · homeAlarmBtnHtml:22 · homeReminderEventText:25 · homeReminderNoteHtml:31 · homeReminderEvents:38 · homeReminderTasksHtml:64 · homeReminderCardHtml:71 · homeReminderGroup:81 · homeReminderPendingHtml:84 · homeReminderLargeHtml:89 · homeReminderBirthdaysHtml:104 · homeMonitoringItems:116 · homeReminderMonitoringHtml:125 · homeReminderItemsHtml:129 · closeHomePopup:143 · homeReminderEdit:150 · homeReminderAlarm:162 · homeReminderRefresh:167 · homeReminderSelectEdit:175 · bindHomeReminderEditing:183 · choose:190 · homePopupAutoLast:212 · homePopupAutoAllowed:213 · homePopupAutoMark:223 · openHomePopup:224

### js/home-status.js  _(32 líneas)_
**Estado global:** HOME_PULSES:5

**Funciones:** homeStatusIcon:10 · homePanelHead:27 · homeActionLabel:30 · homePanelAction:31

### js/home-week-actions.js  _(69 líneas)_
**Estado global:** HOME_WEEK_ACTIONS:2 · HOME_EDIT_CONFIRM_KEY:3

**Funciones:** homeWeekEditState:4 · homeConfirmWeekEdit:9 · homeWeekActionsButton:19 · renderHomeWeekActions:25 · homeDayChangeLabel:51 · homeConfirmDayChange:52 · setHomeDayHours:64

### js/home-week-doubt.js  _(71 líneas)_
**Estado global:** WEEK_DOUBT_KEY:5 · WEEK_DOUBT_DAYS:6

**Funciones:** weekDoubts:7 · weekDoubtAllowed:11 · weekDoubt:12 · weekDoubtClean:13 · saveWeekDoubt:18 · weekDoubtSummary:23 · weekDoubtConfirm:30 · weekDoubtBadgeHtml:36 · closeWeekDoubt:40 · openWeekDoubt:41 · initWeekDoubts:63

### js/home-weeks.js  _(58 líneas)_
**Funciones:** homePeriodMode:2 · homeDueSoon:6 · homeMailState:11 · homeWeekCovered:15 · homeStatusWeeks:16 · homeWeekUnlocked:17 · homeSubmissionWeeks:18 · homePreviousMailMonth:24 · homeSubmissionWarnings:34 · homeWeekSchedule:42

### js/hours-auth.js  _(49 líneas)_
**Estado global:** HOURS_AUTH_RUN:2 · HOURS_AUTH_PENDING:5 · HOURS_AUTH_MESSAGES:6

**Funciones:** hoursAuthApprovalText:4

### js/hours-cache.js  _(90 líneas)_
**Estado global:** HOURS_CACHE_KEY:3 · HOURS_ATTEMPTS:4 · HOURS_CACHE:41

**Funciones:** hoursScopeKeys:5 · hoursCacheRead:9 · hoursCacheRow:32 · hoursCacheSave:42 · hoursCachedWeek:57 · hoursSourceSignature:60 · hoursSettingsSignature:63 · hoursCacheRemember:68 · hoursAccessIssue:76 · hoursCheckMessage:77 · hoursRecordCheck:80 · hoursCacheInvalidate:84

### js/hours-jobs.js  _(68 líneas)_
**Estado global:** HOURS_JOBS_KEY:3 · HOURS_JOBS:7

**Funciones:** hoursJobsRead:4 · hoursJobsSave:8 · hoursAcceptSnapshot:9 · hoursAcceptJobResult:17 · hoursTrackJob:24

### js/hours-kairo.js  _(394 líneas)_
**Estado global:** HOURS_STATUS:3 · HOURS_REQUEST:4 · HOURS_HISTORY_BEFORE:6 · HOURS_BADGE_ICONS:56 · HOME_SYNC_BUSY:231 · HOME_SYNC_OK:310

**Funciones:** hoursHistorySent:7 · hoursKairoUrl:8 · hoursWeekDays:12 · hoursCivilTime:16 · hoursWeekState:21 · hoursRemoteConfigured:32 · hoursCovered:33 · hoursHasConfirmedMail:34 · hoursWeekEarly:37 · hoursWeekView:42 · hoursReviewLabel:43 · hoursWeekNote:44 · hoursWeekBadge:51 · hoursBadgeKind:64 · hoursBadgeHtml:65 · hoursWeekDate:69 · hoursJobRunning:74 · renderHoursAccess:77 · hoursMailSubject:81 · hoursCalendarDays:82 · hoursMailRequest:88 · validateHoursResult:98 · rememberHoursReview:111 · hoursKairoExchange:122 · leave:126 · closed:127 · verifySource:128 · stopWatch:144 · finish:146 · receive:147 · hoursReviewSurface:162 · close:174 · invalidateHoursReview:179 · hoursOutlookReadAt:223 · homeSyncReading:232 · paintHomeSyncDate:236 · paintHoursStatus:256 · initHoursKairo:335 · closeSync:339 · syncLine:344 · syncApproval:350 · syncReset:355 · resume:389

### js/household-summary.js  _(111 líneas)_
**Funciones:** householdMortgagePayment:2 · householdMortgagePeriod:5 · householdValue:18 · householdLoanPayments:19 · renderLoanPayments:29 · householdMortgageCard:38 · date:39 · householdUtilityPrices:54 · householdUtilityCard:86 · householdMortgageAnalysisButton:98 · renderHouseholdSummary:99

### js/household.js  _(39 líneas)_
**Estado global:** HOUSEHOLD_RETURN:3

**Funciones:** householdHost:4 · renderHouseholdContent:5 · openHousehold:8 · closeHousehold:21 · reRenderHousehold:28 · bindHousehold:33 · move:36

### js/import-export.js  _(540 líneas)_
**Funciones:** _lsJson:239 · askImportMode:246 · close:260 · _mergeMap:274 · _mergeList:285 · _sigEvent:295 · _sigCouple:297 · _sigAlarm:298 · _sigGasto:299 · _keyId:301 · _keyBday:302 · _keyGasto:303 · _exportPerYearKeys:309 (!86) · _applyFullImport:395 (!145)

### js/import-preview.js  _(19 líneas)_
**Funciones:** renderImportPreview:2 · add:4

### js/init.js  _(459 líneas)_
**Estado global:** DRUM_ITEM_H:134 · DN_ES:287

**Funciones:** _updateHeaderActive:32 · buildDrumPicker:135 · updateDrumSelected:167 · getDrumValue:172 · checkDrumMinuteWrap:178 · buildAlarmDayBtns:208 · showAlarmPastConfirm:234 · createHeaderAlarm:255 · proceed:275 · aplicarActualizacion:383 · reload:389 · _showUpdateBar:411 · _buscar:446

### js/invoices-calendar.js  _(35 líneas)_
**Funciones:** invoiceCalendarDelivery:2 · renderInvoiceCalendar:12 · paintInvoiceCalendar:32

### js/invoices-export.js  _(36 líneas)_
**Funciones:** invoiceXml:2 · invoiceZip:3 · header:5 · invoiceWorkbook:14 · textCell:15 · numCell:16 · sheet:26

### js/invoices-history.js  _(17 líneas)_
**Funciones:** validateInvoiceMailHistory:2 · homeInvoiceHistoricalFact:13

### js/invoices-home.js  _(141 líneas)_
**Estado global:** INVOICE_HOME_CACHE_KEY:3 · INVOICE_HOME_STATUS:4 · INVOICE_HOME_REQUESTS:5 · INVOICE_HOME_CACHE:22

**Funciones:** validateHomeInvoiceStatus:6 · homeInvoiceCacheRead:13 · homeInvoiceCacheSave:23 · homeInvoiceCheckedAt:24 · homeInvoiceScheduleDate:25 · homePreviousInvoicePeriod:26 · homeInvoiceModel:27 · homeInvoiceRequirement:55 · renderHomeInvoiceStatus:58 · paintHomeInvoiceStatus:85 · initHomeInvoiceStatus:121

### js/invoices-kairo.js  _(139 líneas)_
**Estado global:** INVOICE_KAIRO_BUSY:2

**Funciones:** invoiceKairoUrl:3 · invoiceKairoState:9 · invoiceKairoSection:12 · invoiceKairoNavigate:21 · invoiceKairoCheckResult:27 · invoiceKairoExchange:56 · finish:59 · receive:60 · bindInvoiceKairo:80

### js/invoices-projects.js  _(79 líneas)_
**Funciones:** invoiceProjectPeriods:2 · invoiceProjectFor:10 · invoiceProjectChange:15 · invoiceProjectApply:22 · invoiceProjectReply:30

### js/invoices-ui.js  _(127 líneas)_
**Funciones:** invoicePanel:2 · close:5 · invoiceField:10 · openInvoiceSettings:11 · invoiceSummary:34 · money:35 · number:36 · invoiceDaysSummary:44 · invoicePrivacyButton:60 · invoiceManualSection:64 · error:96 · bindPrivacy:98 · openHoursExport:103 · initInvoices:108 · bindInvoiceConfigImport:116 · readFields:117

### js/invoices.js  _(124 líneas)_
**Estado global:** INVOICE_KEY:2 · INVOICE_FIRST_PERIOD:3 · INVOICE_MONTH:4 · INVOICE_BACK:5 · INVOICE_OPEN_SEQ:6 · INVOICE_HIDE_AMOUNTS:7

**Funciones:** invoiceDefaults:8 · invoiceData:9 · invoiceValidate:10 · invoiceSave:32 · invoiceMerge:33 · invoiceDecimal:39 · invoiceMoney:43 · invoiceLabel:44 · invoiceText:45 · invoiceDayRows:46 · invoiceCalculate:58 · invoiceHasLocalChanges:75 · equal:78 · invoiceEmails:89 · invoiceGmailUrl:90 · invoiceFinalBlob:104 · invoiceConfigImport:107 · invoiceIban:117

### js/logo-popup.js  _(51 líneas)_
**Funciones:** _logoUpdateDots:14

### js/mail-calendar.js  _(89 líneas)_
**Estado global:** MAIL_CALENDAR_OPENING:24

**Funciones:** openMailCalendar:25 · showMailCalendar:33 · receive:45 · close:82

### js/mobile-connection.js  _(215 líneas)_
**Estado global:** MOBILE_CONNECTION_MODES:2 · KAIRO_VPN_CACHE_KEY:10

**Funciones:** kairoVpnConfirmed:11 · rememberKairoVpn:17 · forgetKairoVpn:21 · done:45 · ensureKairoConnection:53 · askKairoVpn:62 · cancel:67 · ready:68 · mobileWebhookBase:91 · requestMobileMode:101 · mobileModesHtml:119 · initSettingsConnection:124 · linkedBase:127 · paint:128 · say:129 · openMobileConnection:141 · notify:153 · buttons:159 · schedule:163 · foreground:194 · back:202

### js/money-align.js  _(65 líneas)_
**Estado global:** MONEY_TEXT_RE:6

**Funciones:** _moneyGroupKey:10 · id:11 · moneyAlignCents:32 · flush:54 · start:55

### js/monitoring.js  _(158 líneas)_
**Estado global:** MONITORING_TYPE:6 · MONITORING_LEAD_DAYS:7 · MONITORING_WEEK_CAL:8 · MONITORING_DAY_LETTERS:75 · MONITORING_DAY_NAMES:76

**Funciones:** isMonitoring:9 · monitoringMonday:10 · monitoringWeekDays:11 · monitoringOffDay:16 · monitoringDefaultDays:17 · monitoringDays:18 · monitoringAlertFrom:23 · monitoringActive:27 · monitoringBarStyle:37 · inside:40 · lit:41 · monitoringBarVeil:53 · monitoringMergeParts:58 · monitoringAlerting:65 · monitoringCurrent:66 · monitoringRange:70 · monitoringStatus:78 · monitoringDayChipsHtml:87 · renderMonitoringField:96 · bindMonitoringField:105 · paint:108 · fromStart:112 · wire:118 · openMonitoringWeekPick:132 · close:140 · move:152

### js/nav-icons.js  _(99 líneas)_
**Estado global:** NAV_ICON_STYLE:2 · NAV_MAIN_ITEMS:4 · NAV_ICON_PATHS:11 · LINE_ICON_PATHS:22

**Funciones:** lineIconHtml:46 · bellIconHtml:47 · navIconHtml:50 · applyNavIconStyle:56 · openNavIconPicker:63 · closeNavIconPicker:84 · bindNavIconStyle:85 · initMainNavigation:91 · bdaySymbolHtml:96

### js/personal-cards.js  _(66 líneas)_
**Estado global:** PERSONAL_CARDS_KEY:3 · PERSONAL_CARDS_OPEN:4

**Funciones:** loadPersonalCards:5 · personalCardKey:8 · personalCardOpen:9 · setPersonalCardOpen:10 · savePersonalCards:14 · personalAdvancedCards:15 · personalCardsAllOpen:23 · togglePersonalCards:27 · renderPersonalCardsToggle:32 · renderPersonalPeriods:36 · renderPersonalCard:41 · syncPersonalSave:62

### js/personal-periods-editor.js  _(55 líneas)_
**Estado global:** PERSONAL_PERIOD_EDIT:2

**Funciones:** renderPersonalPeriodEditor:3 · openPersonalPeriodEditor:16 · closePersonalPeriodEditor:20 · paintPersonalPeriodEditor:23 · error:26 · readFields:27 · valid:33

### js/personal-periods.js  _(57 líneas)_
**Estado global:** PERSONAL_SECTIONS:2

**Funciones:** personalDay:3 · personalDate:4 · personalFactor:5 · personalPeriods:6 · personalAnnual:10 · personalValidatePeriods:18 · personalValidateData:28 · personalPauseFrom:38 · personalCopyYear:45 · personalPeriodLabel:56

### js/rutinas-addition.js  _(56 líneas)_
**Funciones:** closeRutAddition:3 · rutAdditionPanel:4 · openRutAddition:10 · rutAdditionPickWeek:22 · rutAdditionPickSession:27 · rutAdditionForm:39

### js/rutinas-bulk.js  _(61 líneas)_
**Funciones:** rutBulkChange:3 · rutOffsetDate:11 · rutPauseAfter:12 · rutHistorySelectionHtml:19 · bindRutHistorySelection:25 · openRutBulkConfirm:37 · close:49

### js/rutinas-flex.js  _(155 líneas)_
**Estado global:** RUT_PLAN:2

**Funciones:** rutFlexible:3 · rutFlexEarliest:4 · rutFlexTarget:5 · rutFlexRange:9 · rutFlexCount:15 · rutFlexStatus:18 · rutFlexWarnings:25 · rutFlexSummary:31 · rutFlexOptionsHtml:36 · bindRutFlexOptions:51 · paint:53 · rutFlexRead:71 · rutFlexSetSession:90 · rutFlexPlanSessions:109 · renderRutPlan:115 · openRutPlan:138 · closeRutPlan:139 · refreshRutPlan:140 · read:144 · edit:145

### js/rutinas-form.js  _(240 líneas)_
**Funciones:** rutSetupLocked:3 · rutFormCandidate:11 · rutReadForm:41 · renderRutForm:75 · openRutForm:142 (!97) · _rutRepaintIcons:149 · _rutPintaHoras:175 · closeRutForm:239

### js/rutinas-history.js  _(193 líneas)_
**Estado global:** RUT_HISTORY:2

**Funciones:** rutNewSchedule:3 · rutScheduleSignature:12 · rutHistoryPeriods:15 · rutHistorySessions:27 · rutHistoryLabel:36 · rutHistoryMonthGroups:41 · renderRutHistorySession:47 · renderRutHistory:59 · rutHistoryScrollToday:82 · openRutHistory:87 · closeRutHistory:113 · rutSessionOriginal:114 · rutSessionMoved:123 · rutEditSession:127 · rutRescheduleSession:147 · openRutHistoryEdit:159 · close:174

### js/rutinas-icons.js  _(95 líneas)_
**Estado global:** RUT_ICONS:7 · RUT_APPEARANCE_KEY:8 · RUT_GYM_COLOR:9 · RUT_FIXED_COLOR:10 · RUT_ICON_LABEL:13

**Funciones:** rutDisplayColor:11 · rutColorOf:12 · _rutIconShapes:14 · _rutIconDetails:37 · rutIconOf:56 · _rutIconRawSvg:66 · setRutGymColor:83 · evActivitySvg:90 · rutIconSvg:94

### js/rutinas-recovery.js  _(64 líneas)_
**Estado global:** RUT_RECOVERY_PICK:3

**Funciones:** rutUnrecoveredSessions:4 · openRutRecoveryList:9 · openRutRecoveryDay:26 · render:33 · select:44 · move:48 · rutReadOnlyDayHtml:54

### js/rutinas-sessions.js  _(131 líneas)_
**Funciones:** rutSessionsOn:3 · rutSessionByKey:9 · rutRecoveryFor:14 · rutSessionTag:15 · rutRecoveryNote:20 · rutRecoveryHtml:24 · rutDoneCandidate:30 · rutChangeFromDetail:40 · apply:42 · close:48 · rutValidateAddition:55 · rutAddSession:60 · rutValidateExtraSessions:80 · rutSaveSessionChange:96 · rutDeleteSession:103 · openRutSessionDelete:117 · close:124

### js/rutinas.js  _(588 líneas)_
**Estado global:** RUT_SK:20 · RUTINAS:21 · RUT_SUGERENCIAS:28 · RUT_DUR_DEFAULT:33 · RUT_TIME_DEFAULT:34 · RUT_DN:35 · RUT_DN_LARGO:36 · RUT_SUBTAB:266 · RUT_WEEK_SEL:374 · RUT_WEEK_CAL:375

**Funciones:** saveRutinas:25 · rutMarkerHtml:39 · rutMarkerGroups:47 · rutDayMarkersHtml:54 · rutById:59 · rutWeekKey:64 · rutTimeOfDay:73 · rutTieneHorarios:78 · rutScheduleOn:86 · rutScheduleCopy:91 · rutDurationOn:95 · rutChangeFrom:100 · rutChangeWeek:124 · update:128 · rutWeekCfg:140 · rutSuspendedOn:151 · rutDiaLleno:161 · rutOccursOn:165 · rutIsSkipped:176 · rutToggleSkip:177 · rutFin:197 · rutEventsOn:205 · rutEventFromId:222 · rutSessions:231 · rutStats:245 · rutProximas:259 · renderRutinasBody:269 · _rutTimeRange:282 · _renderRutSchedule:286 · _renderRutLista:301 · _rutFmt:340 · _rutFmtCorto:341 · _renderRutStats:347 · openRutWeek:376 · _rutWeekPick:385 · back:409 · rutDayTimesHtml:440 · _rutWeekRender:443 (!97) · paintTimes:483 · closeRutWeek:540 · openRutSesion:543 · closeRutSesion:547 · bindRutinasEvents:550

### js/settings-menu.js  _(124 líneas)_
**Estado global:** SETTINGS_MENU_ANCHOR:3 · SETTINGS_MENU_BACK:4 · SETTINGS_EDITOR_MODES:5

**Funciones:** closeSettingsMenu:6 · positionSettingsMenu:15 · _positionHeaderMenu:19 · toggleSettingsMenu:27 · settingsPanelBack:39 · settingsEditorActions:51 · settingsPanelHtml:54 · bindSettingsEditor:57 · setEditing:61 · settingsCopyIcon:80 · bindSettingsCopy:85 · openConnectionsSettings:93 · close:95 · initSettingsMenu:108

### js/settings-personal.js  _(155 líneas)_
**Estado global:** CONTACT_DATA_KEY:2 · PERSONAL_NOTES_KEY:3 · HAIRDRESSER_NOTES_KEY:4 · PERSONAL_NOTES_TAB:5 · CONTACT_LIMIT:6 · CONTACT_FIELDS:7 · CONTACT_GROUPS:8

**Funciones:** normalizeContactData:14 · text:16 · validateContactData:29 · string:31 · mergeContactData:39 · signature:44 · contactData:50 · personalNote:51 · hairdresserNote:52 · contactValueText:53 · contactFieldHtml:56 · renderContactGroups:59 · readContactFields:72 · contactSelectionText:77 · contactPrimaryIndex:85 · contactResizeFields:86 · bindContactGroups:87 · update:88 · openPersonalData:100 · close:102 · selection:108 · openPersonalNotes:131 · close:134 · selectTab:140

### js/statistics-ui.js  _(8 líneas)_
**Funciones:** renderStatsCard:2 · renderStatsMetrics:5

### js/summary-puentes.js  _(51 líneas)_
**Estado global:** SY_PUENTE_OPEN:4 · SY_PUENTE_EVS_MAX:5

**Funciones:** _syPcIsBar:8 · syPuenteEvents:11 · syPuenteSortEvents:19 · syPuenteDaysText:29 · syPuenteEventsHtml:34 · f:43

### js/summary.js  _(632 líneas)_
**Estado global:** FEST_REQUIRED:5 · VAC_STORAGE_KEY:6 · VAC_ENTITLEMENT:7 · SUMMARY_YEAR:11 · SY_EXCL_PAST:12 · SY_PUENTES_LIBRES:13 · SUMMARY_TAB:14 · VAC_YEAR_KEY:16 · VAC_BY_YEAR:17 · SPAIN_AVG:293 · DN7S:317

**Funciones:** vacEntitlementForYear:18 · saveVacEntitlement:21 · fhY:27 · fdY:28 · computeYearlySummary:30 · barChart3:104 · computePuentes:131 · isNWD:141 · typeOf:142 · computeSummaryWeekdays:178 · renderSummaryWeekdays:190 · seg:193 · renderSummaryWorkBody:209 (!102) · fmtSigned:298 · renderSummaryPuentesBody:311 · fdd:318 · renderSummaryTimeOffBody:386 (!92) · fdd:392 · bindSummaryWorkBodyEvents:478 · bindSummaryPuentesBodyEvents:488 · bindSummaryTimeOffBodyEvents:516 · renderSummaryContent:522 · closeSummary:543 · bindSummaryEvents:549 (!83)

### js/swipe-content.js  _(42 líneas)_
**Estado global:** SWIPE_PREVIEW_STYLES:2 · SWIPE_PREVIEW_SHEET:3 · SWIPE_CONTENT_GAP:5 · SWIPE_FIXED_SELECTOR:7

**Funciones:** swipeContentDistance:6 · swipePreviewRoot:8 · swipeContentResolver:18 · fixed:24 · content:25 · resolve:32 · swipeContentReset:34 · animateContentSwipe:35

### js/swipe-layout.js  _(54 líneas)_
**Funciones:** swipeLayoutClone:2 · swipeLayoutMerge:14 · swipeLayoutViewport:23 · swipeLayoutFrame:37

### js/swipe-live.js  _(50 líneas)_
**Funciones:** swipeCommonRoot:2 · createLiveSwipe:5 · pauseMotion:9 · hide:14 · reveal:15 · clear:20 · prepare:24 · move:28 · finish:33

### js/swipe-render.js  _(79 líneas)_
**Estado global:** EV_SWIPE_ORDER:3

**Funciones:** swipeWithState:8 · swipeMonth:15 · swipeNext:16 · swipeFrame:17 · swipeKeepsPreviewScroll:18 · swipeCalendarPreview:23 · swipeEventsPreview:31 · swipeRenderPreview:47

### js/tasks-drag.js  _(71 líneas)_
**Estado global:** TASKS_DRAG_CANCEL:2

**Funciones:** tasksStopDrag:3 · bindListReorder:4 · focus:6 · announce:7 · rows:18 · cleanup:19 · cancel:23 · key:24 · place:25 · tick:35 · move:40 · end:52 · finish:59 · bindTasksReorder:68

### js/tasks-events.js  _(63 líneas)_
**Funciones:** tasksEventMatches:3 · tasksEventId:6 · tasksEventRow:11 · tasksEventMonthReminder:14 · tasksEventLimit:15 · tasksEventVisible:21 · tasksReconcileEvents:26 · tasksSetEventDone:51 · tasksRebindEventRefs:59

### js/tasks-float.js  _(76 líneas)_
**Estado global:** TASKS_FAB_HIDDEN_KEY:3 · TASKS_FAB_HIDDEN:4 · TASKS_FLOAT:5

**Funciones:** tasksFloatPosition:6 · tasksDock:17 · tasksUpdateFab:20 · initTasks:28 · end:50 · resize:62 · tasksSetAccessHidden:74 · tasksRestoreAccess:75

### js/tasks-view.js  _(136 líneas)_
**Estado global:** TASKS_VIEW:2 · TASKS_ICON:3

**Funciones:** renderTasks:4 · tasksDateLabel:21 · renderTasksList:25 · renderTaskRow:39 · openTasks:56 · closeTasks:64 · tasksKeydown:71 · renderTasksPanel:81 · tasksPerform:103 · tasksRowAction:107 · tasksFocusRow:129 · renderTaskColors:133

### js/tasks.js  _(102 líneas)_
**Estado global:** TASKS_KEY:3 · TASKS_COLORS:4

**Funciones:** tasksValidate:5 · tasksValidTimestamp:20 · tasksNormalize:21 · tasksData:33 · tasksSave:38 · tasksMigrate:39 · tasksMerge:44 · tasksItems:50 · tasksPendingRows:54 · tasksNeedsDateChoice:55 · tasksCreate:58 · tasksChange:63 · tasksMoveCompleted:80 · tasksUndoMove:85 · tasksMove:90 · tasksReminder:97 · tasksReminderSeen:101

### js/time-picker.js  _(160 líneas)_
**Estado global:** PICK_FIELD_CLOSE:4

**Funciones:** pickFieldOpen:3 · unitFieldOpen:6 · unitFieldClose:7 · timePickerInitial:9 · markPickerDrum:15 · timePickerDrum:23 · bindMinuteDrumMotion:29 · finish:34 · position:42 · coast:46 · release:69 · bindTimePickerDrum:80 · index:82 · mark:83 · move:87 · openTimePicker:97 · close:108 · escape:114 · save:123

### js/view-restore.js  _(57 líneas)_
**Estado global:** VIEW_RESTORE_KEY:6 · VIEW_RESTORE_MAX_AGE:7 · VIEW_RESTORE_WINDOWS:9

**Funciones:** viewRestoreCurrent:19 · viewRestoreSave:29 · viewRestoreLoad:36 · viewRestoreApply:42

## CSS

> `css/styles.css` se genera: editar las fuentes listadas a continuación.

### css/source/base.css  _(369 líneas)_

**Secciones:**

- TEMA OSCURO (por defecto):5
- TEMA CLARO:22
- El tema crema tiene sus propios tokens en theme-cream.css.:43
- HEADER:47
- JORNADA DEFECTO:57
- Barra vertical que separa la campana del bloque de navegacion:95
- Aro de color único por botón (nivel 1) — igual que nav-bar-btn.active[data-nav]:101
- v611: con el botón flotante de tareas oculto, su símbolo vuelve a ponerlo (entre el tema y Recordatorios).:114
- Estilo de Editar/Eliminar: dos opciones con vista previa (v575).:118
- WEEK CARDS:121
- WEEK ACTIONS:152
- BOTTOM SHEET (day type selector):161
- Cerrada queda fuera de la pantalla: también fuera del teclado y de los lectores (visibility tras la animación).:166
- Cabecera del tipo de día: ← a la izquierda y título centrado en todo el ancho.:171
- TOAST:188
- v667 (opción B): símbolo en un círculo del color del tipo y barra con el tiempo que queda.:190
- Tema claro: el fondo oscuro con letra de color no se leia bien:205
- SW UPDATE BUTTON (en menú ⋯):209
- Aviso pulsable entero (el de nueva version): se nota que se puede tocar.:213
- ANIMATIONS:217
- Las semanas se desplazan con el mes, sin otra entrada vertical.:219
- Los dias marcados (festivo/vacaciones/ausencia) mandan sobre la jornada:237
- OVERLAY BASE (summary, econ, bday, events):243
- SHARED OVERLAY HEADER:248
- v610: z-index 1 para que la raya (sombra) no la tape el contenido mientras se desliza: el desplazamiento lo pasa a otra capa.:250
- v646: el PDF lleva el acento de su ventana, como los demás botones de cabecera.:258
- SHARED BODY:264
- Días por día de la semana (v602):269
- En Proximos la cabecera de semana manda sobre las de dia: va en pastilla:329
- Vacaciones config:335
- Quitar festivos/vacaciones checkboxes:339
- La letra queda óptimamente 1 px por encima del centro de su caja: la casilla sube lo mismo.:361
- Month summary breakdown:363
- Ausencia list tag:367

**Rangos por prefijo de clase:**
.action-btn:154-158 · .app-logo:52-52 · .app-version:119-119 · .bd-export:261-261 · .bottom-sheet:164-167 · .btn-icon:91-91 · .csv-export:63-64 · .data-actions:87-87 · .data-btn:88-103 · .data-menu:105-111 · .day-cell:132-241 · .day-date:137-137 · .day-hours:138-138 · .day-name:136-136 · .day-status:145-145 · .days-grid:131-131 · .default-hours:59-69 · .edit-pencil:67-67 · .ev-dot:150-150 · .ev-dots:149-149 · .ev-upcoming:334-334 · .ev-week:330-331 · .excl-item:360-362 · .excl-row:340-340 · .full-overlay:244-245 · .header:48-50 · .header-brand:51-51 · .hour-chip:78-79 · .hour-chips:77-77 · .hour-picker:75-76 · .hours-chip:72-73 · .hours-chips:71-71 · .hours-control:58-58 · .hours-label:70-70 · .hours-panel:74-74 · .ico-doc:65-65 · .ico-exportar:262-262 · .month-nav:53-55 · .month-stat:81-84 · .month-summary:80-80 · .ms-breakdown:364-365 · .ms-hrs:86-86 · .ms-label:85-85 · .ms-num:82-82 · .ms-sep:366-366 · .option-dot:179-183 · .option-hours:186-186 · .option-info:184-184 · .option-label:185-185 · .overlay:162-163 · .sent-badge:128-128 · .settings-quick:112-117 · .sheet-handle:168-168 · .sheet-head:172-174 · .sheet-option:176-178 · .sheet-options:175-175 · .sheet-subtitle:170-170 · .sheet-title:169-169 · .sw-upd:210-210 · .sy-body:265-265 · .sy-card:292-299 · .sy-cards3:268-268 · .sy-cards4:285-285 · .sy-chart:310-310 · .sy-hdr:254-254 · .sy-header:249-253 · .sy-lbl:301-301 · .sy-list:314-368 · .sy-month:328-328 · .sy-note:311-313 · .sy-pdf:259-260 · .sy-puente:320-324 · .sy-section:266-267 · .sy-spain:286-291 · .sy-suelto:325-327 · .sy-table:302-306 · .sy-td:307-307 · .sy-tr:308-309 · .sy-val:297-300 · .sy-wd:270-284 · .sy-year:251-257 · .toast:189-215 · .toast-bar:194-194 · .toast-ic:191-192 · .toast-msg:193-193 · .toast-undo:212-212 · .vac-config:336-338 · .week-actions:153-153 · .week-card:123-228 · .week-header:125-125 · .week-info:126-127 · .week-total:129-129 · .weeks-container:122-122

### css/source/navigation-controls.css  _(62 líneas)_

**Secciones:**

- Variantes compactas de las flechas del cuatrimestre.:15
- Hoy: base y acentos de cada consumidor, con la especificidad existente.:23
- Wedding Moves: el mismo Hoy con tinte suave, en el tono de la sección.:30
- v657: solo en la cabecera de la ventana; las hojas que se abren encima (fichas, formularios, alarmas) no.:52
- v657: «Total» de Eventos (Estadísticas y Todos) con el mismo aspecto que Atrás, en el acento de la ventana.:54
- v657: «Total» del Estudio de gas y electricidad como «Importar» (acento de Gastos del Hogar).:57
- v659: Vacaciones y Festivos (y Puentes) en el rosa de Puentes.:60

**Rangos por prefijo de clase:**
.bday-today:35-35 · .energy-window:50-59 · .ev-agenda:28-28 · .ev-calendar:32-32 · .fiscal-year:20-21 · .nav-btn:12-13 · .sy-back:4-8 · .sy-nav:9-17 · .today-btn:24-25

### css/source/economics.css  _(703 líneas)_

**Secciones:**

- v649: prueba temporal de oliva y ciruela (selector al final del menú ⋯, econ-tone.js).:5
- ECONOMICS:20
- Quarterly aligned grid — única cuadrícula 4 col × 4 fila:25
- Summary sublabel (hours breakdown):42
- Ingresado box (formerly cobrado) — neutral:51
- ECONOMICS v2: tabs + nuevas secciones:85
- Estudio Cambio — grouped nav:103
- Estudio — tariff comparison cards:115
- Análisis hipoteca — secciones organizadas:136
- Mis gastos — budget table:153
- Year selector for per-year fiscal tabs:166
- §1.1 Tarifa dual:177
- §1.3 Stats por hora/día:189
- §1.4 Toggles:196
- §1.5 Declaración IRPF:201
- Tab 2: Comparador:214
- Comparar escenarios: tarjeta compacta por escenario:216
- Resultados: neto por escenario, desglose sin columnas de diferencias y gráfico con colores del tema.:232
- Calcular Tarifa (sim):259
- Análisis Ec. Personal:277
- Bloques de la Subrogación:279
- Fiscal config modal — purple theme override:322
- Fiscal config modal:324
- ECONOMICS v3: opt-buttons, cascade, gastos:353
- Cascade ingresos/gastos:360
- Media mensual: cards:370
- Tab 4: Análisis:380
- IRPF Breakdown visual:394
- Card "A pagar / Devolución" más ancha cuando lleva sub-líneas integradas:421
- Sub-línea de deducciones integrada (antes era una tarjeta verde suelta):423
- Desglose item-por-item del Ahorro por desgravaciones (ordenado desc):447
- Anotación inline en Cálculo de base mostrando el ahorro real en IRPF que produce cada reducción:456
- Resumen fiscal al final de Ingresos y Gastos:458
- Donut chart:465
- Breakdown del sector seleccionado (IRPF/IVA dentro de Impuestos, etc.):475
- Fiscal config: gastos items:482
- Fiscal: tab bar:494
- Fiscal: sticky save:499
- Fiscal: section title income/expense colors:501
- Fiscal: desgravaciones:511
- Fiscal: compras profesionales:538
- Desgravaciones: notas + tabla despacho info:546
- Nota IVA compras:566
- IVA por item en compras:568
- Fiscal: despacho en casa:575
- Hipoteca — resumen visual:599
- Hipoteca — compact 2-col grid:622
- Hipoteca — compact vinculaciones:630
- Una vinculación apagada no es un error: OFF en gris, no en rojo.:641
- Hipoteca — read-only fields:643
- Hipoteca — edit/detail buttons:652
- Hipoteca — period summary card:658
- Multi-rate period cards:671
- Distribución de ingresos:687

**Rangos por prefijo de clase:**
.ah-cuota:140-142 · .ah-donut:150-152 · .ah-section:137-139 · .ah-total:147-149 · .ah-vs:143-146 · .analisis-card:289-291 · .analisis-cards:278-278 · .analisis-hbar:292-297 · .analisis-input:307-310 · .analisis-ins:316-321 · .analisis-insurance:315-315 · .analisis-mortgage:298-314 · .econ-add:253-254 · .econ-ahorro:448-455 · .econ-annual:44-44 · .econ-avg:45-375 · .econ-bracket:207-213 · .econ-calc:358-359 · .econ-casc:362-369 · .econ-cascade:361-361 · .econ-chart:255-256 · .econ-comp:215-249 · .econ-decl:202-379 · .econ-distrib:688-702 · .econ-donut:466-481 · .econ-equiv:683-686 · .econ-fiscal:459-464 · .econ-formula:64-67 · .econ-gastos:381-393 · .econ-gear:172-173 · .econ-hdr:86-176 · .econ-ingresado:52-52 · .econ-irpf:395-457 · .econ-legend:257-258 · .econ-line:250-252 · .econ-month:69-82 · .econ-mr:680-681 · .econ-multi:672-682 · .econ-opt:354-357 · .econ-qcard:34-41 · .econ-qcell:30-33 · .econ-qm:39-39 · .econ-qmonth:37-38 · .econ-quarter:26-29 · .econ-rate:178-186 · .econ-row:53-63 · .econ-sc:218-231 · .econ-scenario:217-217 · .econ-section:83-83 · .econ-sim:260-270 · .econ-stats:190-195 · .econ-sub:89-102 · .econ-tab:87-88 · .econ-toggle:197-200 · .econ-tone:10-18 · .econ-val:68-68 · .est-btn:111-114 · .est-card:120-122 · .est-detail:117-117 · .est-field:129-135 · .est-fields:128-128 · .est-group:109-112 · .est-modo:123-123 · .est-nav:108-108 · .est-section:116-116 · .est-tariff:118-127 · .ev-sub:95-97 · .excl-item:188-188 · .excl-row:187-187 · .fiscal-add:347-510 · .fiscal-body:325-329 · .fiscal-bracket:338-346 · .fiscal-compras:539-574 · .fiscal-copy:169-171 · .fiscal-custom:335-335 · .fiscal-ded:549-563 · .fiscal-desgrav:512-564 · .fiscal-despacho:576-598 · .fiscal-error:351-351 · .fiscal-gasto:483-545 · .fiscal-gastos:565-565 · .fiscal-hdr:495-495 · .fiscal-highlight:536-536 · .fiscal-onoff:578-579 · .fiscal-pct:336-345 · .fiscal-period:491-492 · .fiscal-radio:330-334 · .fiscal-save:349-350 · .fiscal-section:326-503 · .fiscal-sticky:500-500 · .fiscal-subsection:504-505 · .fiscal-tab:496-498 · .fiscal-text:585-585 · .fiscal-viaje:506-507 · .fiscal-vinc:590-591 · .fiscal-year:167-168 · .hip-add:670-670 · .hip-auto:619-619 · .hip-bar:605-612 · .hip-cancel:657-657 · .hip-cf:624-629 · .hip-edit:653-655 · .hip-g2:623-623 · .hip-grid:617-617 · .hip-period:659-668 · .hip-resumen:600-604 · .hip-ro:644-651 · .hip-save:656-656 · .hip-section:618-669 · .hip-stat:614-616 · .hip-stats:613-613 · .hip-sub:621-621 · .hip-vinc:620-620 · .hip-vr:631-642 · .mg-budget:154-163 · .mg-cat:164-164 · .mg-desgrav:165-165 · .mg-sort:160-160 · .rate-input:23-23 · .rate-label:22-22 · .rate-row:21-21 · .rate-suffix:24-24 · .rut-sub:93-100 · .sim-combo:272-276 · .sim-field:261-262 · .sim-hr:271-271 · .sim-period:268-268 · .sim-target:263-267 · .study-intro:105-107 · .sub-block:280-281 · .sub-row:282-288 · .sy-sublbl:43-43

### css/source/birthdays.css  _(166 líneas)_

**Secciones:**

- BIRTHDAYS:1
- La semana crece si lo necesitan los dos nombres visibles y el contador.:17
- Misma posición en las tres vistas; compactar solo el botón.:38
- VIP controls bar:43
- Botón Cancelar fijo al fondo de pantalla en modo edición VIP:55
- VIP edit mode item states:58
- Feat 1: Buscador en lista por meses:68
- Upcoming birthdays:94
- Fin de semana suave; hoy conserva su borde y su fecha destacada.:111
- Categorías de personas y filtros de consulta.:132

**Rangos por prefijo de clase:**
.bd-detail:156-162 · .bday-add:109-110 · .bday-alarm:159-159 · .bday-badge:18-27 · .bday-buscar:71-73 · .bday-calendar:7-29 · .bday-cancel:56-57 · .bday-cell:11-112 · .bday-day:161-165 · .bday-detail:148-148 · .bday-filter:152-154 · .bday-group:133-155 · .bday-hdr:6-6 · .bday-header:30-39 · .bday-io:77-93 · .bday-list:42-67 · .bday-month:41-41 · .bday-num:15-15 · .bday-person:151-151 · .bday-search:74-76 · .bday-symbol:2-2 · .bday-upcoming:3-108 · .bday-vip:32-53 · .bday-week:8-10 · .data-btn:5-5 · .ev-btn:4-4 · .ev-cell:113-130 · .ev-io:79-79 · .io-peligro:84-92 · .io-primaria:83-90 · .vip-no:50-51

### css/source/event-calendar.css  _(537 líneas)_

**Secciones:**

- v646 — Puentes: botón del calendario en verde y lista de eventos con su símbolo.:1
- Events in puentes (summary) — one per line:12
- Events upcoming view:14
- Minicabecera de día dentro de un panel de Próximos:16
- Marcador de la tarjeta de Proximos: la forma real del evento:26
- Horas del evento y transporte de ida/vuelta:31
- Ida y vuelta (v597): una ficha con un interruptor por trayecto.:33
- Fallback declarativo para scrollIntoView cuando el JS aún no ha medido el sticky:77
- Grid del mes: col fecha (48px) + col eventos (1fr):79
- Columna fecha (col 1):81
- Caja del multi-día: UN ÚNICO grid item que abarca varias filas → se ve como una unidad:90
- Contenedor de chips puntuales — se monta ENCIMA del multi-día por z-index:97
- Cuando el día está dentro de un viaje: padding extra y fondo transparente para que el viaje se vea continuo:101
- Chip puntual: opaco con sombra para destacar sobre el viaje translúcido:107
- Event color type picker:112
- Tipos sin color fijo (Viaje, Otros): dot multicolor + borde neutro:132
- Color picker avanzado (paleta 6×8 + color libre):141
- Color contraído: fila con muestra que despliega la paleta (renderColorRow).:143
- Detail color picker toggle:165
- Annual events calendar:171
- Badge punto: estilo "1 mes" reducido para anual/4-meses (reemplaza la X):201
- Selector de formas en el formulario de evento (Otros):217
- Selector de grosor de barra (grande | Otros):219
- Previews del formulario: mismo SVG que los calendarios (borde uniforme):234
- Tamaños en Calendario 1 mes: "lg" en la esquina, "ovf" en la fila de desborde:238
- Inicio/Fin bloqueados cuando hay Selección Multidía:241
- Mini-overlay para elegir días específicos (Otros):246
- Estrella VIP vectorial (SVG): tamaño homogéneo con el resto de markers:274
- Marcador "+" (más de 4 eventos puntuales en el mismo día):278
- Barras multi-día en calendario anual/4meses: ocupa una franja vertical y se divide en filas con grid:280
- Perímetro de días puente en vista anual: z-index:1, debajo de eventos:286
- Calendario 4 meses: 2 columnas × 2 filas:288
- Botón ir al calendario mensual en puentes del resumen:290
- Botón editar (lápiz) en Anual/Quad — mismo aspecto que la bombilla pequeña de 1-mes/Semanal:300
- Diagonales en anual/quad: attachment:fixed para que el patrón sea continuo entre celdas:304
- Festivos/vac en vista anual: borde brillante + relleno suave por día individual:322
- v618: en 4 meses (tarjetas con año, data-year) los meses bajan algo más: allí se veían pegados.:329
- Dropdown de vista anual:334
- Cada opción con el color de lo que enseña: puentes, vacaciones, festivos.:344
- Linea que separa los chips de eventos grandes de los puntuales:349
- Planes: cuatro accesos y cuadrícula ampliada con confirmación fija.:374
- v669: Elige tu Gestión usa las mismas casillas, cabecera y separación que Elige tu Plan.:382
- v625: tres casillas (Romántico, Cumpleaños, Duda) sin texto: símbolo y casilla.:397
- v646: opciones de Plan cultural, desplegadas bajo su fila mientras está elegido.:404
- Arriba, donde la casilla está libre: abajo pisarían los nombres de dos líneas.:421
- Los planes de un grupo aprovechan el ancho: «Desayunar» cabe entero a 320 px.:426
- Favoritos: panel con título, como los desplegables, separado de los grupos.:429
- v682: favoritos claramente aparte: panel con borde de acento y «Todos los planes» encima del resto.:430
- La selección pertenece al grupo; el símbolo conserva su color propio.:457
- Comparación temporal Antes / Agrupado, dentro de Elige tu Plan bajo las casillas.:462
- Selección rápida visible sin alterar los colores de cada símbolo.:483
- Formulario de Monitoring: semana y días laborables:501
- v642: la pulsación larga sobre un día inicia el gesto; sin selección de texto ni menú del navegador.:514

**Rangos por prefijo de clase:**
.color-row:144-148 · .dp-actions:270-271 · .dp-counter:257-258 · .dp-day:265-269 · .dp-days:264-264 · .dp-grid:259-259 · .dp-handle:252-252 · .dp-hdr:253-253 · .dp-mhdr:262-263 · .dp-mname:261-261 · .dp-month:260-260 · .dp-overlay:247-251 · .dp-sheet:249-250 · .dp-title:254-254 · .dp-yearnav:255-256 · .ev-ann:301-347 · .ev-annual:28-370 · .ev-bar:493-494 · .ev-barsize:220-229 · .ev-category:121-140 · .ev-chip:356-356 · .ev-color:134-164 · .ev-cont:528-529 · .ev-culture:405-413 · .ev-dates:242-244 · .ev-detail:166-379 · .ev-edit:292-298 · .ev-filter:350-371 · .ev-hora:32-32 · .ev-io:299-299 · .ev-management:210-455 · .ev-monitoring:502-507 · .ev-month:511-531 · .ev-otros:218-218 · .ev-picker:453-453 · .ev-plan:375-467 · .ev-quad:289-289 · .ev-quick:461-481 · .ev-romantic:389-394 · .ev-sep:69-69 · .ev-shape:230-237 · .ev-tax:474-486 · .ev-title:497-497 · .ev-transport:49-53 · .ev-type:113-485 · .ev-up:17-55 · .ev-upcoming:15-68 · .ev-vd:345-345 · .ev-viaje:34-48 · .ev-wk:56-111 · .monitoring-week:508-508 · .sy-body:74-330 · .sy-pe:7-11 · .sy-puente:2-13 · .sy-year:513-513

### css/source/navigation-alarms.css  _(197 líneas)_

**Secciones:**

- Shared overlay nav bar — nivel 1, siempre visible en lo alto del overlay:1
- TABS NIVEL 2 (birthdays/events/summary) — nivel 2, debajo del nav bar:5
- Summary tabs — nivel 2:8
- BRIDGE DAY CELLS in summary:13
- VIP BIRTHDAYS:22
- BIRTHDAY + EVENT ALARM PANEL:25
- Campana de alarma en items de próximos (bday + eventos):28
- v598: hora de cada alarma como campo de elegir (.pick-field), ancho justo para «23:57».:47
- Alarma de cumpleaños (v599): fichas blancas en el tono de cumpleaños, como Editar clase/pareja.:49
- Más específico que «#eventsOverlay input[type=checkbox]{color:inherit}», que pinta lo marcado con currentColor.:67
- 3-ZONE ALARM MARKER:79
- ALARM MANAGEMENT OVERLAY:83
- MACRO URL EN MENÚ:84
- Feat 4: Nav-bar emoji alignment:90
- Birthday detail / form overlays:100
- v650: alarma de eventos con la misma hoja que la de cumpleaños, en el verde del calendario.:110
- v650: lápiz naranja (sin texto) a la derecha de la ficha; Crear Alarma a todo el ancho.:125
- v668: lápiz y ficha apilados a la derecha de la tarjeta; la ficha, neutra y solo con el documento.:130
- v670 (C3): tarjeta blanca con borde del evento, bloque de calendario tintado y ficha a juego.:133
- El interruptor encendido en el color de la hoja (dentro de Calendario lo pisaba la regla general de casillas).:149
- Sin configurar en listas: campana tachada tenue.:156
- v654: símbolos de color y de línea que sustituyen a emojis.:165
- v657: Recuperar esta Clase con el mismo formato que Marcar como Hecha, en azul.:177
- v657: tinta de rutinas (negro en claro, gris claro en oscuro).:179
- v657: el botón de la paleta, más pequeño.:182
- v657: quién conduce, en una línea bajo la hora.:185
- v659: transporte más pequeño en las filas de Ida y Vuelta.:189
- v659: símbolo del evento en la ficha de la alarma.:192

**Rangos por prefijo de clase:**
.app-symbol:166-166 · .bd-alarm:26-193 · .bd-detail:101-108 · .bda-body:53-53 · .bda-card:54-146 · .bda-edit:128-129 · .bda-foot:72-119 · .bda-head:51-117 · .bda-ic:64-64 · .bda-info:112-127 · .bda-lbl:61-118 · .bda-lbl2:65-66 · .bda-row:59-60 · .bda-seg:69-71 · .bda-side:131-131 · .bda-vip:63-63 · .bday-hdr:6-6 · .bday-upcoming:24-24 · .bday-vip:23-23 · .ev-alarm:42-196 · .ev-bright:171-175 · .ev-btn:178-178 · .ev-detail:160-184 · .ev-drow:186-191 · .ev-hdr:7-7 · .ev-upcoming:29-163 · .ev-wk:176-176 · .line-icon:168-169 · .macro-section:85-86 · .macro-url:87-89 · .nav-bar:3-99 · .overlay-nav:2-4 · .pick-field:48-48 · .ring-sym:167-167 · .sy-puente:14-21 · .sy-tab:9-12

### css/source/event-panels.css  _(518 líneas)_

**Secciones:**

- EVENTS:1
- Zone A: upcoming/list views — subtle blue tint:9
- Zone B: calendar grid views — subtle teal tint, active = green:10
- Feat 2: Lista de Eventos subtabs:13
- Contenedor semana: barras multi-día ENCIMA (position:absolute) de las celdas:39
- El contorno va 3 px por fuera de los días para no pisar barras ni marcadores.:46
- Final abierto: puntos del grosor de la línea, juntos al principio y cada vez más separados y tenues.:55
- La línea se convierte en puntos en su último tramo: no añade alto al calendario.:59
- Barras multi-día: 65% de la celda, centradas verticalmente, encima de números:67
- Si hay columna de marcadores en la esquina, la fila se queda a su izquierda:79
- Marcadores desbordados: SEGUNDA COLUMNA (uno debajo de otro), no en fila:83
- Carrusel del dia (estrellas VIP / "+" del calendario de 1 mes):89
- El aspecto base precede a .ev-btn; la geometría final va después de su base.:98
- Rutinas en anual y 4 meses: puntitos en fila arriba del dia:105
- Conservar espacio cuando la pila está llena.:114
- Los cumpleaños VIP se solapan al 75% (12px de marcador -> -9px):117
- Barra fina: letra algo menor y sin interlineado extra, para no tocar los bordes.:148
- En la barra fina el texto es más alto que la barra: recortar solo a lo ancho, para no cortar la «g» o la «p».:151
- Título abajo en la barra cuando los marcadores de sus dos primeros días llegan a su altura (it.lowTitle).:157
- Sin z-index propio para no crear stacking context — permite que ev-badge (z-index:4) quede encima de ev-bars-row (z-index:3):184
- Perímetro puente: capa inferior a eventos:186
- Bright past: bombilla override:204
- Bombilla en Anual/Quad — mismo estilo que la pequeña inline del 1-mes/Semanal:217
- Bombilla en 1-mes y agenda semanal: posicionada en el centro entre el ▶ y "Hoy":222
- Quad label 3 lines:225
- ev-num con altura fija para alinear perfectamente todos los números de la misma semana:232
- ev-badge: z-index:4 > ev-bars-row z-index:3 → los badges 1-día quedan encima de barras multi-día:234
- Events list view:236
- Event form overlay (inside eventsOverlay):251
- v598: en oscuro, el botón secundario sin variante no queda con el gris claro del navegador. Misma especificidad que .ev-btn: cualquier variante posterior manda.:275
- Flechas de carrusel: mantener el padding, fuente y borde heredados de .ev-btn.:277
- Crear alarma: mismo formato que Editar evento (relleno o suave según el estilo elegido), en el color de su ventana.:303
- Event detail:309
- El color del título depende de la familia; el símbolo conserva su identidad.:314
- Fichas de consulta: jerarquía común, datos legibles y controles discretos.:318
- Ficha de un evento (v600): la misma para puntuales y grandes.:328
- Consulta compacta: fecha y estado comparten fila; el carrusel no cambia de alto.:369
- Formulario de evento: marco fijo, texto a la izquierda y agenda a la derecha.:400
- v599: un título largo se ve en dos líneas; más allá, «…».:404
- Monitoring elige semana y días en su propio bloque: el texto ocupa todo el ancho.:436
- Las etiquetas de las dos columnas miden lo mismo: Título y Notas comparten bordes con Hora y Día.:439
- v599: Título en una caja que admite dos líneas (textarea sin saltos), centrado como Hora.:441
- Solo el contenido de la ficha acompaña el dedo.:465
- v610: 76 % (antes 64 %) para que la ficha de cualquier evento quepa sin scroll; sigue fija al deslizar.:466
- Las etiquetas comparten la línea de Título/Notas; solo el dato ocupa la tarjeta.:475
- Alarma evento: campanas dibujadas (bellIconHtml) en título, estado, hora y Crear alarma.:510
- Estado: sin configurar, gris y tachada; configurada, rellena en amarillo con una transición suave.:513

**Rangos por prefijo de clase:**
.data-btn:2-2 · .ev-alarm:304-508 · .ev-ann:110-112 · .ev-annual:183-203 · .ev-badge:235-235 · .ev-badges:75-75 · .ev-bar:146-146 · .ev-bars:68-68 · .ev-bright:176-224 · .ev-btn:274-288 · .ev-car:90-484 · .ev-category:479-482 · .ev-cell:191-231 · .ev-char:263-263 · .ev-checkbox:268-268 · .ev-chip:127-127 · .ev-colors:264-264 · .ev-date:265-265 · .ev-day:78-137 · .ev-dcard:329-334 · .ev-delete:485-485 · .ev-detail:290-486 · .ev-dfich:343-344 · .ev-dgo:347-349 · .ev-drow:335-342 · .ev-edit:281-282 · .ev-event:402-413 · .ev-field:257-258 · .ev-fixed:424-430 · .ev-form:252-463 · .ev-hdr:3-5 · .ev-input:259-260 · .ev-io:307-308 · .ev-kind:483-483 · .ev-list:14-250 · .ev-main:6-6 · .ev-management:352-354 · .ev-month:22-175 · .ev-multi:72-177 · .ev-num:233-233 · .ev-otros:88-142 · .ev-pending:47-66 · .ev-puente:187-187 · .ev-quad:226-227 · .ev-repeat:269-269 · .ev-routine:487-487 · .ev-rut:133-489 · .ev-schedule:455-478 · .ev-stepped:178-212 · .ev-textarea:261-262 · .ev-title:150-445 · .ev-toggle:266-267 · .ev-trip:345-346 · .ev-types:17-19 · .ev-view:4-8 · .ev-wd:271-272 · .ev-week:37-185 · .ev-weekday:270-270 · .rut-marker:129-132 · .rut-week:494-496 · .rut-wpick:497-501 · .swipe-content:492-492 · .sy-body:25-491

### css/source/dialogs-responsive.css  _(191 líneas)_

**Secciones:**

- LOGO POPUP:1
- Gallery:10
- BD ALARM VIP TOGGLE:19
- RESPONSIVE (mobile header):20
- IVA trimestral: compactar celdas para que los 4 trimestres quepan sin scroll horizontal:22
- ALARM PANEL:75
- Drum picker (selector giratorio de hora/minuto):85
- «Dentro de…»: el panel cambia de vista; el resto se oculta mientras tanto.:118
- Confirmación alarma en el pasado:134
- Botón flotante "Listo" en modo Editar VIPs:140
- Controles inline long-press cumpleaños:143
- Selector de clase en el formulario:151
- Notas: general vs de un dia concreto:157
- v648: Puntual y Grande en el acento del formulario, igual que Continuar (verde en Calendario).:173
- v599: «Clase de evento» y «Categoría», cada una en un panel blanco con cabecera tintada.:183
- Formularios pequeños (catálogos de Bodas, eliminar o cancelar clases): cabecera con ← y título centrado.:188

**Rangos por prefijo de clase:**
.alarm-cfg:76-122 · .alarm-colon:84-84 · .alarm-create:100-110 · .alarm-day:131-133 · .alarm-days:129-130 · .alarm-in:120-127 · .alarm-msg:94-95 · .alarm-panel:80-80 · .alarm-past:135-139 · .alarm-quick:111-117 · .alarm-time:83-83 · .bday-ic:145-149 · .bday-inline:144-144 · .bday-listo:141-141 · .btn-icon:29-65 · .data-actions:31-67 · .data-btn:27-63 · .drum-picker:87-90 · .drum-sel:93-93 · .drum-wrap:86-92 · .econ-qcell:24-26 · .econ-quarter:23-23 · .ev-daynote:159-159 · .ev-detail:160-161 · .ev-form:189-189 · .ev-kind:152-182 · .ev-note:158-158 · .ev-sheet:190-190 · .header:55-68 · .logo-gallery:11-18 · .logo-popup:2-9 · .nav-bar:32-72 · .time-picker:162-171

### css/source/statistics.css  _(27 líneas)_

**Secciones:**

- Marco único para Bodas, Rutinas y Eventos. Los datos conservan su dominio.:1

**Rangos por prefijo de clase:**
.stats-empty:23-23 · .stats-head:7-8 · .stats-list:24-25 · .stats-metric:11-14 · .stats-metrics:9-10 · .stats-note:15-15 · .stats-section:6-26 · .stats-stack:2-5 · .stats-table:18-22

### css/source/wedding-moves.css  _(444 líneas)_

**Secciones:**

- Pestana Bodas y pestana partida Vacaciones/Festivos:1
- Mitad marron (vacaciones/festivos) + mitad rosa (puentes), sin linea visible:2
- Acento de acciones propio; los botones compartidos conservan su color por defecto fuera de Bodas.:13
- Pareja en marrón, para distinguirla de Clase (granate).:22
- Tarjetas de avisos (huecos / parejas pendientes / info incompleta):29
- Filas del panel de un aviso:43
- Estadisticas:47
- Barras horizontales de reparto (componente generico: hBarRows):51
- Dia cerrado: no admite mas clases:76
- Una clase a la que le falta la hora o la sala se marca ella sola.:87
- Fila con cambios sin guardar:92
- Filtros de Parejas como chips pulsables:104
- Ficha de una clase: cabecera centrada con Eliminar a la derecha, como Editar pareja.:122
- El color de la pareja va en un punto delante; el nombre, en color normal:168
- Sala sin asignar: se marca en naranja para que cante en la lista:173
- Nota propia del dia en la lista de Proximos:176
- Hora y sala de un ensayo, al pie de la tarjeta de Proximos:178
- Atajos de alarma para un ensayo: 1 h / 30 min antes (se pueden marcar los dos):180
- Agenda semanal: hora y sala de los ensayos + continuacion de un mes anterior:188
- Editar siempre en naranja, como en el resto de la app:194
- Los tres botones del detalle de pareja comparten aspecto:212
- Subpestana Calendario de bodas:252
- Cabecera del mes como Calendario 1 mes: flechas pegadas al mes (grande) con el año debajo y Hoy a la derecha.:253
- Leyenda: una pareja por linea y pulsable para resaltar sus dias:271
- Mes sin parejas: el aviso ocupa lo mismo que una fila de chips.:274
- Seleccionada: contorno fino alrededor de toda la fila, sin tapar el aspa.:278
- Dia resaltado al pulsar una pareja en la leyenda:286
- Medible antes de abrir: colocar las ruedas sin mostrar su posición inicial.:292
- Ficha del dia: alto fijo para que no baile al pasar de un evento a otro:310
- Sin esto los hijos se encogen y el texto se derrama sobre los botones:312
- etiqueta al minimo: el nombre de la pareja necesita el resto:321
- el color de la pareja va en un punto, no tinendo el nombre:324
- Varios días: fila de la ficha del día; con días elegidos el dato va en granate.:330
- Los tres botones de la pareja, en una sola linea:334
- Buscador y boton de anadir en la misma fila:337
- Tarjeta de pareja desplegada en su sitio (antes era un modal):354
- Asignar clases: accesos a las próximas clases libres en una fila deslizable.:366
- Estadísticas: histórico deslizable y récords.:372
- Gráficos de Estadísticas: el gesto horizontal nunca cambia de subpestaña (data-swipe-lock).:373
- Estadísticas (v565): filtro por año y mapa de día × franja.:388
- Resumen compacto (v566): una fila por tema y el año en un desplegable.:389
- Editar pareja (v571): fichas de filas como Editar clase y un solo acento granate.:415
- Etiquetas de la ficha de pareja algo mayores que las de las fichas compactas.:429

**Rangos por prefijo de clase:**
.boda-actions:203-203 · .boda-add:20-205 · .boda-asg:229-434 · .boda-buscar:338-340 · .boda-cal:254-291 · .boda-card:109-357 · .boda-cform:364-436 · .boda-chip:106-108 · .boda-chips:105-105 · .boda-cl:165-202 · .boda-class:88-164 · .boda-controls:66-66 · .boda-couple:150-152 · .boda-cpk:220-228 · .boda-create:17-23 · .boda-date:204-428 · .boda-day:82-130 · .boda-det:211-336 · .boda-dia:157-159 · .boda-distribution:26-28 · .boda-dot:113-113 · .boda-falta:120-121 · .boda-filters:69-69 · .boda-fsel:70-73 · .boda-ftoggles:74-75 · .boda-hd:198-200 · .boda-heat:408-413 · .boda-inp:145-145 · .boda-iss:44-46 · .boda-issue:31-42 · .boda-issues:30-30 · .boda-legend:206-210 · .boda-mini:160-193 · .boda-mode:58-60 · .boda-multi:161-332 · .boda-name:114-422 · .boda-ok:126-126 · .boda-pack:437-443 · .boda-pfilters:342-343 · .boda-place:153-175 · .boda-prog:116-117 · .boda-record:375-386 · .boda-records:380-380 · .boda-ro:166-174 · .boda-save:102-103 · .boda-savebar:98-101 · .boda-scroll:374-379 · .boda-search:341-341 · .boda-sec:12-25 · .boda-see:24-24 · .boda-sobra:127-127 · .boda-sort:344-353 · .boda-stat:48-50 · .boda-stats:390-390 · .boda-sticky:8-10 · .boda-sum:62-401 · .boda-summary:61-61 · .boda-swap:135-142 · .boda-switch:431-431 · .boda-time:146-146 · .boda-wed:115-427 · .boda-year:402-407 · .ev-alarm:181-187 · .ev-bficha:317-317 · .ev-bfila:318-327 · .ev-bpunto:325-325 · .ev-bver:333-333 · .ev-car:313-314 · .ev-detail:311-311 · .ev-upcoming:177-179 · .ev-wk:189-191 · .hbar-lbl:54-54 · .hbar-row:53-53 · .hbar-rows:52-52 · .hbar-track:55-56 · .hbar-val:57-57 · .line-icon:432-432 · .rut-wpick:304-309 · .sy-body:5-11

### css/source/routines.css  _(138 líneas)_

**Secciones:**

- Horario distinto segun el dia:1
- Selector de icono de rutina:6
- Editor semanal: controles comunes, opciones legibles y marco estable.:96
- Alcance del cambio: conmutador segmentado «Solo esta semana | Desde esta semana».:123

**Rangos por prefijo de clase:**
.ev-shape:19-19 · .rut-add:82-82 · .rut-card:72-80 · .rut-day:88-89 · .rut-days:87-87 · .rut-dot:75-75 · .rut-first:16-16 · .rut-flex:13-21 · .rut-hist:91-94 · .rut-hpd:2-5 · .rut-icon:7-11 · .rut-name:76-76 · .rut-pct:81-81 · .rut-plan:22-71 · .rut-scope:124-128 · .rut-sec:12-12 · .rut-session:47-69 · .rut-sug:83-86 · .rut-susp:90-90 · .rut-tag:77-78 · .rut-vacio:79-79 · .rut-week:98-135

### css/source/shared-refinements.css  _(1024 líneas)_

**Secciones:**

- Lista "Todos": buscador, orden y borrado con pulsacion larga:1
- Diálogo: modo de importación (añadir vs reemplazar):16
- PRINT:29
- Separacion de siluetas incluso entre grosores distintos.:49
- Controles tactiles: mismo minimo en filtros y navegacion, sin agrandar marcadores.:64
- Editar: tono comun, con geometria propia de cada pantalla.:74
- Marca oficial con transparencia; conserva contraste en ambos temas.:88
- Geometría constante aunque una subpestaña tenga más contenido y scroll.:108
- Catálogos: cabecera de sección, ficha y controles siempre en el mismo orden.:126
- Cada opción en una fila: nombre, Por defecto, interruptor de activo y lápiz.:129
- Las tres vistas de Cumpleaños comparten el naranja en ambos temas.:162
- Text edits retain the solid orange; only standalone pencils use a tint.:171
- Estilo «Suave» (Ajustes, v575): Editar con fondo claro, contorno y texto naranja.:174
- Etiquetas y casillas comparten tono dentro de Eventos, tambien en sus hojas.:181
- Canceladas: visibles solo en las vistas de detalle, con marca y tono apagado.:247
- Formulario de rutina: ritmo y etiquetas comunes, sin alterar otros paneles.:262
- Cancelaciones sutiles: el calendario mensual conserva el color original.:272
- Pestañas de Eventos: la seleccion solo intensifica el fondo.:284
- Titulo y estado separados para que "saltada" nunca quede tachado.:309
- Casillas vacias: mantener el tono de su etiqueta o su color explicito.:319
- El titulo queda dentro del borde de 1.5px de su caja continua.:324
- Economia, Fiscal y Escenarios: tono constante, seleccion por fondo.:330
- study-tone se redefine por herramienta en finance-views.css; el acento de la ventana se fija en la raíz.:345
- v645: dentro de Herramientas el acento global también es el ocre (opciones activas, enlaces, sumas).:347
- Los SVG comparten caja; Home solo es mas grande con los iconos originales.:352
- Una identidad de color por ventana para ambos juegos de iconos.:356
- Símbolos de trazo (lineIconHtml): tamaño del texto; el color lo da la ventana.:360
- Mes y titulo fijo comparten una referencia de altura: sin franja abierta.:388
- Semanas enviadas en claro: verdes suaves, sin pastillas oscuras.:396
- Borde discreto para identificar semanas enviadas en ambos temas.:401
- Filtros junto al buscador sin ensanchar la ventana movil.:405
- Configuracion de tarifa: controles verdes y valores neutros.:419
- Aire entre dias; el hueco entre eventos del mismo dia se conserva.:437
- Texto del trayecto alineado con el titulo, sin mover las tarjetas puntuales.:454
- Controles de plegado compartidos: superficie, foco y chevrón dibujado.:457
- Los controles de cumpleaños heredan el tema de la vista que los aloja.:479
- Calendario mensual: malla tranquila; conserva la geometría de eventos y puentes.:491
- La cabecera sigue su mes; hoy comparte el acento de cumpleaños.:515
- Lista de cumpleaños: etiquetas opcionales y acceso a hoy junto al mes.:527
- Controles compactos y paneles estables: solo se desplaza su contenido.:554
- Buscador y filtro comparten fila; las opciones conservan todo el ancho.:597
- Ficha compacta, acciones compartidas y fecha sin controles nativos.:641
- Cumpleaños: jerarquía por espacios y edición junto a cada campo.:675
- Todas las personas de hoy comparten acento; solo la primera lleva la línea.:698
- Separadores discretos con aire y alarma dentro de su propia sección.:704
- Ficha de cumpleaños: paneles como en Próximos, sin separadores sueltos.:713
- Controles de cumpleaños: aire en los bordes y símbolos sin alterar las filas.:734
- Cumpleaños: resumen abierto y paneles blancos con acento suave.:745
- Fichas ajustadas a su contenido y acciones con tonos suaves.:757
- Lista de cumpleaños: controles compactos y edición por etiqueta.:808
- Todos: búsqueda y categoría a ancho completo, ordenación segmentada.:839
- Centro geométrico del panel: ambos extremos reservan el mismo ancho.:859
- Configuración personal: grupos de registros con edición explícita.:910
- Filtros: contorno de identidad, nunca relleno gris al seleccionar.:926
- Próximos: el selector de cumpleaños conserva su posición al alternar.:936
- Estadísticas: período explícito y días únicos.:942
- v457: selección de categoría separada de su desplegable.:968
- Mantener la misma composición de texto antes, durante y después del swipe.:981
- Navegación cuadrada, calendarios y accesos de consulta (v481).:987
- Conservar fuentes y controles a su tamaño habitual, también en móviles estrechos.:991
- v657: festivos y vacaciones sueltos (no puente) con el mismo rayado diagonal que el puente, en su color.:1018
- v659: rayado de festivos sueltos más rojo y con fondo rojizo entre rayas (como el puente).:1021

**Rangos por prefijo de clase:**
.alarm-now:1014-1014 · .alarm-panel:1011-1013 · .app-update:692-694 · .bd-detail:614-615 · .bd-panel:568-860 · .bday-alarm:827-831 · .bday-category:540-709 · .bday-date:649-743 · .bday-detail:582-830 · .bday-edit:812-812 · .bday-filter:531-606 · .bday-first:552-552 · .bday-form:687-688 · .bday-group:528-691 · .bday-hdr:163-164 · .bday-header:158-481 · .bday-label:558-558 · .bday-list:537-736 · .bday-month:179-748 · .bday-name:616-696 · .bday-next:100-101 · .bday-no:588-588 · .bday-person:535-581 · .bday-show:539-643 · .bday-sub:289-290 · .bday-today:521-735 · .bday-upcoming:58-506 · .bday-vip:507-853 · .boda-catalog:81-86 · .boda-cfg:127-150 · .boda-config:77-124 · .boda-date:152-169 · .boda-day:114-114 · .boda-field:115-120 · .boda-mini:67-67 · .boda-pfilters:61-62 · .boda-stat:1015-1015 · .boda-sticky:78-147 · .boda-teachers:102-102 · .contact-add:922-922 · .contact-entry:915-920 · .contact-group:912-914 · .contact-remove:921-921 · .data-actions:353-353 · .data-btn:354-368 · .econ-equiv:475-475 · .econ-tab:331-335 · .econ-tariff:420-477 · .energy-tariff:466-468 · .est-nav:333-334 · .ev-annual:54-510 · .ev-bar:52-53 · .ev-bday:291-544 · .ev-bright:456-456 · .ev-btn:764-765 · .ev-calendar:988-1003 · .ev-current:1005-1005 · .ev-del:13-14 · .ev-filter:783-973 · .ev-hairdresser:1009-1010 · .ev-list:2-977 · .ev-month:492-1023 · .ev-multi:55-72 · .ev-rut:248-315 · .ev-search:3-7 · .ev-sort:8-57 · .ev-stat:943-979 · .ev-type:441-443 · .ev-types:440-798 · .ev-up:275-940 · .ev-upcoming:941-965 · .ev-view:66-66 · .ev-wk:230-455 · .export-choice:768-950 · .export-folder:750-780 · .fiscal-hdr:514-514 · .fiscal-hip:417-418 · .fiscal-tab:332-332 · .hip-rate:483-487 · .hip-ro:511-512 · .imp-mode:17-27 · .invoice-field:963-963 · .invoice-sheet:883-883 · .line-icon:361-362 · .macro-url:70-70 · .nav-icon:376-384 · .nav-pro:342-359 · .nav-style:374-374 · .panel-header:861-862 · .personal-copy:899-899 · .personal-data:898-905 · .personal-note:923-955 · .personal-notes:956-960 · .rate-input:46-46 · .rut-addition:210-227 · .rut-agenda:224-225 · .rut-cancelled:251-310 · .rut-done:766-767 · .rut-history:195-245 · .rut-hpd:193-193 · .rut-icon:177-178 · .rut-recovery:219-228 · .rut-session:229-229 · .rut-skipped:311-312 · .rut-week:194-194 · .selected:382-382 · .settings-copy:891-894 · .settings-details:103-105 · .settings-edit:71-911 · .settings-editor:868-906 · .settings-field:889-908 · .settings-is:878-985 · .settings-menu:452-452 · .study-workspace:348-348 · .sw-upd:901-901 · .sy-back:37-37 · .sy-body:35-547 · .sy-card:41-41 · .sy-header:36-482 · .sy-lbl:40-40 · .sy-period:426-433 · .sy-table:42-42 · .sy-tr:43-43 · .sy-val:39-39 · .sy-year:38-38 · .week-action:855-856 · .week-card:402-402 · .weeks-container:982-982 · .wm-logo:89-255

### css/source/home-sharing.css  _(181 líneas)_

**Secciones:**

- Cabecera de Home opaca, incluso sobre los botones oscuros de las semanas.:1
- v666: con el desglose abierto, cada línea (festivos, vacaciones, trabajados) muestra su cuenta.:32
- Selector de eventos para compartir por iCalendar:40
- Selector de exportación: controles compactos y lista con espacio propio.:41
- Colores por tramo, compartidos entre las dos vistas de próximos cumpleaños.:75
- Compartir: cabecera centrada, categorías completas y lista compacta.:91
- Próximos comparte identidad celeste en sus cuatro subpestañas.:124
- Mis Datos: atajos, registros plegables y contenido multilínea completo.:138
- Próximos: contraste, alternancia y año centrado.:152
- Año de Estadísticas centrado sin desplazar las pestañas ni cambiar las flechas.:168
- Agenda y consultas anuales: cabecera estable y flechas neutras compartidas.:170

**Rangos por prefijo de clase:**
.contact-address:134-146 · .contact-entry:133-133 · .contact-primary:144-150 · .contact-shortcuts:139-162 · .energy-contract:115-116 · .energy-field:118-119 · .energy-history:113-114 · .energy-price:117-122 · .energy-sheet:112-112 · .energy-tax:120-120 · .ev-cal:44-111 · .ev-list:128-157 · .ev-period:171-174 · .ev-share:42-43 · .ev-stat:126-127 · .ev-stats:158-163 · .ev-up:154-178 · .ev-week:76-89 · .ev-wk:3-3 · .header:2-2 · .home-equation:30-30 · .home-formula:25-25 · .home-hours:29-36 · .home-line:33-33 · .home-summary:9-26 · .home-total:27-27 · .home-worked:17-35 · .month-summary:10-34 · .ms-caption:24-24

### css/source/hours-kairo.css  _(85 líneas)_

**Secciones:**

- The warning owns the batch entry; individual week actions stay in place.:1
- Rótulo de estado de semana (v596): símbolo dibujado + palabra, sin pastilla ni subrayado.:8
- v680: la revisión es Kairo (su verde en claro), no una ventana de Gestify; la cabecera lo acompaña.:35

**Rangos por prefijo de clase:**
.hours-calendar:45-49 · .hours-check:4-5 · .hours-home:2-67 · .hours-job:7-7 · .hours-pending:13-14 · .hours-review:28-44 · .hours-verified:15-15 · .hours-week:19-20 · .kairo-vpn:81-84 · .mobile-connection:53-66 · .mobile-kairo:61-61 · .mobile-modes:58-65 · .settings-connection:68-77 · .week-actions:16-18 · .week-badge:11-11 · .week-card:79-80 · .week-info:9-27

### css/source/energy-refinements.css  _(310 líneas)_

**Secciones:**

- Facturas: mismos componentes que los contratos, cifras sin desbordar.:1
- Estudio energético: controles compactos y separación entre apartados.:11
- Ultimo dia de ensayo: distintivo compartido y pulso solo en el mensual.:14
- Ventana energética: cabecera fija, scroll del cuerpo, gráficos de un año.:24
- v646: conmutador Gas / Electricidad en el título del Estudio.:28
- v652: las dos partes miden lo mismo (opción B, compacta), aunque «Gas» sea más corto.:29
- v649: la llama (gas) y el rayo (electricidad) llevan siempre su color, en cualquier pantalla.:35
- El Estudio es parte de Gastos del Hogar: su acento (teal) también en Importar.:38
- Cada pestaña ocupa su celda completa, igual que en Eventos.:55
- Identidad propia de cada pestaña, sin alterar el sistema general.:58
- Lados explícitos: CSSOM conserva los bordes al copiar la vista al swipe.:68
- Filas de parejas: controles compactos, columnas alineadas.:113
- Navegación: la misma geometría en Home y en las ventanas.:150
- Tarjetas compactas: días visibles y un único estilo para inicio y fin.:161
- Selección por fondo en las subpestañas de Eventos; cada una conserva su tono.:181
- v609: Próximos más compacto; el primer rótulo y los de cumpleaños sin margen propio (basta el gap).:188
- El rótulo del grupo queda a 12 px de su primera tarjeta, como en Próximos de Cumpleaños (16 de gap − 4).:190
- Histórico: esquinas opacas incluso cuando la cabecera queda fija.:219
- v609: Añadir centrado entre el VIP y «Próximos eventos», con su mismo alto.:272
- El selector de día conserva marco y seis huecos semanales al cambiar de mes.:284
- El ancho del nombre del mes no desplaza las flechas compartidas.:299
- Deshacer acompaña a la ficha de sesión sin tapar sus controles de estado.:302
- Coste sin cobertura calculable: explicación en lugar de un gráfico vacío.:306

**Rangos por prefijo de clase:**
.boda-asg:118-301 · .boda-det:114-117 · .boda-last:15-18 · .contact-shortcuts:227-230 · .data-actions:151-152 · .energy-bar:103-103 · .energy-caption:2-2 · .energy-choice:12-12 · .energy-compare:145-145 · .energy-contract:4-5 · .energy-cost:99-309 · .energy-coverage:90-90 · .energy-extremes:86-86 · .energy-fee:53-54 · .energy-field:7-7 · .energy-fields:9-9 · .energy-info:74-76 · .energy-inline:96-96 · .energy-kind:31-34 · .energy-legend:104-104 · .energy-metric:137-139 · .energy-metrics:136-136 · .energy-overview:78-80 · .energy-period:81-84 · .energy-price:201-206 · .energy-range:105-105 · .energy-reconciliation:89-89 · .energy-scenario:146-146 · .energy-section:73-73 · .energy-supplier:87-140 · .energy-table:3-3 · .energy-tabs:56-67 · .energy-tariff:92-202 · .energy-tax:85-143 · .energy-vat:141-141 · .energy-window:25-135 · .energy-year:6-111 · .ev-btn:158-158 · .ev-cell:295-296 · .ev-day:297-297 · .ev-io:148-148 · .ev-main:178-179 · .ev-order:252-263 · .ev-routine:248-250 · .ev-routines:242-246 · .ev-stat:231-231 · .ev-stats:232-238 · .ev-type:247-247 · .ev-up:189-282 · .ev-upcoming:187-195 · .ev-wk:16-194 · .imp-mode:125-125 · .imp-preview:126-130 · .line-icon:36-37 · .nav-bar:153-153 · .rut-addition:266-294 · .rut-bulk:212-217 · .rut-card:172-226 · .rut-day:159-165 · .rut-days:162-162 · .rut-dpick:157-292 · .rut-history:208-223 · .rut-hora:166-169 · .rut-month:216-216 · .rut-recovery:156-156 · .rut-routine:174-174 · .rut-session:155-155 · .rut-time:171-171 · .rut-weekdays:163-163 · .sy-body:185-185 · .sy-hdr:276-276

### css/source/home-reminders.css  _(127 líneas)_

**Secciones:**

- Cabecera: título centrado, con un hueco a la izquierda del mismo ancho que Cerrar.:7
- Panel de grupo:13
- Filas:24
- Campana: rellena con alarma, tachada sin ella. Tocarla abre el panel de alarma.:49
- Edición con pulsación larga:55
- Cumpleaños:62
- Pendientes: tareas y avisos:80
- Mis tareas conserva su morado (el de la ventana de tareas): texto, icono, flecha y círculos.:82
- Acceso cruzado entre Recordatorios y Mis tareas: mismo botón, con el color de la ventana a la que lleva.:83
- v613: grupo desplegable de avisos (semanas sin enviar): la fila es el resumen y dentro, las fechas.:103
- Planes de varios días:112
- Monitoring: primer panel, en fucsia y con un punto que late en la cabecera.:115

**Rangos por prefijo de clase:**
.home-alarm:50-54 · .home-birthday:64-79 · .home-monitoring:118-125 · .home-pending:21-97 · .home-popup:5-104 · .home-reminder:14-117 · .home-task:95-95 · .home-tasks:84-87 · .home-warn:101-111

### css/source/invoices.css  _(150 líneas)_

**Secciones:**

- The two agenda links share their label, width and button style.:1
- v674: el error es una tarjeta con símbolo, como los avisos de Home, no una línea de texto rojo.:41
- Revisar jornadas y cálculo antes de las acciones; caben juntos en móvil.:104

**Rangos por prefijo de clase:**
.dispatch-icon:149-149 · .home-invoice:6-9 · .home-schedule:8-8 · .home-sync:11-46 · .hours-control:3-47 · .hours-export:91-102 · .invoice-action:116-116 · .invoice-actions:62-62 · .invoice-body:51-51 · .invoice-calculation:118-130 · .invoice-card:53-55 · .invoice-config:60-135 · .invoice-confirm:67-67 · .invoice-day:66-66 · .invoice-days:139-145 · .invoice-document:75-75 · .invoice-equals:125-125 · .invoice-error:68-68 · .invoice-eye:87-88 · .invoice-field:57-57 · .invoice-fields:56-78 · .invoice-filename:69-69 · .invoice-kairo:109-148 · .invoice-line:121-124 · .invoice-mail:131-131 · .invoice-money:126-126 · .invoice-month:52-136 · .invoice-note:58-58 · .invoice-send:106-108 · .invoice-sheet:49-115 · .invoice-status:59-59 · .invoice-summary:85-86 · .invoice-tool:132-134 · .invoice-totals:61-138

### css/source/home-status.css  _(91 líneas)_

**Secciones:**

- R8: the two Home panels share spacing, status colors and action geometry.:1
- v566: Acciones se integra con el verde de la semana enviada o programada.:60
- Semanas en duda (v576): ámbar con parpadeo suave y días dudosos con contorno.:63
- Avisos del mes en una bandeja, separados de las semanas (v596).:86

**Rangos por prefijo de clase:**
.home-alerts:87-87 · .home-invoice:34-53 · .home-panel:2-50 · .home-pending:27-32 · .home-rule:37-38 · .home-section:88-88 · .home-status:21-21 · .home-submission:22-54 · .home-week:58-85 · .home-weeks:89-90 · .week-actions:57-80 · .week-card:67-70 · .week-doubt:65-75 · .week-header:64-64

### css/source/invoices-calendar.css  _(29 líneas)_

**Secciones:**


**Rangos por prefijo de clase:**
.invoice-calendar:1-27 · .invoice-month:24-26

### css/source/form-fields.css  _(48 líneas)_

**Secciones:**

- v599: formulario de evento abierto desde Calendario 1 mes, en su verde.:12
- v632: Orden de planes en el naranja de Plan/Quedada; Filtrar eventos en el verde de Eventos.:13
- Número que se escribe (Duración): valor centrado con su unidad.:35
- Rutinas: lo elegido y Guardar van en el tono de su pestaña.:42
- v603: Confirmar (elegir día) también en el tono de Rutinas.:44

**Rangos por prefijo de clase:**
.bd-form:9-9 · .ev-detail:11-11 · .pick-field:26-40 · .pick-unit:37-39

### css/source/theme-cream.css  _(88 líneas)_

**Secciones:**

- Bordes suaves en reposo; el color completo identifica la selección.:84

**Rangos por prefijo de clase:**


### css/tasks.css  _(101 líneas)_

**Secciones:**

- Tareas globales: estilos aislados de calendarios y pestañas existentes.:1
- Tarjetas pastel y arrastre con hueco visible.:85

**Rangos por prefijo de clase:**
.home-popup:79-79 · .task-actions:60-63 · .task-colors:91-93 · .task-content:45-47 · .task-date:52-53 · .task-done:48-49 · .task-drag:96-97 · .task-drop:65-66 · .task-editor:57-59 · .task-grip:54-95 · .task-linked:94-94 · .task-more:56-56 · .task-moving:64-64 · .task-row:43-90 · .task-title:46-46 · .tasks-add:38-41 · .tasks-count:17-17 · .tasks-day:50-51 · .tasks-docked:18-19 · .tasks-dragging:98-99 · .tasks-drop:11-15 · .tasks-empty:75-77 · .tasks-fab:4-16 · .tasks-footer:67-69 · .tasks-header:26-31 · .tasks-heading:27-28 · .tasks-list:42-42 · .tasks-move:70-74 · .tasks-open:2-3 · .tasks-overlay:20-40 · .tasks-reminder:80-81 · .tasks-reminders:32-32 · .tasks-sheet:23-25 · .tasks-status:78-78 · .tasks-tabs:34-37

### css/household.css  _(119 líneas)_

**Secciones:**

- Vivienda: lectura con contraste, cifras principales y detalle secundario.:1
- Pares de precios: cifra neta principal, importe con impuestos secundario.:61

**Rangos por prefijo de clase:**
.energy-pair:63-69 · .energy-price:62-70 · .household-active:100-100 · .household-analysis:56-56 · .household-balance:29-32 · .household-body:6-118 · .household-card:15-42 · .household-dates:24-24 · .household-detail:55-98 · .household-empty:54-54 · .household-equivalent:35-39 · .household-eyebrow:18-18 · .household-gas:50-115 · .household-header:5-5 · .household-history:43-46 · .household-investment:12-14 · .household-luz:49-49 · .household-metrics:25-25 · .household-mortgage:16-16 · .household-ok:40-40 · .household-payment:21-23 · .household-price:71-71 · .household-progress:33-34 · .household-rate:81-86 · .household-section:47-47 · .household-status:20-20 · .household-summary:10-10 · .household-tax:72-73 · .household-utilities:48-48 · .household-utility:53-53 · .household-value:26-28

### css/electricity-comparator.css  _(77 líneas)_

**Secciones:**

- Solo el comparador eléctrico: no altera pestañas ni formularios compartidos.:1

**Rangos por prefijo de clase:**
.electric-add:72-72 · .electric-card:20-71 · .electric-cards:19-19 · .electric-check:31-31 · .electric-company:34-34 · .electric-comparator:2-73 · .electric-current:6-8 · .electric-field:54-55 · .electric-fields:70-70 · .electric-fold:27-27 · .electric-identity:33-33 · .electric-input:56-58 · .electric-link:9-9 · .electric-modes:41-43 · .electric-period:46-48 · .electric-power:53-53 · .electric-reference:63-63 · .electric-remove:18-18 · .electric-results:74-76 · .electric-scenario:15-17 · .electric-scenarios:10-10 · .electric-section:11-13 · .electric-source:35-40 · .electric-tax:59-62 · .electric-usage:64-69 · .electric-weight:51-52 · .electric-weighted:49-50

### css/finance-views.css  _(69 líneas)_

**Secciones:**

- Contenido financiero. No modifica la navegación ni las subpestañas globales.:1

**Rangos por prefijo de clase:**
.econ-rate:10-14 · .econ-stats:7-7 · .econ-summary:3-64 · .study-company:20-20 · .study-mortgage:50-53 · .study-rate:40-49 · .study-workspace:15-67

### css/personal-periods.css  _(34 líneas)_

**Secciones:**

- Partidas simples y por tramos: misma fila y misma jerarquía visual.:1

**Rangos por prefijo de clase:**
.fiscal-year:23-23 · .personal-amount:8-11 · .personal-average:18-18 · .personal-fold:24-25 · .personal-frequency:32-32 · .personal-gear:5-5 · .personal-item:3-22 · .personal-period:14-33

