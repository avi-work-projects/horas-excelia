# CODEMAP — índice de símbolos

> Generado por `node tools/codemap.js`. **Regenerar tras cambios grandes.**
> Formato: `nombre:línea`. Para leer solo lo necesario: localiza el símbolo aquí
> con grep y abre ese fichero con `offset`/`limit` alrededor de la línea.

## JavaScript

### js/alarm-panel.js  _(42 líneas)_
**Estado global:** ALARM_PANEL_ANCHOR:3 · ALARM_PANEL_BACK:4 · ALARM_PANEL_PREPARE:5

**Funciones:** closeAlarmPanel:7 · positionAlarmPanel:17 · toggleAlarmPanel:20 · initAlarmPanel:31

### js/alarms.js  _(61 líneas)_
**Estado global:** ALARMS_SK:8 · ALARM_REQUESTS:9 · ALARMS:10

**Funciones:** saveAlarms:18 · addAlarm:24 · removeAlarm:31 · isAlarmPast:36 · nextAlarmTime:44 · requestMacroAlarm:50 · settled:54

### js/birthdays-bind.js  _(357 líneas)_
**Funciones:** bindBdayFormEvents:1 · openBday:49 · closeBday:53 · refreshBday:54 · applyBdaySearch:58 · bindBdayEvents:93 (!208) · updateListOffset:99 · _bdResetScroll:139 · _bdScrollToToday:141 · bindBdayUpcoming:301 · bdayPanelHost:341 · openBdayCalendarDay:348 · close:349

### js/birthdays-groups.js  _(95 líneas)_
**Estado global:** BDAY_GROUP_DEFAULTS:2 · BDAY_GROUP_FILTER:3 · BDAY_EDIT_GROUP:4 · BDAY_GROUP_PENDING:5 · BDAY_SHOW_GROUPS:6

**Funciones:** bdayNormalizeGroup:7 · bdayGroups:14 · bdayGroupCatalog:15 · bdayGroupHue:17 · bdayGroupTags:18 · bdayGroupMatch:19 · bdayGroupChips:20 · renderBdayGroupTools:21 · bdayGroupFilterLabel:29 · renderBdayGroupPickerFields:30 · renderBdayGroupFields:31 · renderBdayPersonGroups:32 · bindBdayCategoryButton:33 · openBdayCategoryPicker:37 · close:38 · bdayReadGroupFields:45 · updateBdayGroupStatus:46 · bindBdayGroupTools:57 · bdaySaveGroupDraft:64 · cancelBdayGroupEdit:70 · openBdayGroupEdit:71 · close:72 · bindBdayGroupEdit:81 · toggleBdayGroupPerson:89

### js/birthdays-panels.js  _(370 líneas)_
**Funciones:** bdaySwitchPanel:1 · renderBdayNameVip:6 · updateBdayNameVip:7 · renderBdayVipToggle:8 · renderBdayDetail:9 · renderBdayAlarmPanel:27 · fmtDate:39 · openBdayAlarm:94 · back:99 · _bdRefreshBoth:103 · closeBdayAlarm:108 · bindBdayAlarmEvents:110 (!147) · fmtD:229 · rememberDay:232 · onOk:233 · onErr:234 · renderBdayForm:257 · openBdayDetail:285 · savePerson:289 · closeBdayDetail:305 · openBdayForm:308 · back:309 · closeBdayForm:318 · deleteBdayPerson:322 · persist:325 · bindBdayDateFields:328 · update:330 · openBdayDatePicker:342 · close:343 · index:359 · mark:360 · select:361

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

### js/bodas-class-form.js  _(348 líneas)_
**Estado global:** BODA_FORM:1 · BODA_TIME_H:225

**Funciones:** openBodaClaseForm:2 · bodaDuplicarClase:24 · _bodaFormRender:33 (!140) · closeBodaClaseForm:173 · openBodaCouplePicker:180 · row:191 · apply:208 · closeBodaCouplePicker:222 · openBodaTimePicker:228 (!84) · drum:237 · setDrum:260 · mark:268 · drumVal:272 · readManual:292 · closeBodaTimePicker:312 · openBodaDurationPicker:316 · close:321 · bodaTeachersLabel:326 · openBodaTeachersPicker:329 · close:335

### js/bodas-config.js  _(174 líneas)_
**Estado global:** BODA_CONFIG_SK:2 · BODA_CONFIG:3

**Funciones:** bodaLoadConfig:4 · bodaApplyConfig:15 · saveBodaConfig:24 · validateBodaConfig:25 · importBodaConfig:42 · bodaPackOf:58 · bodaDuration:59 · bodaDefaultDuration:60 · bodaDurationOf:61 · bodaConfigUsed:62 · bodaSetCatalogItem:66 · bodaDeleteCatalogItem:75 · bodaTaken:80 · bodaPackStats:85 · bodaTeacherName:97 · bodaTeacherCount:98 · bodaTeacherStats:99 · renderBodaPackStats:105 · renderBodaConfig:123 · openBodaConfig:142 · bindBodaConfig:143 · openBodaCatalogForm:152

### js/bodas-stats-history.js  _(108 líneas)_
**Funciones:** bodaMonthSeries:8 · bodaWeekSeries:24 · bodaStatsRecords:40 · best:44 · bodaFmtRate:61 · renderBodaRecords:62 · bodaScrollBarChart:75 · renderBodaHistoryCharts:95 · bindBodaHistoryCharts:102

### js/bodas-stats-insights.js  _(118 líneas)_
**Estado global:** BODA_STATS_YEAR:4 · DAYS:102

**Funciones:** bodaStatsYears:6 · bodaStatsInYear:12 · bodaStatsCouples:13 · renderBodaYearPicker:18 · bodaComplianceStats:32 · bodaLeadStats:42 · bodaSumRow:55 · bodaSumPart:59 · renderBodaSummary:62 · n:65 · renderBodaSeason:82 · bodaHeatData:89 · renderBodaHeatmap:99

### js/bodas.js  _(692 líneas)_
**Estado global:** BODAS_SK:13 · BODA_COUPLES:14 · BODA_PLACE_LIST:25 · BODA_PLACE_DEFAULT:31 · BODA_PLACE_NONE:34 · BODA_PLACE_SHORT:35 · BODA_PLACE_DESC:36 · BODA_PLACE_EMOJI:38 · BODA_WHITE:55 · BODA_SLOTS:56 · BODA_NO_TIME_COLOR:62 · BODA_NO_COUPLE_COLOR:63 · BODA_DEFAULT_TIME:64 · BODA_PALETTE:67 · BODA_CLOSED_SK:235 · BODA_CLOSED:236 · BODA_PENDING:255 · BODA_SUBTAB:297 · BODA_CLASS_MODE:298 · BODA_CLASES_SEARCH:299 · BODA_HIDE_PAST:300 · BODA_HIDE_CLOSED:301 · BODA_CARD_OPEN:302 · BODA_PAREJAS_SEARCH:303 · BODA_PAREJAS_SORT:305 · BODA_PAREJAS_CLASSES:306 · BODA_PAREJAS_FILTER:307 · BODA_CAL_DAY:308 · BODA_CAL_HL:309 · BODA_CAL_YEAR:310 · BODA_CAL_MONTH:311 · BODA_PAREJAS_SORTS:470

**Funciones:** saveBodas:18 · bodaPlaceEmoji:39 · bodaPlaceOf:43 · bodaPlaceLabel:48 · bodaNextColor:69 · bodaCouple:77 · bodaSlot:81 · bodaSlotColors:91 · bodaMarkFor:96 · evBodaSvg:102 · bodaClasses:119 · bodaPrimeraClase:123 · bodaClassesOfCouple:127 · bodaEsUltimoEnsayo:131 · bodaUltimoEnsayoHtml:137 · bodaFreeClasses:140 · bodaClaseById:143 · bodaSortClasses:147 · bodaClassesOnDay:154 · bodaNewClass:157 · bodaNormalizeClasses:172 · bodaPlaceForNewOn:209 · bodaDayFull:214 · bodaBulkCreate:218 · bodaProgress:229 · saveBodaClosed:240 · bodaIsClosed:241 · bodaReopenDay:242 · bodaToggleClosed:246 · bodaPendingCount:256 · bodaEff:258 · bodaSetPending:267 · bodaPendingApply:271 · bodaPendingDiscard:294 · _bodaLegendHtml:314 · _renderBodaCalendario:325 (!108) · _renderBodasBody:433 · _bodaCmpFecha:463 · bodaFaltaUrgente:473 · bodaFaltaHtml:478 · bodaUrgentCouples:482 · _renderBodaParejas:486 (!84) · _bodaFmt:570 · bodaClassRoHtml:572 · _bodaFmtCorto:586 · _renderBodaClases:593 (!99)

### js/core.js  _(852 líneas)_
**Estado global:** APP_VERSION:6 · SWIPE_ACTIVE_STOP:22 · NAV_BACK:120 · THEME_STORAGE_KEY:123 · THEME:124 · THEME_LABELS:130 · THEME_META:131 · THEME_SEQUENCE:132 · ACTION_STYLE_KEY:148 · ACTION_STYLE:149 · ECON_YEAR_CONFIG:167 · MN_SHORT:169 · DN5:516 · FESTIVOS_ANIO:716 · HOURS_WEEK_UNLOCKED:726 · NAV_SWITCH_TIMER:833

**Funciones:** normalizeMacroBase:9 · addSwipe:23 · startedInScrollX:30 · startedInPanel:43 · addLongPress:85 · start:89 · move:103 · end:106 · applyTheme:133 · cycleTheme:140 · applyActionStyle:150 · updateThemeBtn:156 · load:174 · save:186 · loadEconYear:191 · saveEconYear:210 · fakeTrans:220 · simpleBarChart:237 · hBarRows:261 · shareOrDownload:278 · fallback:285 · download:286 · dispatchIcon:316 · homeScheduleLabel:317 · renderDocumentIcon:318 · menuTitle:320 · escHtml:326 · mkey:331 · getMonthH:332 · defH:338 · dayH:339 · dayT:340 · dk:341 · fd:342 · ad:343 · fh:344 · fhP:345 · isToday:346 · isPast:347 · wn:348 · weeks:351 · homeSubmissionStatus:365 · renderHomeSubmissionStatus:379 · getWD:399 · _toastReset:415 · _toastBindSwipe:425 · end:450 · showToast:468 · sendEmail:495 · editPencilHtml:498 · eyeIconHtml:500 · prohibitionIconHtml:501 · sendManualEmail:502 · buildMailtoBody:515 · render:537 · replaceIfChanged:558 · buildHomeCalendar:566 · openSheet:615 · closeSheet:634 · selectType:640 · contarVacaciones:675 · confirmarCupoVacaciones:688 · contarFestivos:704 · confirmarCupoFestivos:717 · _panelBorrarLuego:747 · _panelCancelarBorrado:758 · abrirPanel:760 · engancharFondo:781 · abrirUnaVez:799 · cerrarPanel:805 · renderNavBar:816 · bindNavBar:823 · navigateMain:835 · open:846

### js/csv-sync.js  _(40 líneas)_
**Estado global:** CSV_EXPORT_KEY:2 · CSV_WARNED:3

**Funciones:** csvYearContent:4 · csvExportRecords:15 · csvRecordExport:18 · csvPendingWarnings:23 · csvCheckChanges:32

### js/data-integrity.js  _(193 líneas)_
**Estado global:** STORAGE_ERROR:2 · MAIL_CFG_SK:139

**Funciones:** fail:5 · validIsoDate:21 · validateImport:25 (!106) · visit:27 · hour:88 · days:89 · schedule:90 · validBirthday:131 · prepareImportRelations:132 · loadMailConfig:140 · saveMailConfig:143 · birthdayValidation:146 · rutLimitExceeded:151 · legacy:182

### js/economics-analisis.js  _(797 líneas)_
**Estado global:** ANALISIS_SUB:6 · ANALISIS_SORT:7 · ANALISIS_FILTER_TEXT:8 · ANALISIS_FILTER_CAT:9 · ANALISIS_CAT_MODE:10 · ANALISIS_DET_MODE:11 · ANALISIS_RES_MODE:12 · ANALISIS_SEG_NORMAL:15

**Funciones:** renderEconAnalisis:17 · _renderAnalisisGastos:32 (!250) · _triDonut:282 · _renderAnalisisHipoteca:304 (!119) · _ahRow:423 · _donutChart:428 · _balanceEvolutionChart:444 · xPos:477 · yPos:478 · _renderSubrogacionAnalysis:512 (!152) · _analisisCard:664 · _analisisHBar:672 · _mortgageDiffChart:692 · xPos:712 · yPos:713 · bindEconAnalisisEvents:762 · _reRenderKeepScroll:769

### js/economics-comp.js  _(250 líneas)_
**Estado global:** ECON_COMP_SK:5 · ECON_SCENARIOS:6 · ECON_COMP_ACCUM:10 · ECON_COMP_DIFF:11 · ECON_COMP_COLORS:12 · SC_LABELS:13 · ECON_COMP_CALC:14 · ECON_SC_TYPES:79

**Funciones:** _salaryMonths:17 · loadEconComp:23 · saveEconComp:29 · econLineChart:35 · xPos:50 · yPos:51 · econScType:85 · renderEconComp:89 (!97) · bindEconCompEvents:186

### js/economics-estudio.js  _(570 líneas)_
**Estado global:** ESTUDIO_HIP_ALTS:33 · ESTUDIO_HIP_CALC:34 · ESTUDIO_GAS_SCENARIOS:228 · ESTUDIO_GAS_CALC:229 · ESTUDIO_GAS_IVA:230 · ESTUDIO_ELECT_SCENARIOS:318 · ESTUDIO_ELECT_CALC:319 · ESTUDIO_ELECT_IVA:320 · ESTUDIO_ELECT_TAX:321

**Funciones:** renderEconEstudio:6 · _defaultVinc:29 · _defaultHipAlt:30 · _renderEstudioHipotecaComp:36 (!95) · bindEconEstudioEvents:131 · _estudioReRender:144 · _bindEstudioHipoteca:149 · _readEstHipAltAt:199 · _readEstHipVincAt:210 · _calcGasCost:232 · _currentGasTariff:233 · _renderEstudioGasComp:241 · _renderGasCompCard:288 · _calcElectCost:323 · _currentElectTariff:324 · _renderEstudioElectComp:329 · _renderMultiScenarioResult:332 · _bindEstudioGas:400 · _bindEstudioElect:431 · _bindScenarios:433 · _readScenarios:452 · _bindCompFields:461 · _saveCompFields:496 · renderEstudioContent:512 · openEstudio:526 · closeEstudio:536 · reRenderEstudio:541 · bindEstudioEvents:549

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

### js/economics-fiscal.js  _(435 líneas)_
**Estado global:** GROUP_CASA_DESP:298 · GROUP_UTIL_DESP:299

**Funciones:** renderFiscalContent:8 · _renderYearSelector:38 · _renderCopyYearBtn:47 · _personalListHtml:70 · _personalTripFilter:73 · _personalTotal:82 · _personalTotalWeekly:86 · renderFiscalTabPersonal:90 · renderFiscalTabIrpf:131 · renderFiscalTabGastosDesg:178 · renderComprasList:209 · renderFiscalTabIrpfDeduc:258 · renderFiscalTabDesgrav:272 · renderDesgravDespachoInfo:294 · _dedCard:335 · renderDesgravList:370

### js/economics-gastos.js  _(701 líneas)_
**Estado global:** GASTOS_TOGGLES_SK:5 · GASTOS_TOGGLES:6 · GROUP_SEMIOBL:96 · GROUP_CASA:97 · GROUP_OTROS_IMP:98 · GROUP_S:472 · GROUP_C:473 · GROUP_S2:571 · GROUP_C2:572

**Funciones:** loadGastosToggles:8 · saveGastosToggles:14 · isTglOn:17 · computeDisponible:22 · renderEconGastos:45 (!155) · _gastosGroup:100 · renderResultadoDeclaracion:200 (!113) · _renderDesgloseAhorroPartida:313 · renderIrpfBreakdown:384 · _renderIrpfTramos:431 · renderIncomeDistrib:457 · pctOf:460 · distRow:461 · grpLbl:497 · _sectorPath:529 · _donutSummaryHtml:537 · renderIncomeDonut:566 · _bindDonutClick:637 · gastosCascRow:658 · gastosResultRow:675 · bindEconGastosEvents:682

### js/economics-helpers.js  _(68 líneas)_
**Funciones:** _fmtMiles:8 · _hipMoney:14 · _hipNum:19 · _hipDate:24 · _hipText:28 · _hipVinc:32 · _hipVincSum:46 · _hipRO:62 · _hipROmoney:65

### js/economics-sim.js  _(180 líneas)_
**Estado global:** SIM_TARGET:5 · SIM_PERIOD:6 · SIM_NET_MODE:7

**Funciones:** _simComputeAll:10 · _inverseSalary:48 · renderEconSim:62 (!81) · bindEconSimEvents:143

### js/economics.js  _(690 líneas)_
**Estado global:** ECON_YEAR:5 · ECON_VIEW:6 · ECON_RESUMEN_MODE:7 · ECON_RATE_MODE:8 · ECON_MULTI_RATE:9 · ECON_TARIFF_OPEN:10 · ECON_RATE_PERIODS:11 · ECON_ESTUDIO_SUB:15 · ESTUDIO_YEAR:16

**Funciones:** computeSalaryNet:24 · fc:42 · fcPlain:47 · _rateForDate:57 · _buildDatePeriods:72 · computeEconEx:86 · econBarChart:145 · _fmtDateEs:173 · _prevDate:178 · _ensureDatePeriods:185 · _renderRateInputs:202 · _econCard:219 · _econCards7:225 · f:227 · _getMultiRateOpts:242 · renderEconResumen:246 (!194) · renderEconContent:440 · openEcon:465 · closeEcon:482 · reRenderEcon:487 · bindEconEvents:499 · bindEconResumenEvents:537 (!153)

### js/electricity-comparator-inputs.js  _(113 líneas)_
**Estado global:** ELECTRIC_COMPARISON_COLORS:2 · ELECTRIC_COMPARISON_COLLAPSED:3

**Funciones:** electricComparisonTaxes:4 · electricComparisonApplied:8 · electricInputValue:12 · electricFixedDay:18 · electricInputField:19 · electricUsageYear:23 · electricInitialScenarios:28 · electricWeightWarning:33 · electricFoldCard:39 · electricUsageYears:45 · bindElectricComparisonCard:50 · validate:52 · save:57 · bindElectricityComparison:89 · refresh:93

### js/electricity-comparator.js  _(85 líneas)_
**Funciones:** energyHistoricalTariffs:2 · electricComparisonTariff:9 · electricHistoricalCopy:16 · electricModesHtml:24 · electricTariffFieldsHtml:28 · electricComparisonCard:46 · electricConsumptionScenariosHtml:55 · electricUsageYearsHtml:63 · renderElectricityComparison:69 · _renderElectricityComparison:72

### js/energy-analysis-bind.js  _(61 líneas)_
**Funciones:** bindEnergyAnalysis:2 · refresh:5 · year:8 · tab:11 · energyBindSwipe:32 · cancel:57

### js/energy-analysis-view.js  _(111 líneas)_
**Estado global:** ENERGY_ANALYSIS_TAB:2 · ENERGY_ANALYSIS_YEAR:3 · ENERGY_SUMMARY_TOTAL:4 · ENERGY_ANALYSIS_KIND:5 · ENERGY_RETURN:6 · ENERGY_ANALYSIS_TABS:7

**Funciones:** energyAnalysisHtml:8 · _energyAnalysisHtml:11 · energyConsumptionHtml:27 · energyCostsHtml:35 · energyTariffsHtml:61 · energyScenarioOptions:86 · energyComparisonHtml:90 · energyArchiveHtml:98 · closeEnergyAnalysis:103 · openEnergyAnalysis:104 · energyRefreshAnalysis:110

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

### js/events-bind.js  _(684 líneas)_
**Estado global:** EV_RENDER_DAY:7 · EV_MONTH_TITLE_OBSERVER:449

**Funciones:** refreshCalendarDate:8 · initCalendarDateRefresh:14 · resume:16 · _switchEvView:28 · openEvents:46 · closeEvents:56 · openEventsAt:63 · refreshEvents:70 · bindEvYearHeader:91 · setYear:95 · bindEvEvents:108 · _bindEvNav:118 (!202) · _scrollWeekToMonth:127 · _scrollWeekToToday:174 · doScroll:184 · _bindEvCal:320 (!93) · evLayoutWeekTitles:413 · evLayoutMonthDayTitles:437 · _bindEvMonthDayTitles:450 · layout:454 · _bindEvWeekTitleBackground:462 · update:468 · schedule:469 · evFilterCategories:474 · evFilterCategoryFor:483 · evListFilterLabel:484 · evListFilterMatches:492 · evToggleListFilter:498 · openEvTypeFilter:510 · isSelected:512 · option:513 · close:522 · paint:525 · _bindEvListas:529 (!122) · apply:639 · _bindEvGestos:651 · _evSwipeUpcoming:664 · _evSwipeBodas:671 · _evSwipeRutinas:678

### js/events-cal.js  _(391 líneas)_
**Estado global:** DN7:31

**Funciones:** _renderEvCalMonth:14 (!169) · _renderEvMonthCard:183 (!162) · _renderEvAnnual:345 · _renderEvQuad:354 · _evMonthRemainingOutline:376 · renderEvCalMonth:388 · renderEvAnnual:389 · renderEvQuad:390

### js/events-calendar-export.js  _(230 líneas)_
**Estado global:** EV_CAL_EXPORT:3 · EV_ICS_KEY:4 · EV_ICS_UPPER_KEY:5 · EV_ICS_NOTES_KEY:6 · EV_ICS_AUTHOR_KEY:7

**Funciones:** evIcsAuthor:8 · evIcsDescription:9 · evIcsText:14 · evIcsFold:17 · evIcsNextDay:26 · evIcsCandidates:27 · evIcsFile:47 · evIcsRecords:74 · evIcsMergeRecords:77 · evIcsRoutineRows:83 · evIcsRoutineCurrent:93 · evIcsRememberedRows:97 · evIcsPrepare:114 · evIcsExportRows:131 · evIcsExportStatus:134 · evIcsFilterRows:140 · renderEvCalendarExport:145 · openEvCalendarExport:160 · close:163 · find:166 · count:167 · filters:176 · list:182 · dates:198

### js/events-carousel.js  _(60 líneas)_
**Funciones:** bindEvCarouselDrag:2 · preview:6 · position:15 · clear:20 · finish:24

### js/events-detail.js  _(647 líneas)_
**Funciones:** openEvDeleteSheet:7 · closeEvDeleteSheet:37 · evDetailTitleColor:40 · renderEvDetailAlarm:49 · evDetailDateText:55 · renderEvLargeFacts:56 · renderEvDetail:70 (!147) · fd2:74 · _fila:167 · evDayCarItems:217 · evCarGo:230 · _evCarShow:238 · openEvDayCarousel:246 · closeEvDayCarousel:254 · openEvDetail:261 (!155) · repaintRoutine:295 · repintar:312 · closeEvDetail:416 · renderEvAlarmPanel:419 · fd2:421 · openEvAlarm:489 · closeEvAlarm:500 · openBdayAlarmFromEvents:509 · bindEvAlarmEvents:514 (!133) · _syncPre:555 · fmtD:585

### js/events-form-controls.js  _(91 líneas)_
**Funciones:** _evFormEl:2 · _evFormAll:3 · _evFormKind:4 · _evFormColor:5 · _evFormSuggestTitle:9 · _evFormTypeUI:14 · _bindEvFormTypes:24 · _bindEvFormCategories:43 · _evFormShapePreviews:58 · _bindEvFormAppearance:61 · _evFormTravelUI:78 · _bindEvFormDetails:84

### js/events-form-save.js  _(125 líneas)_
**Funciones:** _evFormRead:2 · _evFormReadDetails:39 · _evFormSaveBodas:63 · _evFormCommit:91 · _evFormDelete:107 · _bindEvFormActions:118

### js/events-form-schedule.js  _(91 líneas)_
**Funciones:** evFormLegacyDays:2 · evFormDateLabel:5 · evFormScheduleControl:6 · renderEvFormLead:9 · renderEvKindSymbols:23 · _evFormUpdateHeading:31 · _evFormScheduleState:35 · syncEvFormTravelTimes:58 · bindEvFormSchedule:65 · bindEvFormTravelTimes:73 · fromTravel:77 · bindEvFormMultiday:82

### js/events-form.js  _(218 líneas)_
**Funciones:** evPuntualDays:6 · _renderEvTypeSwatches:15 · _renderEvTypeButton:29 · evAdmiteRepeticion:47 · renderEvForm:48 (!124) · openEvForm:172 · closeEvForm:195 · evSuggestedTitle:203 · bindEvFormEvents:207

### js/events-management.js  _(33 líneas)_
**Funciones:** evPaymentCoinsSvg:1 · evTaxBuildingSvg:2 · evUtilityHomeSvg:3 · evManagementShapeInner:5 · evManagementCheckable:18 · evManagementDate:19 · evManagementDone:20 · evManagementCheckHtml:21 · bindEvManagementCheck:26

### js/events-order.js  _(85 líneas)_
**Estado global:** EV_PLAN_ORDER_KEY:2 · EV_PLAN_ORDER_DRAFT:3 · EV_PLAN_ORDER_CACHE:4 · EV_PLAN_ORDER_STOP:5

**Funciones:** renderEvPlanOrderButton:6 · evPlanOrderDefaults:7 · validateEvPlanOrder:11 · evPlanOrderData:20 · evPlanReferenceTime:28 · evCompareOrder:32 · evPlanOrderPosition:42 · minutes:43 · closeEvPlanOrder:53 · evPlanOrderReorder:54 · openEvPlanOrder:64 · renderEvPlanOrder:65

### js/events-picker-color.js  _(424 líneas)_
**Estado global:** EV_COLOR_GRID:6 · EV_COLOR_TYPES:25 · EV_MANAGEMENT_SUBTYPES:42 · EV_PLAN_SUBTYPES:43 · EV_KINDS:50 · EV_TYPE_COLORS:55 · EV_FREE_COLOR:110 · EV_FREE_SHAPE:111 · EV_OTHER_FIXED_COLORS:113 · EV_FREE_DATES:117 · EV_BAR_SIZES:120 · EV_FREE_BARSIZE:121 · EV_DOT_SOLID:125 · EV_SHAPE_BW:154

**Funciones:** evPlanType:45 · evIsManagement:46 · evIsPlan:47 · evIsRomantic:48 · evFixedSymbol:49 · evOtherShapeColor:114 · evBarSize:126 · evBarSizeCls:134 · evTypeKey:135 · evTypeColor:136 · getEvKind:139 · evPlanShapeInner:155 · evHeartShapeInner:184 · evIsBirthdayPlan:189 · evPlanBadge:190 · evBirthdayBadgeSvg:191 · evRomanticBadgeSvg:195 · evShapeSvg:198 (!89) · evMorePlusSvg:287 · evTravelColor:296 · getEvType:302 · isEvBarAlways:314 · isEvMultiDayPlan:316 · getEvDisplayColor:318 · renderColorRow:343 · _renderColorPicker:349 · _bindColorPicker:372 · updatePreview:382

### js/events-picker-date.js  _(103 líneas)_
**Estado global:** MNS:12

**Funciones:** openOtrosDatePicker:7 (!96) · _evDk:13 · _count:14 · _render:15 · _attach:56 · _rerender:87 · _close:93

### js/events-plan-picker.js  _(119 líneas)_
**Estado global:** EV_PLAN_PICK:2 · EV_QUICK_PLANS:3 · EV_PICKER_GROUPS:4 · EV_CULTURE_OPTIONS:107

**Funciones:** evPickerHas:8 · evPickerMoreIcon:9 · evQuickSelection:10 · renderEvQuickPlans:13 · evFormBadge:21 · renderEvPlanFlags:22 · paintEvRomanticSymbols:28 · bindEvPlanFlags:35 · sync:37 · bindEvRomanticField:45 · updateEvQuickPlan:50 · evFormRenderTypes:55 · renderEvPlanOptions:62 · closeEvPlanPicker:69 · evPlanPickerKey:75 · openEvPlanPicker:78 · renderEvCultureFields:108 · bindEvCultureFields:112

### js/events-render.js  _(652 líneas)_
**Estado global:** EV_LIST_TYPES:223

**Funciones:** renderEvListItem:11 · fd2:15 · evUpcomingCompare:44 · renderEvUpcoming:47 (!177) · fd2:54 · renderEvItem:55 · renderEvPanel:106 · occurrenceKey:133 · evListInYear:224 · renderEvByTypes:239 · coincide:259 · renderEvMonthsView:304 · _evWeekLanes:315 · assign:318 · evWeekTravelRow:333 · renderEvWeek:353 (!133) · hexA:357 · renderEvYearHeader:486 · renderEvContent:496 (!156)

### js/events-routines.js  _(63 líneas)_
**Funciones:** evActiveRoutines:2 · evRoutineChoice:6 · renderEvRoutineChoices:9 · bindEvRoutineChoices:13 · choose:14 · close:21 · rutPlanFixedSession:27 · openEvRoutineSession:46 · week:49

### js/events-statistics.js  _(58 líneas)_
**Estado global:** EV_STATS_YEAR:2 · EV_STATS_LAST_YEAR:3 · EV_STATS_PERIOD:4

**Funciones:** evStatsGroup:5 · computeEventStatistics:9 · count:31 · renderEventStatistics:35 · bindEventStatistics:52

### js/events-tax-model.js  _(28 líneas)_
**Estado global:** EV_TAX_MODELS:2

**Funciones:** evTaxTitle:3 · renderEvTaxFields:4 · evFormTaxCode:8 · bindEvTaxFields:9 · change:11 · close:18

### js/events.js  _(887 líneas)_
**Estado global:** EV_STORAGE_KEY:5 · EV_YEAR:6 · EV_MONTH:7 · EV_LIST_YEAR:8 · EV_LIST_LAST_YEAR:9 · EV_VIEW_STATE:13 · EV_SCROLL_RESET:18 · EV_VIEW:19 · EV_EDIT:20 · EV_EDIT_DS:21 · EV_FORM_CONTAINER:22 · EV_EDIT_MODE:23 · EV_BRIGHT_PAST:24 · EV_ANNUAL_VIEW:25 · EV_ANNUAL_FILTER_HIDDEN:26 · EV_FILTER_GROUPS:35 · EV_FILTER_SHORT:41 · EV_FILTER_COLOR:43 · EV_FILTER_SEP_AFTER:46 · EV_FILTER_CYCLE:47 · EV_PREV_VIEW:65 · EV_QUAD_YEAR:66 · EV_QUAD_MONTH:67 · EV_TO_SUBTAB:68 · EV_TYPES_FILTER:69 · EV_TYPES_PAST:70 · EV_LIST_SORT:71 · EV_LIST_SEARCH:72 · EV_COLORS:73 · EVENTS:74 · EV_ALARM_SK:103 · EV_ALARMS_SET:104 · EV_NO_RUT:196 · EV_MAX_BAR_DIA:252 · EV_MARK_ORDER:359 · EV_MAX_PUNT_DIA:401 · EV_MAX_RUT_DIA:402 · EV_CAL_CORNER_STACK:405 · EV_MAX_VIP_DIA:407 · EV_CAL_VIP_MAX:408 · EV_UP_SHOW_RUT:410 · EV_UP_SHOW_BODA:411 · EV_BAR_Z:463 · EV_COMPARTE_DIA:467 · EV_MNS:736 · EV_CAR:779 · EV_TRANSPORTES:799 · EV_TRANS_EMOJI:806 · EV_DATE_INDEX:873

**Funciones:** evCycleFilters:48 · evFilterGroup:54 · saveEvents:98 · loadEvAlarms:105 · saveEvAlarms:106 · _findBdayByEvId:107 · isEvAlarmSet:119 · setEvAlarmState:125 · evDk:132 · _evClampDate:141 · eventOccursOn:145 · getEventsOn:189 · evSignature:204 · evMergeIncoming:214 · evMergeMsg:239 · _fmtDayEs:251 · evBarLimitExceeded:253 · evDayLimitExceeded:263 · rutDayCount:299 · hasUpcomingEvent:306 · updateEventsBtn:315 · evDefaultShape:329 · evMarkerHtml:337 · evMorePlusHtml:353 · evMarkPriority:360 · evBodaMinutes:368 · evSortMarks:379 · ev0:380 · evAnnualXsHtml:412 · vipStarSvgHtml:422 · vipIconHtml:431 · evIsoDate:437 · _isVipBdayTooFar:438 · evUpcomingMarkHtml:445 · _evRowOcc:464 · evComparteDia:468 · _evSoloSeRozan:473 · _evTrozosSeRozan:484 · _evAssignRow:492 · evBarTravelTimes:506 · _evMarcarMitades:511 · _evMitadesStyle:531 · evBarZ:538 · _evBarSegments:542 · _evBarBand:568 · _evBarSegmentStyle:574 · _evBarExtent:579 · _evRoundedOutline:590 · near:599 · _evBarMutedColor:619 · _evBarPast:624 · _evSteppedBar:636 · position:649 · _evMonthBarTitle:683 · width:693 · _evMonthBarTitleRepeats:709 · _evAnnualCtx:739 · visible:740 · _evLoadPuentes:758 · _evScheduleRemove:786 · _evCancelRemove:787 · evStartTime:808 · evCompareTime:814 · evEndTime:815 · evTimeLabel:822 · evTramos:829 · evTramoTexto:840 · evMinutosDe:847 · _positionEvBright:857 · withEventDateIndex:874

### js/export-files.js  _(91 líneas)_
**Estado global:** EXPORT_DIRECTORY:3 · EXPORT_DIRECTORY_LABEL:4 · EXPORT_DIRECTORY_READY:5 · EXPORT_NAME_LAST:6

**Funciones:** exportFileName:7 · exportDirectoryStore:15 · initExportDirectory:32 · openExportDirectory:52 · close:54 · status:60 · load:61 · renderExportActionIcon:75 · openExportChoice:79 · close:80 · location:85

### js/history-back.js  _(63 líneas)_
**Estado global:** BACK_GUARD_STATE:8 · BACK_BACKDROPS:10

**Funciones:** backVisible:11 · backTopDialog:12 · backTopBackdrop:14 · backTopFullOverlay:22 · backCloseTop:28 · backOnPop:51 · initHistoryBack:57

### js/home-hours.js  _(51 líneas)_
**Estado global:** HOME_FORMULA_OPEN:3

**Funciones:** homeHourClass:4 · homeMonthHours:5 · renderHomeMonthHours:20 · hours:21 · row:22 · renderHomeMonthSummary:31 · hours:32

### js/home-popup.js  _(255 líneas)_
**Estado global:** HOME_BIRTHDAYS_OPEN:2 · HOME_REMINDER_EDITING:3 · HOME_WARN_ICONS:6

**Funciones:** homeReminderColor:4 · homeWarnHtml:12 · homeAlarmBtnHtml:16 · homeReminderEventText:19 · homeReminderNoteHtml:25 · homeReminderEvents:32 · homeReminderTasksHtml:58 · homeReminderCardHtml:65 · homeReminderGroup:75 · homeReminderPendingHtml:78 · homeReminderLargeHtml:83 · homeReminderBirthdaysHtml:98 · homeMonitoringItems:110 · homeReminderMonitoringHtml:119 · homeReminderItemsHtml:123 · closeHomePopup:137 · homeReminderEdit:143 · homeReminderAlarm:155 · homeReminderRefresh:160 · homeReminderSelectEdit:168 · bindHomeReminderEditing:176 · choose:183 · openHomePopup:197

### js/home-status.js  _(17 líneas)_
**Funciones:** homeStatusIcon:2 · homeActionLabel:15 · homePanelAction:16

### js/home-week-actions.js  _(69 líneas)_
**Estado global:** HOME_WEEK_ACTIONS:2 · HOME_EDIT_CONFIRM_KEY:3

**Funciones:** homeWeekEditState:4 · homeConfirmWeekEdit:9 · homeWeekActionsButton:19 · renderHomeWeekActions:25 · homeDayChangeLabel:51 · homeConfirmDayChange:52 · setHomeDayHours:64

### js/home-week-doubt.js  _(71 líneas)_
**Estado global:** WEEK_DOUBT_KEY:5 · WEEK_DOUBT_DAYS:6

**Funciones:** weekDoubts:7 · weekDoubtAllowed:11 · weekDoubt:12 · weekDoubtClean:13 · saveWeekDoubt:18 · weekDoubtSummary:23 · weekDoubtConfirm:30 · weekDoubtBadgeHtml:36 · closeWeekDoubt:40 · openWeekDoubt:41 · initWeekDoubts:63

### js/home-weeks.js  _(58 líneas)_
**Funciones:** homePeriodMode:2 · homeDueSoon:6 · homeMailState:11 · homeWeekCovered:15 · homeStatusWeeks:16 · homeWeekUnlocked:17 · homeSubmissionWeeks:18 · homePreviousMailMonth:24 · homeSubmissionWarnings:34 · homeWeekSchedule:42

### js/hours-auth.js  _(41 líneas)_
**Estado global:** HOURS_AUTH_RUN:2 · HOURS_AUTH_MESSAGES:3

### js/hours-cache.js  _(88 líneas)_
**Estado global:** HOURS_CACHE_KEY:3 · HOURS_ATTEMPTS:4 · HOURS_CACHE:39

**Funciones:** hoursScopeKeys:5 · hoursCacheRead:9 · hoursCacheRow:32 · hoursCacheSave:40 · hoursCachedWeek:55 · hoursSourceSignature:58 · hoursSettingsSignature:61 · hoursCacheRemember:66 · hoursAccessIssue:74 · hoursCheckMessage:75 · hoursRecordCheck:78 · hoursCacheInvalidate:82

### js/hours-jobs.js  _(68 líneas)_
**Estado global:** HOURS_JOBS_KEY:3 · HOURS_JOBS:7

**Funciones:** hoursJobsRead:4 · hoursJobsSave:8 · hoursAcceptSnapshot:9 · hoursAcceptJobResult:17 · hoursTrackJob:24

### js/hours-kairo.js  _(289 líneas)_
**Estado global:** HOURS_STATUS:3 · HOURS_REQUEST:4 · HOURS_HISTORY_BEFORE:6

**Funciones:** hoursHistorySent:7 · hoursKairoUrl:8 · hoursWeekDays:12 · hoursCivilTime:16 · hoursWeekState:21 · hoursRemoteConfigured:32 · hoursCovered:33 · hoursHasConfirmedMail:34 · hoursWeekBadge:35 · hoursWeekDate:39 · hoursJobRunning:44 · renderHoursAccess:47 · hoursMailSubject:51 · hoursCalendarDays:52 · hoursMailRequest:58 · validateHoursResult:68 · rememberHoursReview:81 · hoursKairoExchange:92 · leave:96 · closed:97 · verifySource:98 · stopWatch:113 · finish:115 · receive:116 · hoursReviewSurface:131 · close:141 · invalidateHoursReview:146 · paintHomeSyncDate:186 · paintHoursStatus:193 · initHoursKairo:259 · closeSync:263 · resume:284

### js/household-summary.js  _(111 líneas)_
**Funciones:** householdMortgagePayment:2 · householdMortgagePeriod:5 · householdValue:18 · householdLoanPayments:19 · renderLoanPayments:29 · householdMortgageCard:38 · date:39 · householdUtilityPrices:54 · householdUtilityCard:86 · householdMortgageAnalysisButton:98 · renderHouseholdSummary:99

### js/household.js  _(39 líneas)_
**Estado global:** HOUSEHOLD_RETURN:3

**Funciones:** householdHost:4 · renderHouseholdContent:5 · openHousehold:8 · closeHousehold:21 · reRenderHousehold:28 · bindHousehold:33 · move:36

### js/import-export.js  _(540 líneas)_
**Funciones:** _lsJson:239 · askImportMode:246 · close:260 · _mergeMap:274 · _mergeList:285 · _sigEvent:295 · _sigCouple:297 · _sigAlarm:298 · _sigGasto:299 · _keyId:301 · _keyBday:302 · _keyGasto:303 · _exportPerYearKeys:309 (!86) · _applyFullImport:395 (!145)

### js/import-preview.js  _(19 líneas)_
**Funciones:** renderImportPreview:2 · add:4

### js/init.js  _(454 líneas)_
**Estado global:** DRUM_ITEM_H:134 · DN_ES:287

**Funciones:** _updateHeaderActive:32 · buildDrumPicker:135 · updateDrumSelected:167 · getDrumValue:172 · checkDrumMinuteWrap:178 · buildAlarmDayBtns:208 · showAlarmPastConfirm:234 · createHeaderAlarm:255 · proceed:275 · aplicarActualizacion:378 · reload:384 · _showUpdateBar:406 · _buscar:441

### js/invoices-calendar.js  _(35 líneas)_
**Funciones:** invoiceCalendarDelivery:2 · renderInvoiceCalendar:12 · paintInvoiceCalendar:32

### js/invoices-export.js  _(36 líneas)_
**Funciones:** invoiceXml:2 · invoiceZip:3 · header:5 · invoiceWorkbook:14 · textCell:15 · numCell:16 · sheet:26

### js/invoices-history.js  _(17 líneas)_
**Funciones:** validateInvoiceMailHistory:2 · homeInvoiceHistoricalFact:13

### js/invoices-home.js  _(138 líneas)_
**Estado global:** INVOICE_HOME_CACHE_KEY:3 · INVOICE_HOME_STATUS:4 · INVOICE_HOME_REQUESTS:5 · INVOICE_HOME_CACHE:22

**Funciones:** validateHomeInvoiceStatus:6 · homeInvoiceCacheRead:13 · homeInvoiceCacheSave:23 · homeInvoiceCheckedAt:24 · homeInvoiceScheduleDate:25 · homePreviousInvoicePeriod:26 · homeInvoiceModel:27 · homeInvoiceRequirement:55 · renderHomeInvoiceStatus:58 · paintHomeInvoiceStatus:82 · initHomeInvoiceStatus:118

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

### js/mobile-connection.js  _(203 líneas)_
**Estado global:** MOBILE_CONNECTION_MODES:2 · KAIRO_VPN_CACHE_KEY:10

**Funciones:** kairoVpnConfirmed:11 · rememberKairoVpn:17 · forgetKairoVpn:21 · done:40 · ensureKairoConnection:47 · cancel:54 · ready:55 · mobileWebhookBase:79 · requestMobileMode:89 · mobileModesHtml:107 · initSettingsConnection:112 · linkedBase:115 · paint:116 · say:117 · openMobileConnection:129 · notify:141 · buttons:147 · schedule:151 · foreground:182 · back:190

### js/monitoring.js  _(142 líneas)_
**Estado global:** MONITORING_TYPE:6 · MONITORING_LEAD_DAYS:7 · MONITORING_SEEN_KEY:8 · MONITORING_WEEK_CAL:9 · MONITORING_DAY_LETTERS:65 · MONITORING_DAY_NAMES:66

**Funciones:** isMonitoring:10 · monitoringMonday:11 · monitoringWeekDays:12 · monitoringOffDay:17 · monitoringDefaultDays:18 · monitoringDays:19 · monitoringAlertFrom:24 · monitoringActive:28 · monitoringBarStyle:34 · monitoringMergeParts:47 · monitoringCurrent:56 · monitoringRange:60 · monitoringStatus:68 · monitoringDayChipsHtml:77 · monitoringSeenToday:85 · monitoringMarkSeen:86 · renderMonitoringField:89 · bindMonitoringField:98 · paint:101 · wire:102 · openMonitoringWeekPick:116 · close:124 · move:136

### js/nav-icons.js  _(74 líneas)_
**Estado global:** NAV_ICON_STYLE:2 · NAV_MAIN_ITEMS:4 · NAV_ICON_PATHS:11

**Funciones:** bellIconHtml:21 · navIconHtml:24 · applyNavIconStyle:30 · openNavIconPicker:37 · closeNavIconPicker:59 · bindNavIconStyle:60 · initMainNavigation:66 · bdaySymbolHtml:71

### js/personal-cards.js  _(66 líneas)_
**Estado global:** PERSONAL_CARDS_KEY:3 · PERSONAL_CARDS_OPEN:4

**Funciones:** loadPersonalCards:5 · personalCardKey:8 · personalCardOpen:9 · setPersonalCardOpen:10 · savePersonalCards:14 · personalAdvancedCards:15 · personalCardsAllOpen:23 · togglePersonalCards:27 · renderPersonalCardsToggle:32 · renderPersonalPeriods:36 · renderPersonalCard:41 · syncPersonalSave:62

### js/personal-periods-editor.js  _(55 líneas)_
**Estado global:** PERSONAL_PERIOD_EDIT:2

**Funciones:** renderPersonalPeriodEditor:3 · openPersonalPeriodEditor:16 · closePersonalPeriodEditor:20 · paintPersonalPeriodEditor:23 · error:26 · readFields:27 · valid:33

### js/personal-periods.js  _(57 líneas)_
**Estado global:** PERSONAL_SECTIONS:2

**Funciones:** personalDay:3 · personalDate:4 · personalFactor:5 · personalPeriods:6 · personalAnnual:10 · personalValidatePeriods:18 · personalValidateData:28 · personalPauseFrom:38 · personalCopyYear:45 · personalPeriodLabel:56

### js/rutinas-addition.js  _(55 líneas)_
**Funciones:** closeRutAddition:3 · rutAdditionPanel:4 · openRutAddition:10 · rutAdditionPickWeek:21 · rutAdditionPickSession:26 · rutAdditionForm:38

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

### js/rutinas.js  _(587 líneas)_
**Estado global:** RUT_SK:20 · RUTINAS:21 · RUT_SUGERENCIAS:28 · RUT_DUR_DEFAULT:33 · RUT_TIME_DEFAULT:34 · RUT_DN:35 · RUT_DN_LARGO:36 · RUT_SUBTAB:266 · RUT_WEEK_SEL:373 · RUT_WEEK_CAL:374

**Funciones:** saveRutinas:25 · rutMarkerHtml:39 · rutMarkerGroups:47 · rutDayMarkersHtml:54 · rutById:59 · rutWeekKey:64 · rutTimeOfDay:73 · rutTieneHorarios:78 · rutScheduleOn:86 · rutScheduleCopy:91 · rutDurationOn:95 · rutChangeFrom:100 · rutChangeWeek:124 · update:128 · rutWeekCfg:140 · rutSuspendedOn:151 · rutDiaLleno:161 · rutOccursOn:165 · rutIsSkipped:176 · rutToggleSkip:177 · rutFin:197 · rutEventsOn:205 · rutEventFromId:222 · rutSessions:231 · rutStats:245 · rutProximas:259 · renderRutinasBody:269 · _rutTimeRange:282 · _renderRutSchedule:286 · _renderRutLista:300 · _rutFmt:339 · _rutFmtCorto:340 · _renderRutStats:346 · openRutWeek:375 · _rutWeekPick:384 · back:408 · rutDayTimesHtml:439 · _rutWeekRender:442 (!97) · paintTimes:482 · closeRutWeek:539 · openRutSesion:542 · closeRutSesion:546 · bindRutinasEvents:549

### js/settings-menu.js  _(124 líneas)_
**Estado global:** SETTINGS_MENU_ANCHOR:3 · SETTINGS_MENU_BACK:4 · SETTINGS_EDITOR_MODES:5

**Funciones:** closeSettingsMenu:6 · positionSettingsMenu:15 · _positionHeaderMenu:19 · toggleSettingsMenu:27 · settingsPanelBack:39 · settingsEditorActions:51 · settingsPanelHtml:54 · bindSettingsEditor:57 · setEditing:61 · settingsCopyIcon:80 · bindSettingsCopy:85 · openConnectionsSettings:93 · close:95 · initSettingsMenu:108

### js/settings-personal.js  _(155 líneas)_
**Estado global:** CONTACT_DATA_KEY:2 · PERSONAL_NOTES_KEY:3 · HAIRDRESSER_NOTES_KEY:4 · PERSONAL_NOTES_TAB:5 · CONTACT_LIMIT:6 · CONTACT_FIELDS:7 · CONTACT_GROUPS:8

**Funciones:** normalizeContactData:14 · text:16 · validateContactData:29 · string:31 · mergeContactData:39 · signature:44 · contactData:50 · personalNote:51 · hairdresserNote:52 · contactValueText:53 · contactFieldHtml:56 · renderContactGroups:59 · readContactFields:72 · contactSelectionText:77 · contactPrimaryIndex:85 · contactResizeFields:86 · bindContactGroups:87 · update:88 · openPersonalData:100 · close:102 · selection:108 · openPersonalNotes:131 · close:134 · selectTab:140

### js/statistics-ui.js  _(8 líneas)_
**Funciones:** renderStatsCard:2 · renderStatsMetrics:5

### js/summary.js  _(613 líneas)_
**Estado global:** FEST_REQUIRED:5 · VAC_STORAGE_KEY:6 · VAC_ENTITLEMENT:7 · SUMMARY_YEAR:11 · SY_EXCL_PAST:12 · SY_PUENTES_LIBRES:13 · SUMMARY_TAB:14 · VAC_YEAR_KEY:16 · VAC_BY_YEAR:17 · SPAIN_AVG:258 · DN7S:282

**Funciones:** vacEntitlementForYear:18 · saveVacEntitlement:21 · fhY:27 · fdY:28 · computeYearlySummary:30 · barChart3:104 · computePuentes:131 · isNWD:141 · typeOf:142 · renderSummaryWorkBody:175 (!101) · fmtSigned:263 · renderSummaryPuentesBody:276 (!94) · fdd:283 · renderSummaryTimeOffBody:370 (!92) · fdd:376 · bindSummaryWorkBodyEvents:462 · bindSummaryPuentesBodyEvents:472 · bindSummaryTimeOffBodyEvents:497 · renderSummaryContent:503 · closeSummary:524 · bindSummaryEvents:530 (!83)

### js/swipe-content.js  _(42 líneas)_
**Estado global:** SWIPE_PREVIEW_STYLES:2 · SWIPE_PREVIEW_SHEET:3 · SWIPE_CONTENT_GAP:5 · SWIPE_FIXED_SELECTOR:7

**Funciones:** swipeContentDistance:6 · swipePreviewRoot:8 · swipeContentResolver:18 · fixed:24 · content:25 · resolve:32 · swipeContentReset:34 · animateContentSwipe:35

### js/swipe-layout.js  _(50 líneas)_
**Funciones:** swipeLayoutClone:2 · swipeLayoutMerge:14 · swipeLayoutViewport:23 · swipeLayoutFrame:33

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

### js/tasks-float.js  _(80 líneas)_
**Estado global:** TASKS_FAB_HIDDEN_KEY:3 · TASKS_FAB_HIDDEN:4 · TASKS_FLOAT:5

**Funciones:** tasksFloatPosition:6 · tasksDock:17 · tasksUpdateFab:20 · initTasks:27 · end:49 · resize:61 · tasksSetAccessHidden:71 · tasksRestoreAccess:72 · bindTasksRestoreGesture:73 · distance:75

### js/tasks-view.js  _(135 líneas)_
**Estado global:** TASKS_VIEW:2 · TASKS_ICON:3

**Funciones:** renderTasks:4 · tasksDateLabel:20 · renderTasksList:24 · renderTaskRow:38 · openTasks:55 · closeTasks:63 · tasksKeydown:70 · renderTasksPanel:80 · tasksPerform:102 · tasksRowAction:106 · tasksFocusRow:128 · renderTaskColors:132

### js/tasks.js  _(102 líneas)_
**Estado global:** TASKS_KEY:3 · TASKS_COLORS:4

**Funciones:** tasksValidate:5 · tasksValidTimestamp:20 · tasksNormalize:21 · tasksData:33 · tasksSave:38 · tasksMigrate:39 · tasksMerge:44 · tasksItems:50 · tasksPendingRows:54 · tasksNeedsDateChoice:55 · tasksCreate:58 · tasksChange:63 · tasksMoveCompleted:80 · tasksUndoMove:85 · tasksMove:90 · tasksReminder:97 · tasksReminderSeen:101

### js/time-picker.js  _(145 líneas)_
**Funciones:** timePickerInitial:2 · markPickerDrum:8 · timePickerDrum:16 · bindMinuteDrumMotion:22 · finish:27 · position:35 · coast:39 · release:62 · bindTimePickerDrum:73 · index:75 · mark:76 · move:80 · openTimePicker:90 · close:101 · escape:107 · save:116

## CSS

> `css/styles.css` se genera: editar las fuentes listadas a continuación.

### css/source/base.css  _(343 líneas)_

**Secciones:**

- TEMA OSCURO (por defecto):5
- TEMA CLARO:21
- El tema crema tiene sus propios tokens en theme-cream.css.:41
- HEADER:45
- JORNADA DEFECTO:55
- Barra vertical que separa la campana del bloque de navegacion:93
- Aro de color único por botón (nivel 1) — igual que nav-bar-btn.active[data-nav]:99
- Estilo de Editar/Eliminar: dos opciones con vista previa (v575).:114
- WEEK CARDS:127
- WEEK ACTIONS:158
- BOTTOM SHEET (day type selector):167
- TOAST:189
- Tema claro: el fondo oscuro con letra de color no se leia bien:199
- SW UPDATE BUTTON (en menú ⋯):203
- Aviso pulsable entero (el de nueva version): se nota que se puede tocar.:207
- ANIMATIONS:211
- Las semanas se desplazan con el mes, sin otra entrada vertical.:213
- Los dias marcados (festivo/vacaciones/ausencia) mandan sobre la jornada:231
- OVERLAY BASE (summary, econ, bday, events):237
- SHARED OVERLAY HEADER:242
- SHARED BODY:256
- En Proximos la cabecera de semana manda sobre las de dia: va en pastilla:305
- Vacaciones config:311
- Quitar festivos/vacaciones checkboxes:315
- Month summary breakdown:337
- Ausencia list tag:341

**Rangos por prefijo de clase:**
.action-btn:160-164 · .action-style:117-119 · .app-logo:50-50 · .app-version:125-125 · .as-prev:120-120 · .bd-export:253-253 · .bottom-sheet:170-171 · .btn-icon:89-89 · .csv-export:61-62 · .data-actions:85-85 · .data-btn:86-101 · .data-menu:103-109 · .day-cell:138-235 · .day-date:143-143 · .day-hours:144-144 · .day-name:142-142 · .day-status:151-151 · .days-grid:137-137 · .default-hours:57-67 · .edit-pencil:65-65 · .ev-dot:156-156 · .ev-dots:155-155 · .ev-upcoming:310-310 · .ev-week:306-307 · .excl-item:336-336 · .excl-row:316-316 · .full-overlay:238-239 · .header:46-48 · .header-brand:49-49 · .hour-chip:76-77 · .hour-chips:75-75 · .hour-picker:73-74 · .hours-chip:70-71 · .hours-chips:69-69 · .hours-control:56-56 · .hours-label:68-68 · .hours-panel:72-72 · .ico-doc:63-63 · .ico-exportar:254-254 · .month-nav:51-53 · .month-stat:79-82 · .month-summary:78-78 · .ms-breakdown:338-339 · .ms-hrs:84-84 · .ms-label:83-83 · .ms-num:80-80 · .ms-sep:340-340 · .option-desc:186-186 · .option-dot:179-183 · .option-hours:187-187 · .option-info:184-184 · .option-label:185-185 · .overlay:168-169 · .sent-badge:134-134 · .settings-action:115-116 · .settings-gear:113-113 · .settings-quick:110-112 · .sheet-handle:172-172 · .sheet-option:176-178 · .sheet-options:175-175 · .sheet-subtitle:174-174 · .sheet-title:173-173 · .sw-upd:204-204 · .sy-body:257-257 · .sy-card:268-275 · .sy-cards3:260-260 · .sy-cards4:261-261 · .sy-chart:286-286 · .sy-hdr:247-247 · .sy-header:243-246 · .sy-lbl:277-277 · .sy-list:290-342 · .sy-month:304-304 · .sy-note:287-289 · .sy-pdf:251-252 · .sy-puente:296-300 · .sy-section:258-259 · .sy-spain:262-267 · .sy-suelto:301-303 · .sy-table:278-282 · .sy-td:283-283 · .sy-tr:284-285 · .sy-val:273-276 · .sy-year:244-250 · .toast:190-209 · .toast-undo:206-206 · .vac-config:312-314 · .week-actions:159-159 · .week-card:129-222 · .week-header:131-131 · .week-info:132-133 · .week-total:135-135 · .weeks-container:128-128

### css/source/navigation-controls.css  _(36 líneas)_

**Secciones:**

- Variantes compactas de las flechas del cuatrimestre.:15
- Hoy: base y acentos de cada consumidor, con la especificidad existente.:23
- Wedding Moves: el mismo Hoy con tinte suave, en el tono de la sección.:30

**Rangos por prefijo de clase:**
.bday-today:35-35 · .ev-agenda:28-28 · .ev-calendar:32-32 · .fiscal-year:20-21 · .nav-btn:12-13 · .sy-back:4-8 · .sy-nav:9-17 · .today-btn:24-25

### css/source/economics.css  _(679 líneas)_

**Secciones:**

- ECONOMICS:1
- Quarterly aligned grid — única cuadrícula 4 col × 4 fila:6
- Summary sublabel (hours breakdown):23
- Ingresado box (formerly cobrado) — neutral:32
- ECONOMICS v2: tabs + nuevas secciones:66
- Estudio Cambio — grouped nav:83
- Estudio — tariff comparison cards:96
- Análisis hipoteca — secciones organizadas:117
- Mis gastos — budget table:134
- Year selector for per-year fiscal tabs:147
- §1.1 Tarifa dual:156
- §1.3 Stats por hora/día:168
- §1.4 Toggles:175
- §1.5 Declaración IRPF:180
- Tab 2: Comparador:193
- Comparar escenarios: tarjeta compacta por escenario:195
- Resultados: neto por escenario, desglose sin columnas de diferencias y gráfico con colores del tema.:211
- Calcular Tarifa (sim):238
- Análisis Ec. Personal:256
- Bloques de la Subrogación:258
- Fiscal config modal — purple theme override:301
- Fiscal config modal:303
- ECONOMICS v3: opt-buttons, cascade, gastos:332
- Cascade ingresos/gastos:339
- Media mensual: cards:349
- Tab 4: Análisis:359
- IRPF Breakdown visual:373
- Card "A pagar / Devolución" más ancha cuando lleva sub-líneas integradas:400
- Sub-línea de deducciones integrada (antes era una tarjeta verde suelta):402
- Desglose item-por-item del Ahorro por desgravaciones (ordenado desc):426
- Anotación inline en Cálculo de base mostrando el ahorro real en IRPF que produce cada reducción:435
- Resumen fiscal al final de Ingresos y Gastos:437
- Donut chart:444
- Breakdown del sector seleccionado (IRPF/IVA dentro de Impuestos, etc.):454
- Fiscal config: gastos items:461
- Fiscal: tab bar:473
- Fiscal: sticky save:478
- Fiscal: section title income/expense colors:480
- Fiscal: desgravaciones:490
- Fiscal: compras profesionales:517
- Desgravaciones: notas + tabla despacho info:525
- Nota IVA compras:545
- IVA por item en compras:547
- Fiscal: despacho en casa:554
- Hipoteca — resumen visual:577
- Hipoteca — compact 2-col grid:600
- Hipoteca — compact vinculaciones:608
- Hipoteca — read-only fields:619
- Hipoteca — edit/detail buttons:628
- Hipoteca — period summary card:634
- Multi-rate period cards:647
- Distribución de ingresos:663

**Rangos por prefijo de clase:**
.ah-cuota:121-123 · .ah-donut:131-133 · .ah-section:118-120 · .ah-total:128-130 · .ah-vs:124-127 · .analisis-card:268-270 · .analisis-cards:257-257 · .analisis-hbar:271-276 · .analisis-input:286-289 · .analisis-ins:295-300 · .analisis-insurance:294-294 · .analisis-mortgage:277-293 · .econ-add:232-233 · .econ-ahorro:427-434 · .econ-annual:25-25 · .econ-avg:26-354 · .econ-bracket:186-192 · .econ-calc:337-338 · .econ-casc:341-348 · .econ-cascade:340-340 · .econ-chart:234-235 · .econ-comp:194-228 · .econ-decl:181-358 · .econ-distrib:664-678 · .econ-donut:445-460 · .econ-equiv:659-662 · .econ-fiscal:438-443 · .econ-formula:45-48 · .econ-gastos:360-372 · .econ-gear:153-154 · .econ-hdr:67-155 · .econ-ingresado:33-33 · .econ-irpf:374-436 · .econ-legend:236-237 · .econ-line:229-231 · .econ-month:50-63 · .econ-mr:656-657 · .econ-multi:648-658 · .econ-opt:333-336 · .econ-qcard:15-22 · .econ-qcell:11-14 · .econ-qm:20-20 · .econ-qmonth:18-19 · .econ-quarter:7-10 · .econ-rate:157-165 · .econ-row:34-44 · .econ-sc:197-210 · .econ-scenario:196-196 · .econ-section:64-64 · .econ-sim:239-249 · .econ-stats:169-174 · .econ-sub:70-82 · .econ-tab:68-69 · .econ-toggle:176-179 · .econ-val:49-49 · .est-btn:91-95 · .est-card:101-103 · .est-detail:98-98 · .est-field:110-116 · .est-fields:109-109 · .est-group:89-93 · .est-modo:104-104 · .est-nav:88-88 · .est-section:97-97 · .est-tariff:99-108 · .ev-sub:76-78 · .excl-item:167-167 · .excl-row:166-166 · .fiscal-add:326-489 · .fiscal-body:304-308 · .fiscal-bracket:317-325 · .fiscal-compras:518-553 · .fiscal-copy:150-152 · .fiscal-custom:314-314 · .fiscal-ded:528-542 · .fiscal-desgrav:491-543 · .fiscal-despacho:555-576 · .fiscal-error:330-330 · .fiscal-gasto:462-524 · .fiscal-gastos:544-544 · .fiscal-hdr:474-474 · .fiscal-highlight:515-515 · .fiscal-onoff:557-558 · .fiscal-pct:315-324 · .fiscal-period:470-471 · .fiscal-radio:309-313 · .fiscal-save:328-329 · .fiscal-section:305-482 · .fiscal-sticky:479-479 · .fiscal-subsection:483-484 · .fiscal-tab:475-477 · .fiscal-viaje:485-486 · .fiscal-vinc:568-569 · .fiscal-year:148-149 · .hip-add:646-646 · .hip-auto:597-597 · .hip-bar:583-590 · .hip-cancel:633-633 · .hip-cf:602-607 · .hip-edit:629-631 · .hip-g2:601-601 · .hip-grid:595-595 · .hip-period:635-644 · .hip-resumen:578-582 · .hip-ro:620-627 · .hip-save:632-632 · .hip-section:596-645 · .hip-stat:592-594 · .hip-stats:591-591 · .hip-sub:599-599 · .hip-vinc:598-598 · .hip-vr:609-618 · .mg-budget:135-144 · .mg-cat:145-145 · .mg-desgrav:146-146 · .mg-sort:141-141 · .rate-input:4-4 · .rate-label:3-3 · .rate-row:2-2 · .rate-suffix:5-5 · .rut-sub:74-80 · .sim-combo:251-255 · .sim-field:240-241 · .sim-hr:250-250 · .sim-period:247-247 · .sim-target:242-246 · .study-intro:85-87 · .sub-block:259-260 · .sub-row:261-267 · .sy-sublbl:24-24

### css/source/birthdays.css  _(165 líneas)_

**Secciones:**

- BIRTHDAYS:1
- La semana crece si lo necesitan los dos nombres visibles y el contador.:17
- Misma posición en las tres vistas; compactar solo el botón.:38
- VIP controls bar:43
- Botón Cancelar fijo al fondo de pantalla en modo edición VIP:54
- VIP edit mode item states:57
- Feat 1: Buscador en lista por meses:67
- Upcoming birthdays:93
- Fin de semana suave; hoy conserva su borde y su fecha destacada.:110
- Categorías de personas y filtros de consulta.:131

**Rangos por prefijo de clase:**
.bd-detail:155-161 · .bday-add:108-109 · .bday-alarm:158-158 · .bday-badge:18-27 · .bday-buscar:70-72 · .bday-calendar:7-29 · .bday-cancel:55-56 · .bday-cell:11-111 · .bday-day:160-164 · .bday-detail:147-147 · .bday-filter:151-153 · .bday-group:132-154 · .bday-hdr:6-6 · .bday-header:30-39 · .bday-io:76-92 · .bday-list:42-66 · .bday-month:41-41 · .bday-num:15-15 · .bday-person:150-150 · .bday-search:73-75 · .bday-symbol:2-2 · .bday-upcoming:3-107 · .bday-vip:32-53 · .bday-week:8-10 · .data-btn:5-5 · .ev-btn:4-4 · .ev-cell:112-129 · .ev-io:78-78 · .io-peligro:83-91 · .io-primaria:82-89 · .vip-no:50-51

### css/source/event-calendar.css  _(418 líneas)_

**Secciones:**

- Events in puentes (summary) — one per line:1
- Events upcoming view:5
- Minicabecera de día dentro de un panel de Próximos:7
- Marcador de la tarjeta de Proximos: la forma real del evento:17
- Horas del evento y transporte de ida/vuelta:22
- Fallback declarativo para scrollIntoView cuando el JS aún no ha medido el sticky:54
- Grid del mes: col fecha (48px) + col eventos (1fr):56
- Columna fecha (col 1):58
- Caja del multi-día: UN ÚNICO grid item que abarca varias filas → se ve como una unidad:67
- Contenedor de chips puntuales — se monta ENCIMA del multi-día por z-index:74
- Cuando el día está dentro de un viaje: padding extra y fondo transparente para que el viaje se vea continuo:78
- Chip puntual: opaco con sombra para destacar sobre el viaje translúcido:84
- Event color type picker:88
- Tipos sin color fijo (Viaje, Otros): dot multicolor + borde neutro:106
- Color picker avanzado (paleta 6×8 + color libre):115
- Color contraído: fila con muestra que despliega la paleta (renderColorRow).:117
- Detail color picker toggle:139
- Annual events calendar:145
- Badge punto: estilo "1 mes" reducido para anual/4-meses (reemplaza la X):175
- Selector de formas en el formulario de evento (Otros):187
- Selector de grosor de barra (grande | Otros):189
- Previews del formulario: mismo SVG que los calendarios (borde uniforme):204
- Tamaños en Calendario 1 mes: "lg" en la esquina, "ovf" en la fila de desborde:208
- Inicio/Fin bloqueados cuando hay Selección Multidía:211
- Mini-overlay para elegir días específicos (Otros):216
- Estrella VIP vectorial (SVG): tamaño homogéneo con el resto de markers:244
- Marcador "+" (más de 4 eventos puntuales en el mismo día):248
- Barras multi-día en calendario anual/4meses: ocupa una franja vertical y se divide en filas con grid:250
- Perímetro de días puente en vista anual: z-index:1, debajo de eventos:256
- Calendario 4 meses: 2 columnas × 2 filas:258
- Botón ir al calendario mensual en puentes del resumen:260
- Botón editar (lápiz) en Anual/Quad — mismo aspecto que la bombilla pequeña de 1-mes/Semanal:272
- Diagonales en anual/quad: attachment:fixed para que el patrón sea continuo entre celdas:276
- Festivos/vac en vista anual: borde brillante + relleno suave por día individual:294
- Dropdown de vista anual:301
- Linea que separa los chips de eventos grandes de los puntuales:310
- Planes: cuatro accesos y cuadrícula ampliada con confirmación fija.:335
- Romántico y Cumpleaños, uno al lado del otro.:355
- La selección pertenece al grupo; el símbolo conserva su color propio.:380
- Selección rápida visible sin alterar los colores de cada símbolo.:400
- Formulario de Monitoring: semana y días laborables:410

**Rangos por prefijo de clase:**
.color-row:118-122 · .dp-actions:240-241 · .dp-counter:227-228 · .dp-day:235-239 · .dp-days:234-234 · .dp-grid:229-229 · .dp-handle:222-222 · .dp-hdr:223-223 · .dp-mhdr:232-233 · .dp-mname:231-231 · .dp-month:230-230 · .dp-overlay:217-221 · .dp-sheet:219-220 · .dp-title:224-224 · .dp-yearnav:225-226 · .ev-ann:273-309 · .ev-annual:19-331 · .ev-bar:407-407 · .ev-barsize:190-199 · .ev-birthday:360-360 · .ev-category:95-114 · .ev-chip:317-317 · .ev-color:108-138 · .ev-dates:212-214 · .ev-detail:140-340 · .ev-edit:264-270 · .ev-filter:311-332 · .ev-hora:23-23 · .ev-io:271-271 · .ev-management:184-378 · .ev-monitoring:411-416 · .ev-otros:188-188 · .ev-picker:376-376 · .ev-plan:336-382 · .ev-quad:259-259 · .ev-quick:384-398 · .ev-romantic:348-353 · .ev-sep:46-46 · .ev-shape:200-207 · .ev-tax:391-403 · .ev-type:89-402 · .ev-up:8-21 · .ev-upcoming:6-45 · .ev-viaje:24-32 · .ev-wk:33-87 · .monitoring-week:417-417 · .sy-body:51-51 · .sy-puente:2-262

### css/source/navigation-alarms.css  _(105 líneas)_

**Secciones:**

- Shared overlay nav bar — nivel 1, siempre visible en lo alto del overlay:1
- TABS NIVEL 2 (birthdays/events/summary) — nivel 2, debajo del nav bar:5
- Summary tabs — nivel 2:8
- BRIDGE DAY CELLS in summary:13
- VIP BIRTHDAYS:22
- BIRTHDAY + EVENT ALARM PANEL:25
- Campana de alarma en items de próximos (bday + eventos):28
- 3-ZONE ALARM MARKER:66
- ALARM MANAGEMENT OVERLAY:79
- MACRO URL EN MENÚ:80
- Feat 4: Nav-bar emoji alignment:86
- Birthday detail / form overlays:96

**Rangos por prefijo de clase:**
.bd-alarm:26-78 · .bd-detail:97-104 · .bday-hdr:6-6 · .bday-upcoming:24-24 · .bday-vip:23-23 · .ev-alarm:49-55 · .ev-hdr:7-7 · .ev-upcoming:29-32 · .macro-section:81-82 · .macro-url:83-85 · .nav-bar:3-95 · .overlay-nav:2-4 · .sy-puente:14-21 · .sy-tab:9-12

### css/source/event-panels.css  _(457 líneas)_

**Secciones:**

- EVENTS:1
- Zone A: upcoming/list views — subtle blue tint:9
- Zone B: calendar grid views — subtle teal tint, active = green:10
- Feat 2: Lista de Eventos subtabs:13
- Contenedor semana: barras multi-día ENCIMA (position:absolute) de las celdas:30
- El escalón tiene un giro exterior a la izquierda y uno interior junto a hoy.:43
- Barras multi-día: 65% de la celda, centradas verticalmente, encima de números:46
- Si hay columna de marcadores en la esquina, la fila se queda a su izquierda:58
- Marcadores desbordados: SEGUNDA COLUMNA (uno debajo de otro), no en fila:62
- Carrusel del dia (estrellas VIP / "+" del calendario de 1 mes):68
- El aspecto base precede a .ev-btn; la geometría final va después de su base.:77
- Rutinas en anual y 4 meses: puntitos en fila arriba del dia:84
- Conservar espacio cuando la pila está llena.:93
- Los cumpleaños VIP se solapan al 75% (12px de marcador -> -9px):96
- Sin z-index propio para no crear stacking context — permite que ev-badge (z-index:4) quede encima de ev-bars-row (z-index:3):154
- Perímetro puente: capa inferior a eventos:156
- Bright past: bombilla override:176
- Bombilla en Anual/Quad — mismo estilo que la pequeña inline del 1-mes/Semanal:183
- Bombilla en 1-mes y agenda semanal: posicionada en el centro entre el ▶ y "Hoy":188
- Quad label 3 lines:191
- ev-num con altura fija para alinear perfectamente todos los números de la misma semana:198
- ev-badge: z-index:4 > ev-bars-row z-index:3 → los badges 1-día quedan encima de barras multi-día:200
- Events list view:202
- Event form overlay (inside eventsOverlay):216
- Flechas de carrusel: mantener el padding, fuente y borde heredados de .ev-btn.:240
- Event detail:268
- El color del título depende de la familia; el símbolo conserva su identidad.:276
- Fichas de consulta: jerarquía común, datos legibles y controles discretos.:284
- Consulta compacta: fecha y estado comparten fila; el carrusel no cambia de alto.:321
- Formulario de evento: marco fijo, texto a la izquierda y agenda a la derecha.:370
- Monitoring elige semana y días en su propio bloque: el texto ocupa todo el ancho.:391
- Solo el contenido de la ficha acompaña el dedo.:412
- Las etiquetas comparten la línea de Título/Notas; solo el dato ocupa la tarjeta.:421

**Rangos por prefijo de clase:**
.data-btn:2-2 · .ev-alarm:454-454 · .ev-ann:89-91 · .ev-annual:153-175 · .ev-badge:201-201 · .ev-badges:54-54 · .ev-bar:125-125 · .ev-bars:47-47 · .ev-bright:148-190 · .ev-btn:239-251 · .ev-car:69-430 · .ev-category:425-428 · .ev-cell:161-197 · .ev-char:228-228 · .ev-checkbox:233-233 · .ev-chip:106-106 · .ev-colors:229-229 · .ev-date:230-230 · .ev-day:57-116 · .ev-delete:431-431 · .ev-detail:253-432 · .ev-edit:244-245 · .ev-event:372-378 · .ev-field:222-223 · .ev-fixed:379-385 · .ev-form:217-410 · .ev-hdr:3-5 · .ev-input:224-225 · .ev-io:266-267 · .ev-kind:429-429 · .ev-large:356-363 · .ev-list:14-215 · .ev-main:6-6 · .ev-management:304-306 · .ev-month:22-147 · .ev-multi:51-169 · .ev-num:199-199 · .ev-otros:67-121 · .ev-part:178-178 · .ev-pending:34-45 · .ev-puente:157-157 · .ev-quad:192-193 · .ev-repeat:234-234 · .ev-routine:433-433 · .ev-rut:112-435 · .ev-schedule:403-424 · .ev-stepped:150-152 · .ev-textarea:226-227 · .ev-title:131-145 · .ev-toggle:231-232 · .ev-types:17-19 · .ev-view:4-8 · .ev-wd:236-237 · .ev-week:28-155 · .ev-weekday:235-235 · .rut-marker:108-111 · .rut-week:440-442 · .rut-wpick:443-447 · .swipe-content:438-438 · .sy-body:437-437

### css/source/dialogs-responsive.css  _(159 líneas)_

**Secciones:**

- LOGO POPUP:1
- Gallery:10
- BD ALARM VIP TOGGLE:19
- RESPONSIVE (mobile header):22
- IVA trimestral: compactar celdas para que los 4 trimestres quepan sin scroll horizontal:24
- ALARM PANEL:77
- Drum picker (selector giratorio de hora/minuto):83
- Confirmación alarma en el pasado:109
- Botón flotante "Listo" en modo Editar VIPs:115
- Controles inline long-press cumpleaños:118
- Selector de clase en el formulario:126
- Notas: general vs de un dia concreto:132

**Rangos por prefijo de clase:**
.alarm-cfg:78-79 · .alarm-colon:82-82 · .alarm-create:96-102 · .alarm-day:106-108 · .alarm-days:103-105 · .alarm-msg:92-93 · .alarm-nap:146-147 · .alarm-panel:80-80 · .alarm-past:110-114 · .alarm-time:81-81 · .bd-alarm:20-21 · .bday-ic:120-124 · .bday-inline:119-119 · .bday-listo:116-116 · .btn-icon:31-67 · .data-actions:33-69 · .data-btn:29-65 · .drum-picker:85-88 · .drum-sel:91-91 · .drum-wrap:84-90 · .econ-qcell:26-28 · .econ-quarter:25-25 · .ev-daynote:134-134 · .ev-detail:135-136 · .ev-kind:127-156 · .ev-note:133-133 · .header:57-70 · .logo-gallery:11-18 · .logo-popup:2-9 · .nav-bar:34-74 · .time-picker:137-145

### css/source/statistics.css  _(27 líneas)_

**Secciones:**

- Marco único para Bodas, Rutinas y Eventos. Los datos conservan su dominio.:1

**Rangos por prefijo de clase:**
.stats-empty:23-23 · .stats-head:7-8 · .stats-list:24-25 · .stats-metric:11-14 · .stats-metrics:9-10 · .stats-note:15-15 · .stats-section:6-26 · .stats-stack:2-5 · .stats-table:18-22

### css/source/wedding-moves.css  _(436 líneas)_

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
- El color de la pareja va en un punto delante; el nombre, en color normal:172
- Sala sin asignar: se marca en naranja para que cante en la lista:177
- Nota propia del dia en la lista de Proximos:180
- Hora y sala de un ensayo, al pie de la tarjeta de Proximos:182
- Atajos de alarma para un ensayo: 1 h / 30 min antes (se pueden marcar los dos):184
- Agenda semanal: hora y sala de los ensayos + continuacion de un mes anterior:192
- Editar siempre en naranja, como en el resto de la app:198
- Los tres botones del detalle de pareja comparten aspecto:216
- Subpestana Calendario de bodas:256
- Cabecera del mes como Calendario 1 mes: flechas pegadas al mes (grande) con el año debajo y Hoy a la derecha.:257
- Leyenda: una pareja por linea y pulsable para resaltar sus dias:275
- Mes sin parejas: el aviso ocupa lo mismo que una fila de chips.:278
- Seleccionada: contorno fino alrededor de toda la fila, sin tapar el aspa.:282
- Dia resaltado al pulsar una pareja en la leyenda:290
- Medible antes de abrir: colocar las ruedas sin mostrar su posición inicial.:296
- Ficha del dia: alto fijo para que no baile al pasar de un evento a otro:318
- Sin esto los hijos se encogen y el texto se derrama sobre los botones:320
- etiqueta al minimo: el nombre de la pareja necesita el resto:329
- el color de la pareja va en un punto, no tinendo el nombre:332
- Los tres botones de la pareja, en una sola linea:339
- Buscador y boton de anadir en la misma fila:342
- Tarjeta de pareja desplegada en su sitio (antes era un modal):350
- Asignar clases: accesos a las próximas clases libres en una fila deslizable.:362
- Estadísticas: histórico deslizable y récords.:368
- Gráficos de Estadísticas: el gesto horizontal nunca cambia de subpestaña (data-swipe-lock).:369
- Estadísticas (v565): filtro por año y mapa de día × franja.:384
- Resumen compacto (v566): una fila por tema y el año en un desplegable.:385
- Editar pareja (v571): fichas de filas como Editar clase y un solo acento granate.:411
- Etiquetas de la ficha de pareja algo mayores que las de las fichas compactas.:425

**Rangos por prefijo de clase:**
.boda-actions:207-207 · .boda-add:20-209 · .boda-asg:233-367 · .boda-buscar:343-345 · .boda-cal:258-295 · .boda-card:109-353 · .boda-cform:360-428 · .boda-chip:106-108 · .boda-chips:105-105 · .boda-cl:169-206 · .boda-class:88-168 · .boda-controls:66-66 · .boda-couple:150-152 · .boda-cpk:224-232 · .boda-create:17-23 · .boda-date:208-424 · .boda-day:82-130 · .boda-det:215-341 · .boda-dia:157-159 · .boda-distribution:26-28 · .boda-dot:113-113 · .boda-falta:120-121 · .boda-filters:69-69 · .boda-fsel:70-73 · .boda-ftoggles:74-75 · .boda-hd:202-204 · .boda-heat:404-409 · .boda-inp:145-145 · .boda-iss:44-46 · .boda-issue:31-42 · .boda-issues:30-30 · .boda-legend:210-214 · .boda-mini:164-197 · .boda-mode:58-60 · .boda-multi:160-166 · .boda-name:114-418 · .boda-ok:126-126 · .boda-pack:429-435 · .boda-pfilters:347-348 · .boda-place:153-179 · .boda-prog:116-117 · .boda-record:371-382 · .boda-records:376-376 · .boda-ro:170-178 · .boda-save:102-103 · .boda-savebar:98-101 · .boda-scroll:370-375 · .boda-search:346-346 · .boda-sec:12-25 · .boda-see:24-24 · .boda-sobra:127-127 · .boda-sort:349-349 · .boda-stat:48-50 · .boda-stats:386-386 · .boda-sticky:8-10 · .boda-sum:62-397 · .boda-summary:61-61 · .boda-swap:135-142 · .boda-switch:427-427 · .boda-time:146-146 · .boda-tp:299-302 · .boda-wed:115-423 · .boda-year:398-403 · .ev-alarm:185-191 · .ev-bficha:325-325 · .ev-bfila:326-335 · .ev-bpunto:333-333 · .ev-bver:338-338 · .ev-car:321-322 · .ev-detail:319-319 · .ev-upcoming:181-183 · .ev-wk:193-195 · .hbar-lbl:54-54 · .hbar-row:53-53 · .hbar-rows:52-52 · .hbar-track:55-56 · .hbar-val:57-57 · .rut-wpick:312-317 · .sy-body:5-11

### css/source/routines.css  _(138 líneas)_

**Secciones:**

- Horario distinto segun el dia:1
- Selector de icono de rutina:6
- Editor semanal: controles comunes, opciones legibles y marco estable.:96
- Alcance del cambio: conmutador segmentado «Solo esta semana | Desde esta semana».:123

**Rangos por prefijo de clase:**
.ev-shape:19-19 · .rut-add:82-82 · .rut-card:72-80 · .rut-day:88-89 · .rut-days:87-87 · .rut-dot:75-75 · .rut-first:16-16 · .rut-flex:13-21 · .rut-hist:91-94 · .rut-hpd:2-5 · .rut-icon:7-11 · .rut-name:76-76 · .rut-pct:81-81 · .rut-plan:22-71 · .rut-scope:124-128 · .rut-sec:12-12 · .rut-session:47-69 · .rut-sug:83-86 · .rut-susp:90-90 · .rut-tag:77-78 · .rut-vacio:79-79 · .rut-week:98-135

### css/source/shared-refinements.css  _(1000 líneas)_

**Secciones:**

- Lista "Todos": buscador, orden y borrado con pulsacion larga:1
- Diálogo: modo de importación (añadir vs reemplazar):16
- PRINT:29
- Separacion de siluetas incluso entre grosores distintos.:49
- Controles tactiles: mismo minimo en filtros y navegacion, sin agrandar marcadores.:60
- Editar: tono comun, con geometria propia de cada pantalla.:70
- Marca oficial con transparencia; conserva contraste en ambos temas.:84
- Geometría constante aunque una subpestaña tenga más contenido y scroll.:104
- Catálogos: cabecera de sección, ficha y controles siempre en el mismo orden.:122
- Cada opción en una fila: nombre, Por defecto, interruptor de activo y lápiz.:125
- Las tres vistas de Cumpleaños comparten el naranja en ambos temas.:159
- Text edits retain the solid orange; only standalone pencils use a tint.:168
- Estilo «Suave» (Ajustes, v575): Editar con fondo claro, contorno y texto naranja.:171
- Etiquetas y casillas comparten tono dentro de Eventos, tambien en sus hojas.:178
- Canceladas: visibles solo en las vistas de detalle, con marca y tono apagado.:245
- Formulario de rutina: ritmo y etiquetas comunes, sin alterar otros paneles.:260
- Cancelaciones sutiles: el calendario mensual conserva el color original.:270
- Pestañas de Eventos: la seleccion solo intensifica el fondo.:282
- Titulo y estado separados para que "saltada" nunca quede tachado.:307
- Casillas vacias: mantener el tono de su etiqueta o su color explicito.:317
- El titulo queda dentro del borde de 1.5px de su caja continua.:322
- Economia, Fiscal y Escenarios: tono constante, seleccion por fondo.:328
- Los SVG comparten caja; Home solo es mas grande con los iconos originales.:345
- Una identidad de color por ventana para ambos juegos de iconos.:349
- Mes y titulo fijo comparten una referencia de altura: sin franja abierta.:380
- Semanas enviadas en claro: verdes suaves, sin pastillas oscuras.:388
- Borde discreto para identificar semanas enviadas en ambos temas.:393
- Filtros junto al buscador sin ensanchar la ventana movil.:397
- Configuracion de tarifa: controles verdes y valores neutros.:411
- Aire entre dias; el hueco entre eventos del mismo dia se conserva.:429
- Texto del trayecto alineado con el titulo, sin mover las tarjetas puntuales.:446
- Controles de plegado compartidos: superficie, foco y chevrón dibujado.:449
- Los controles de cumpleaños heredan el tema de la vista que los aloja.:471
- Calendario mensual: malla tranquila; conserva la geometría de eventos y puentes.:483
- La cabecera sigue su mes; hoy comparte el acento de cumpleaños.:507
- Lista de cumpleaños: etiquetas opcionales y acceso a hoy junto al mes.:519
- Controles compactos y paneles estables: solo se desplaza su contenido.:546
- Buscador y filtro comparten fila; las opciones conservan todo el ancho.:589
- Ficha compacta, acciones compartidas y fecha sin controles nativos.:633
- Cumpleaños: jerarquía por espacios y edición junto a cada campo.:667
- Todas las personas de hoy comparten acento; solo la primera lleva la línea.:690
- Separadores discretos con aire y alarma dentro de su propia sección.:696
- Ficha de cumpleaños: paneles como en Próximos, sin separadores sueltos.:705
- Controles de cumpleaños: aire en los bordes y símbolos sin alterar las filas.:731
- Cumpleaños: resumen abierto y paneles blancos con acento suave.:742
- Fichas ajustadas a su contenido y acciones con tonos suaves.:757
- Lista de cumpleaños: controles compactos y edición por etiqueta.:812
- Todos: búsqueda y categoría a ancho completo, ordenación segmentada.:821
- Centro geométrico del panel: ambos extremos reservan el mismo ancho.:841
- Configuración personal: grupos de registros con edición explícita.:892
- Filtros: contorno de identidad, nunca relleno gris al seleccionar.:908
- Próximos: el selector de cumpleaños conserva su posición al alternar.:918
- Estadísticas: período explícito y días únicos.:924
- v457: selección de categoría separada de su desplegable.:950
- Mantener la misma composición de texto antes, durante y después del swipe.:963
- Navegación cuadrada, calendarios y accesos de consulta (v481).:969
- Conservar fuentes y controles a su tamaño habitual, también en móviles estrechos.:973

**Rangos por prefijo de clase:**
.alarm-now:996-996 · .alarm-panel:993-995 · .app-update:684-686 · .bd-detail:606-607 · .bd-panel:560-842 · .bday-category:532-701 · .bday-date:641-740 · .bday-detail:574-817 · .bday-edit:816-816 · .bday-filter:523-598 · .bday-first:544-544 · .bday-form:679-680 · .bday-group:520-683 · .bday-hdr:160-161 · .bday-header:155-473 · .bday-label:550-550 · .bday-list:529-733 · .bday-month:176-747 · .bday-name:608-688 · .bday-next:96-97 · .bday-no:580-580 · .bday-person:527-573 · .bday-show:531-635 · .bday-sub:287-288 · .bday-today:513-732 · .bday-upcoming:54-498 · .bday-vip:499-835 · .boda-catalog:77-82 · .boda-cfg:123-146 · .boda-config:73-120 · .boda-date:148-166 · .boda-day:110-110 · .boda-field:111-116 · .boda-mini:63-63 · .boda-pfilters:57-58 · .boda-stat:997-997 · .boda-sticky:74-143 · .boda-teachers:98-98 · .contact-add:904-904 · .contact-entry:897-902 · .contact-group:894-896 · .contact-remove:903-903 · .data-actions:346-346 · .data-btn:347-358 · .econ-equiv:467-467 · .econ-tab:329-333 · .econ-tariff:412-469 · .energy-tariff:458-460 · .est-nav:331-332 · .ev-alarm:765-766 · .ev-annual:502-502 · .ev-bday:289-536 · .ev-bright:448-448 · .ev-btn:767-768 · .ev-calendar:970-985 · .ev-current:987-987 · .ev-del:13-14 · .ev-filter:786-955 · .ev-hairdresser:991-992 · .ev-list:2-959 · .ev-month:484-990 · .ev-multi:50-68 · .ev-rut:246-313 · .ev-search:3-7 · .ev-sort:8-53 · .ev-stat:925-961 · .ev-type:433-435 · .ev-types:432-801 · .ev-up:273-922 · .ev-upcoming:923-947 · .ev-view:62-62 · .ev-wk:228-447 · .export-choice:771-932 · .export-folder:749-783 · .fiscal-hdr:506-506 · .fiscal-hip:409-410 · .fiscal-tab:330-330 · .hip-rate:475-479 · .hip-ro:503-504 · .imp-mode:17-27 · .invoice-field:945-945 · .invoice-sheet:865-865 · .macro-url:66-66 · .nav-icon:366-376 · .nav-pro:340-352 · .nav-style:364-364 · .panel-header:843-844 · .personal-copy:881-881 · .personal-data:880-887 · .personal-note:905-937 · .personal-notes:938-942 · .rate-input:46-46 · .rut-addition:208-225 · .rut-agenda:222-223 · .rut-cancelled:249-308 · .rut-done:769-770 · .rut-history:192-243 · .rut-hpd:190-190 · .rut-icon:174-175 · .rut-recovery:217-226 · .rut-session:227-227 · .rut-skipped:309-310 · .rut-week:191-191 · .selected:373-373 · .settings-copy:873-876 · .settings-details:99-101 · .settings-edit:67-893 · .settings-editor:850-888 · .settings-field:871-890 · .settings-is:860-967 · .settings-menu:444-444 · .sw-upd:883-883 · .sy-back:37-37 · .sy-body:35-539 · .sy-card:41-41 · .sy-header:36-474 · .sy-lbl:40-40 · .sy-period:418-425 · .sy-table:42-42 · .sy-tr:43-43 · .sy-val:39-39 · .sy-year:38-38 · .week-action:837-838 · .week-card:394-394 · .weeks-container:964-964 · .wm-logo:85-253

### css/source/home-sharing.css  _(177 líneas)_

**Secciones:**

- Cabecera de Home opaca, incluso sobre los botones oscuros de las semanas.:1
- Selector de eventos para compartir por iCalendar:36
- Selector de exportación: controles compactos y lista con espacio propio.:37
- Colores por tramo, compartidos entre las dos vistas de próximos cumpleaños.:71
- Compartir: cabecera centrada, categorías completas y lista compacta.:87
- Próximos comparte identidad celeste en sus cuatro subpestañas.:120
- Mis Datos: atajos, registros plegables y contenido multilínea completo.:134
- Próximos: contraste, alternancia y año centrado.:148
- Año de Estadísticas centrado sin desplazar las pestañas ni cambiar las flechas.:164
- Agenda y consultas anuales: cabecera estable y flechas neutras compartidas.:166

**Rangos por prefijo de clase:**
.contact-address:130-142 · .contact-entry:129-129 · .contact-primary:140-146 · .contact-shortcuts:135-158 · .energy-contract:111-112 · .energy-field:114-115 · .energy-history:109-110 · .energy-price:113-118 · .energy-sheet:108-108 · .energy-tax:116-116 · .ev-cal:40-107 · .ev-list:124-153 · .ev-period:167-170 · .ev-share:38-39 · .ev-stat:122-123 · .ev-stats:154-159 · .ev-up:150-174 · .ev-week:72-85 · .ev-wk:3-3 · .header:2-2 · .home-equation:30-30 · .home-formula:25-25 · .home-hours:29-32 · .home-summary:9-26 · .home-total:27-27 · .home-worked:17-17 · .month-summary:10-28 · .ms-caption:24-24

### css/source/hours-kairo.css  _(65 líneas)_

**Secciones:**

- The warning owns the batch entry; individual week actions stay in place.:1

**Rangos por prefijo de clase:**
.hours-calendar:24-28 · .hours-check:4-5 · .hours-home:2-47 · .hours-job:7-7 · .hours-pending:9-10 · .hours-review:18-23 · .hours-verified:11-11 · .hours-week:15-16 · .kairo-vpn:61-64 · .mobile-connection:33-46 · .mobile-kairo:41-41 · .mobile-modes:38-45 · .settings-connection:48-57 · .week-actions:12-14 · .week-card:59-60 · .week-info:8-17

### css/source/energy-refinements.css  _(287 líneas)_

**Secciones:**

- Facturas: mismos componentes que los contratos, cifras sin desbordar.:1
- Estudio energético: controles compactos y separación entre apartados.:11
- Ultimo dia de ensayo: distintivo compartido y pulso solo en el mensual.:14
- Ventana energética: cabecera fija, scroll del cuerpo, gráficos de un año.:24
- Cada pestaña ocupa su celda completa, igual que en Eventos.:38
- Identidad propia de cada pestaña, sin alterar el sistema general.:41
- Lados explícitos: CSSOM conserva los bordes al copiar la vista al swipe.:51
- Filas de parejas: controles compactos, columnas alineadas.:96
- Navegación: la misma geometría en Home y en las ventanas.:133
- Tarjetas compactas: días visibles y un único estilo para inicio y fin.:144
- Selección por fondo en las subpestañas de Eventos; cada una conserva su tono.:162
- Histórico: esquinas opacas incluso cuando la cabecera queda fija.:196
- El selector de día conserva marco y seis huecos semanales al cambiar de mes.:261
- El ancho del nombre del mes no desplaza las flechas compartidas.:276
- Deshacer acompaña a la ficha de sesión sin tapar sus controles de estado.:279
- Coste sin cobertura calculable: explicación en lugar de un gráfico vacío.:283

**Rangos por prefijo de clase:**
.boda-asg:101-278 · .boda-det:97-100 · .boda-last:15-18 · .contact-shortcuts:204-207 · .data-actions:134-135 · .energy-bar:86-86 · .energy-caption:2-2 · .energy-choice:12-12 · .energy-compare:128-128 · .energy-contract:4-5 · .energy-cost:82-286 · .energy-coverage:73-73 · .energy-extremes:69-69 · .energy-fee:36-37 · .energy-field:7-7 · .energy-fields:9-9 · .energy-info:57-59 · .energy-inline:79-79 · .energy-legend:87-87 · .energy-metric:120-122 · .energy-metrics:119-119 · .energy-overview:61-63 · .energy-period:64-67 · .energy-price:178-183 · .energy-range:88-88 · .energy-reconciliation:72-72 · .energy-scenario:129-129 · .energy-section:56-56 · .energy-supplier:70-123 · .energy-table:3-3 · .energy-tabs:39-50 · .energy-tariff:75-179 · .energy-tax:68-126 · .energy-vat:124-124 · .energy-window:25-118 · .energy-year:6-94 · .ev-btn:141-141 · .ev-cell:272-273 · .ev-day:274-274 · .ev-io:131-131 · .ev-main:159-160 · .ev-order:229-241 · .ev-routine:225-227 · .ev-routines:219-223 · .ev-stat:208-208 · .ev-stats:209-215 · .ev-type:224-224 · .ev-up:250-259 · .ev-upcoming:168-172 · .ev-wk:16-171 · .imp-mode:108-108 · .imp-preview:109-113 · .nav-bar:136-136 · .rut-addition:244-271 · .rut-bulk:189-194 · .rut-card:153-203 · .rut-day:142-148 · .rut-days:145-145 · .rut-dpick:140-269 · .rut-history:185-200 · .rut-hora:149-151 · .rut-month:193-193 · .rut-recovery:139-139 · .rut-routine:155-155 · .rut-session:138-138 · .rut-time:152-152 · .rut-weekdays:146-146 · .sy-body:166-166 · .sy-hdr:253-253

### css/source/home-reminders.css  _(115 líneas)_

**Secciones:**

- Cabecera: título centrado, con un hueco a la izquierda del mismo ancho que Cerrar.:8
- Panel de grupo:14
- Filas:25
- Campana: rellena con alarma, tachada sin ella. Tocarla abre el panel de alarma.:50
- Edición con pulsación larga:56
- Cumpleaños:63
- Pendientes: tareas y avisos:81
- Mis tareas conserva su morado (el de la ventana de tareas): texto, icono, flecha y círculos.:83
- Planes de varios días:100
- Monitoring: primer panel, en fucsia y con un punto que late en la cabecera.:103

**Rangos por prefijo de clase:**
.home-alarm:51-55 · .home-birthday:65-80 · .home-monitoring:106-113 · .home-pending:22-94 · .home-popup:6-97 · .home-reminder:15-105 · .home-task:92-92 · .home-tasks:84-86 · .home-warn:98-99 · .reminders-access:5-5

### css/source/invoices.css  _(127 líneas)_

**Secciones:**

- The two agenda links share their label, width and button style.:1
- Revisar jornadas y cálculo antes de las acciones; caben juntos en móvil.:81

**Rangos por prefijo de clase:**
.dispatch-icon:126-126 · .home-invoice:6-9 · .home-schedule:8-8 · .home-sync:11-23 · .hours-control:3-24 · .hours-export:68-79 · .invoice-action:93-93 · .invoice-actions:39-39 · .invoice-body:28-28 · .invoice-calculation:95-107 · .invoice-card:30-32 · .invoice-config:37-112 · .invoice-confirm:44-44 · .invoice-day:43-43 · .invoice-days:116-122 · .invoice-document:52-52 · .invoice-equals:102-102 · .invoice-error:45-45 · .invoice-eye:64-65 · .invoice-field:34-34 · .invoice-fields:33-55 · .invoice-filename:46-46 · .invoice-kairo:86-125 · .invoice-line:98-101 · .invoice-mail:108-108 · .invoice-money:103-103 · .invoice-month:29-113 · .invoice-note:35-35 · .invoice-send:83-85 · .invoice-sheet:26-92 · .invoice-status:36-36 · .invoice-summary:62-63 · .invoice-tool:109-111 · .invoice-totals:38-115

### css/source/home-status.css  _(77 líneas)_

**Secciones:**

- R8: the two Home panels share spacing, status colors and action geometry.:1
- v566: Acciones se integra con el verde de la semana enviada o programada.:51
- Semanas en duda (v576): ámbar con parpadeo suave y días dudosos con contorno.:54

**Rangos por prefijo de clase:**
.home-invoice:27-44 · .home-panel:2-41 · .home-pending:20-25 · .home-rule:30-31 · .home-status:16-16 · .home-submission:15-45 · .home-week:49-76 · .week-actions:48-71 · .week-card:58-61 · .week-doubt:56-66 · .week-header:55-55

### css/source/invoices-calendar.css  _(29 líneas)_

**Secciones:**


**Rangos por prefijo de clase:**
.invoice-calendar:1-27 · .invoice-month:24-26

### css/source/theme-cream.css  _(90 líneas)_

**Secciones:**

- Bordes suaves en reposo; el color completo identifica la selección.:86

**Rangos por prefijo de clase:**


### css/tasks.css  _(100 líneas)_

**Secciones:**

- Tareas globales: estilos aislados de calendarios y pestañas existentes.:1
- Tarjetas pastel y arrastre con hueco visible.:84

**Rangos por prefijo de clase:**
.home-popup:78-78 · .task-actions:60-63 · .task-colors:90-92 · .task-content:45-47 · .task-date:52-53 · .task-done:48-49 · .task-drag:95-96 · .task-drop:65-66 · .task-editor:57-59 · .task-grip:54-94 · .task-linked:93-93 · .task-more:56-56 · .task-moving:64-64 · .task-row:43-89 · .task-title:46-46 · .tasks-add:38-40 · .tasks-count:17-17 · .tasks-day:50-51 · .tasks-docked:18-19 · .tasks-dragging:97-98 · .tasks-drop:11-15 · .tasks-empty:74-76 · .tasks-fab:4-16 · .tasks-footer:67-68 · .tasks-header:26-31 · .tasks-heading:27-28 · .tasks-list:42-42 · .tasks-move:69-73 · .tasks-open:2-3 · .tasks-overlay:20-24 · .tasks-reminder:79-80 · .tasks-reminders:32-32 · .tasks-sheet:23-25 · .tasks-status:77-77 · .tasks-tabs:34-37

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

