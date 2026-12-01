function bindBdayFormEvents(onBack){
  document.getElementById('bdFClose').addEventListener('click',onBack||closeBdayForm);
  var delBtn=document.getElementById('bdFDel');
  if(delBtn){
    delBtn.addEventListener('click',function(){
      if(!BDAY_EDIT)return;
      deleteBdayPerson(BDAY_EDIT);closeBdayForm();
    });
  }
  bindBdayDateFields();
  document.getElementById('bdFSave').addEventListener('click',function(){
    var name=document.getElementById('bdFName').value.trim();
    var day=parseInt(document.getElementById('bdFDay').value,10);
    var month=parseInt(document.getElementById('bdFMonth').value,10);
    var vipChk=document.getElementById('bdFVip');
    var vip=vipChk?vipChk.checked:false;
    if(!name){showToast('El nombre es obligatorio','error');return;}
    var issue=birthdayValidation({name:name,day:day,month:month,vip:vip},BDAY_EDIT);
    if(issue){showToast(issue,'error');return;}
    if(BDAY_EDIT){
      var idx=-1;
      for(var i=0;i<BDAYS.length;i++){
        if(BDAYS[i].name===BDAY_EDIT.name&&BDAYS[i].day===BDAY_EDIT.day&&BDAYS[i].month===BDAY_EDIT.month){idx=i;break;}
      }
      var previous=idx>=0?JSON.parse(JSON.stringify(BDAYS[idx])):null;
      var updated={name:name,day:day,month:month,vip:vip||undefined,categories:bdayReadGroupFields(document.getElementById('bdFWrap'))};
      if(idx!==-1)BDAYS[idx]=updated;
      showToast('Cumplea\u00f1os actualizado','success',function(){
        var current=BDAYS.indexOf(updated);
        if(previous&&current>=0){
          BDAYS[current]=previous;
          appStorage.setItem(BDAY_STORAGE_KEY,JSON.stringify(BDAYS));
          syncVipBdaysToEvents();updateBdayBtn();_bdRefreshBoth();
        }
      });
    } else {
      var newB={name:name,day:day,month:month,categories:bdayReadGroupFields(document.getElementById('bdFWrap'))};
      if(vip)newB.vip=true;
      BDAYS.push(newB);
      showToast('Cumplea\u00f1os a\u00f1adido','success');
    }
    appStorage.setItem(BDAY_STORAGE_KEY,JSON.stringify(BDAYS));
    syncVipBdaysToEvents();
    updateBdayBtn();closeBdayForm();setTimeout(refreshBday,320);
  });
}

/* ── Apertura/cierre ventana ──────────────────────────────── */
function openBday(){
  NAV_BACK=null;var now=new Date();BDAY_YEAR=now.getFullYear();BDAY_MONTH=now.getMonth();
  BDAY_VIEW='upcoming';EV_VIEW='bday';openEventsAt();
}
function closeBday(){closeEvents();}
function refreshBday(){
  if(EV_VIEW==='bday'||EV_VIEW==='birthdays')refreshEvents();
}

function applyBdaySearch(q){
  var today=new Date(),totalVisible=0,firstVisible=true;
  document.querySelectorAll('.bday-month-section').forEach(function(sec){
    var vis=0,todayMarked=false,previousVisible=null,beforeToday=null;
    sec.querySelectorAll('.bday-list-item').forEach(function(item){
      var match=(!q||(item.dataset.sname&&item.dataset.sname.indexOf(q)>=0))&&bdayGroupMatch(BDAYS[+item.dataset.bdayIdx]);
      item.style.display=match?'':'none';
      var isToday=match&&!todayMarked&&+item.dataset.bdayMonth===today.getMonth()+1&&+item.dataset.bdayDay===today.getDate();
      item.classList.remove('bday-before-today');
      item.classList.toggle('bday-today-item',isToday);
      if(isToday)beforeToday=previousVisible;
      if(match)previousVisible=item;
      if(isToday)todayMarked=true;
      if(match)vis++;
    });
    var line=sec.querySelector('.bday-today-line');
    if(line){
      line.hidden=todayMarked;
      if(!todayMarked){
        var sibling=line.previousElementSibling;
        while(sibling&&!sibling.classList.contains('bday-month-hdr')){
          if(sibling.classList.contains('bday-list-item')&&sibling.style.display!=='none'){beforeToday=sibling;break;}
          sibling=sibling.previousElementSibling;
        }
      }
    }
    if(beforeToday)beforeToday.classList.add('bday-before-today');
    totalVisible+=vis;
    sec.style.display=vis||line?'':'none';
    sec.classList.toggle('bday-first-month',!!(vis||line)&&firstVisible);
    if(vis||line)firstVisible=false;
  });
  updateBdayGroupStatus(totalVisible);
}

function bindBdayEvents(){
  bindBdayGroupTools();
  bindBdayGroupEdit();
  applyBdaySearch(BDAY_SEARCH.toLowerCase());
  var listTabs=document.querySelector('#eventsOverlay .bday-sub-tabs');
  if(listTabs){
    var updateListOffset=function(){listTabs.parentElement.style.setProperty('--bday-tabs-height',listTabs.offsetHeight+'px');};
    updateListOffset();
    if(listTabs.parentElement._bdayResize)listTabs.parentElement._bdayResize.disconnect();
    if(typeof ResizeObserver!=='undefined'){
      var listObserver=new ResizeObserver(function(){if(!listTabs.isConnected){listObserver.disconnect();return;}updateListOffset();});
      listObserver.observe(listTabs);listTabs.parentElement._bdayResize=listObserver;
    }
  }
  var bdBackEl=document.getElementById('bdBack');
  if(bdBackEl)bdBackEl.addEventListener('click',function(){
    if(NAV_BACK){var fn=NAV_BACK;NAV_BACK=null;fn();}else{closeBday();}
  });

  var prevBtn=document.getElementById('bdPrev');
  if(prevBtn)prevBtn.addEventListener('click',function(){
    BDAY_MONTH--;if(BDAY_MONTH<0){BDAY_MONTH=11;BDAY_YEAR--;}refreshBday();
  });
  var nextBtn=document.getElementById('bdNext');
  if(nextBtn)nextBtn.addEventListener('click',function(){
    BDAY_MONTH++;if(BDAY_MONTH>11){BDAY_MONTH=0;BDAY_YEAR++;}refreshBday();
  });
  var todayBtn=document.getElementById('bdToday');
  var calVip=document.getElementById('bdCalVip');
  if(calVip)calVip.onchange=function(){BDAY_CAL_VIP=calVip.checked;refreshBday();};
  if(todayBtn)todayBtn.addEventListener('click',function(){
    var n=new Date();BDAY_YEAR=n.getFullYear();BDAY_MONTH=n.getMonth();refreshBday();
  });
  // Listener global para cerrar el minimenu al clicar fuera (se añade una sola vez)
  if(!_bdCtrlDocListenerAdded){
    _bdCtrlDocListenerAdded=true;
    document.addEventListener('click',function(e){
      if(!e.target.closest('.bday-inline-ctrl')){
        var ctrl=document.querySelector('.bday-inline-ctrl');
        if(ctrl){
          ctrl.remove();
          if(_bdPendingRefresh){_bdPendingRefresh=false;refreshBday();}
        }
      }
    });
  }
  function _bdResetScroll(){var b=document.querySelector('#eventsOverlay .sy-body');if(b)b.scrollTop=0;}
  /* Deja el día actual bajo las pestañas y el mes que acompaña al scroll. */
  function _bdScrollToToday(){
    var body=document.querySelector('#eventsOverlay .sy-body');
    if(!body)return;
    var sec=body.querySelector('.bday-today-item,.bday-today-line:not([hidden])');
    if(!sec){body.scrollTop=0;return;}
    var header=sec.closest('.bday-month-section').querySelector('.bday-month-hdr');
    body.scrollTop=Math.max(0,body.scrollTop+sec.getBoundingClientRect().top-body.getBoundingClientRect().top-(body.querySelector('.bday-sub-tabs')?.offsetHeight||0)-header.offsetHeight-16);
  }
  document.getElementById('bdViewUpcoming').addEventListener('click',function(){BDAY_SEARCH='';BDAY_FILTER_VIP='all';BDAY_EDIT_VIP=false;BDAY_VIP_PENDING=null;cancelBdayGroupEdit();BDAY_VIEW='upcoming';refreshBday();_bdResetScroll();});
  document.getElementById('bdViewCal').addEventListener('click',function(){BDAY_SEARCH='';BDAY_FILTER_VIP='all';BDAY_EDIT_VIP=false;BDAY_VIP_PENDING=null;cancelBdayGroupEdit();BDAY_VIEW='cal';refreshBday();_bdResetScroll();});
  document.getElementById('bdViewList').addEventListener('click',function(){BDAY_VIP_PENDING=null;BDAY_EDIT_VIP=false;cancelBdayGroupEdit();BDAY_VIEW='list';BDAY_LIST_TOP=true;refreshBday();_bdScrollToToday();});
  // Filter chips: Todos / Solo VIP / Sin VIP
  var showGroups=document.getElementById('bdShowGroups');
  if(showGroups)showGroups.onclick=function(){BDAY_SHOW_GROUPS=!BDAY_SHOW_GROUPS;refreshBday();};
  var bdVipOnlyEl=document.getElementById('bdVipOnly');
  if(bdVipOnlyEl)bdVipOnlyEl.addEventListener('click',function(){BDAY_FILTER_VIP=BDAY_FILTER_VIP==='vip'?'all':'vip';BDAY_SEARCH='';refreshBday();});
  var bdVipNoneEl=document.getElementById('bdVipNone');
  if(bdVipNoneEl)bdVipNoneEl.addEventListener('click',function(){BDAY_FILTER_VIP=BDAY_FILTER_VIP==='novip'?'all':'novip';BDAY_SEARCH='';refreshBday();});
  // Botón "Editar VIPs" / "✓ Listo": entra en modo edición O guarda y sale
  var editVipEl=document.getElementById('bdEditVip');
  if(editVipEl)editVipEl.addEventListener('click',function(){
    if(BDAY_EDIT_VIP){
      // "✓ Listo" → aplica BDAY_VIP_PENDING, guarda y refresca
      if(BDAY_VIP_PENDING!==null){
        Object.keys(BDAY_VIP_PENDING).forEach(function(k){
          var i=parseInt(k,10);
          if(i>=0&&i<BDAYS.length){
            if(BDAY_VIP_PENDING[k])BDAYS[i].vip=true;else delete BDAYS[i].vip;
          }
        });
        appStorage.setItem(BDAY_STORAGE_KEY,JSON.stringify(BDAYS));
        syncVipBdaysToEvents();updateBdayBtn();
      }
      BDAY_EDIT_VIP=false;BDAY_VIP_PENDING=null;refreshBday();
    } else {
      // Entra en modo edición (UN solo refresco para cambiar la etiqueta del botón)
      BDAY_EDIT_VIP=true;BDAY_VIP_PENDING={};refreshBday();
    }
  });
  // Botón "Cancelar" — descarta cambios pendientes y sale del modo edición
  var cancelEditEl=document.getElementById('bdCancelEdit');
  if(cancelEditEl)cancelEditEl.addEventListener('click',function(){
    BDAY_EDIT_VIP=false;BDAY_VIP_PENDING=null;cancelBdayGroupEdit();refreshBday();
  });
  var srch=document.getElementById('bdSearch');
  if(srch){
    if(BDAY_SEARCH){srch.value=BDAY_SEARCH;applyBdaySearch(BDAY_SEARCH);}
    srch.addEventListener('input',function(){
      BDAY_SEARCH=this.value.trim().toLowerCase();
      applyBdaySearch(BDAY_SEARCH);
    });
  }
  var addBtn=document.getElementById('bdAdd');
  if(addBtn)addBtn.addEventListener('click',function(){openBdayForm(null);});
  // Clic en día vacío del calendario → abre formulario con día/mes pre-rellenos
  document.querySelectorAll('.bday-cell[data-cal-day]').forEach(function(cell){
    cell.addEventListener('click',function(e){
      if(e.target.closest('.bday-badge,.bday-day-more'))return; // dejar que el badge maneje su propio clic
      var day=parseInt(cell.dataset.calDay,10);
      var month=parseInt(cell.dataset.calMonth,10);
      if(!isNaN(day)&&!isNaN(month)){if(bdayCalendarPeople(day,month).length)openBdayCalendarDay(day,month);else openBdayForm(null,day,month);}
    });
  });
  document.querySelectorAll('[data-bday-day-list]').forEach(function(button){
    button.onclick=function(e){e.stopPropagation();openBdayCalendarDay(+button.dataset.bdayDayList,+button.dataset.month);};
  });
  // Clicks en badges del calendario
  document.querySelectorAll('.bday-badge[data-bday-name]').forEach(function(badge){
    badge.addEventListener('click',function(e){
      e.stopPropagation();
      var b=null;
      var idx=parseInt(badge.dataset.bdayIdx,10);
      if(!isNaN(idx)&&idx>=0&&idx<BDAYS.length){b=BDAYS[idx];}
      if(!b){
        var name=badge.dataset.bdayName;
        var day=parseInt(badge.dataset.bdayDay,10);
        var month=parseInt(badge.dataset.bdayMonth,10);
        for(var i=0;i<BDAYS.length;i++){if(BDAYS[i].name===name&&BDAYS[i].day===day&&BDAYS[i].month===month){b=BDAYS[i];break;}}
        if(!b)b={name:name,day:day,month:month};
      }
      openBdayDetail(b);
    });
  });
  // Clicks en lista por meses → detail (o toggle VIP en modo edición)
  document.querySelectorAll('.bday-list-item[data-bday-name]').forEach(function(item){
    item.addEventListener('touchstart',function(){
      _bdLpFired=false;
      if(BDAY_EDIT_GROUP||BDAY_EDIT_VIP)return;
      var bidx=parseInt(item.dataset.bdayIdx,10);
      var b2=(!isNaN(bidx)&&bidx>=0&&bidx<BDAYS.length)?BDAYS[bidx]:null;
      if(!b2){var n=item.dataset.bdayName;var dd=parseInt(item.dataset.bdayDay,10);var dm=parseInt(item.dataset.bdayMonth,10);
        for(var i2=0;i2<BDAYS.length;i2++){if(BDAYS[i2].name===n&&BDAYS[i2].day===dd&&BDAYS[i2].month===dm){b2=BDAYS[i2];break;}}
        if(!b2)b2={name:n,day:dd,month:dm};}
      var _self=item;
      _bdLpTimer=setTimeout(function(){_bdLpTimer=null;_bdLpFired=true;_showBdayInlineCtrl(_self,b2);},500);
    },{passive:true});
    item.addEventListener('touchend',function(){if(_bdLpTimer){clearTimeout(_bdLpTimer);_bdLpTimer=null;}});
    item.addEventListener('touchmove',function(){if(_bdLpTimer){clearTimeout(_bdLpTimer);_bdLpTimer=null;}});
    item.addEventListener('click',function(e){
      if(_bdLpFired){_bdLpFired=false;return;}
      e.stopPropagation();
      var idx=parseInt(item.dataset.bdayIdx,10);
      if(BDAY_EDIT_GROUP){toggleBdayGroupPerson(item,idx);return;}
      if(BDAY_EDIT_VIP){
        // En modo edición: toggle VIP visual (DOM directo, sin refreshBday para evitar scroll)
        if(!isNaN(idx)&&idx>=0&&idx<BDAYS.length&&BDAY_VIP_PENDING!==null){
          var curEff=BDAY_VIP_PENDING.hasOwnProperty(idx)?BDAY_VIP_PENDING[idx]:!!BDAYS[idx].vip;
          var newEff=!curEff;
          BDAY_VIP_PENDING[idx]=newEff;
          // Toggle CSS dim/active sin re-render
          item.classList.remove(newEff?'bday-list-vip-dim':'bday-list-vip-active');
          item.classList.add(newEff?'bday-list-vip-active':'bday-list-vip-dim');
          // Añadir/quitar logo VIP dentro del span del nombre
          var nameSpan=item.querySelector('.bday-list-name');
          if(nameSpan){
            var existingImg=nameSpan.querySelector('.bday-vip-img');
            if(newEff){
              if(!existingImg){
                var vipImg=document.createElement('img');
                vipImg.src='./VIP.png';vipImg.className='bday-vip-img';vipImg.alt='VIP';
                nameSpan.appendChild(vipImg);
              }
            } else {
              if(existingImg)existingImg.remove();
            }
          }
        }
        return;
      }
      // Si hay un minimenu abierto, cerrarlo sin abrir el detalle de B
      var prevCtrl=document.querySelector('.bday-inline-ctrl');
      if(prevCtrl){prevCtrl.remove();return;}
      var b=null;
      if(!isNaN(idx)&&idx>=0&&idx<BDAYS.length){b=BDAYS[idx];}
      if(!b){
        var name=item.dataset.bdayName;
        var day=parseInt(item.dataset.bdayDay,10);
        var month=parseInt(item.dataset.bdayMonth,10);
        for(var i=0;i<BDAYS.length;i++){if(BDAYS[i].name===name&&BDAYS[i].day===day&&BDAYS[i].month===month){b=BDAYS[i];break;}}
        if(!b)b={name:name,day:day,month:month};
      }
      openBdayDetail(b);
    });
  });
  bindBdayUpcoming(document.getElementById('eventsContent'));
  // Export
  var bdExportEl=document.getElementById('bdExport');
  if(bdExportEl)bdExportEl.addEventListener('click',function(){
    if(!BDAYS.length){showToast('No hay cumplea\u00f1os para exportar','error');return;}
    shareOrDownload(new Blob([JSON.stringify(BDAYS,null,2)],{type:'application/json'}),'gestify-cumpleanos.json');
  });
  /* Swipe: navegar mes anterior/siguiente (bdPrev/bdNext solo existen en vista cal) */
  addSwipe(document.querySelector('#eventsOverlay .ev-bday-body'),function(){
    var b=document.getElementById('bdNext');if(b)b.click();
  },function(){
    var b=document.getElementById('bdPrev');if(b)b.click();
  });
}

/* Compartido por Cumpleanos y Eventos: mismos gestos y acciones. */
function bindBdayUpcoming(root){
  var vip=root.querySelector('.bday-up-vip');
  if(vip)vip.addEventListener('change',function(){BDAY_UP_VIP=this.checked;_bdRefreshBoth();});
  // Próximos abre la misma ficha de consulta que la lista.
  root.querySelectorAll('.bday-upcoming-item[data-bday-name]').forEach(function(item){
    item.addEventListener('touchstart',function(){
      _bdLpFired=false;
      if(BDAY_EDIT_GROUP||BDAY_EDIT_VIP)return;
      var bidxUp2=parseInt(item.dataset.bdayIdx,10);
      var b2=(!isNaN(bidxUp2)&&bidxUp2>=0&&bidxUp2<BDAYS.length)?BDAYS[bidxUp2]:null;
      if(!b2){
        var n=item.dataset.bdayName;var dd=parseInt(item.dataset.bdayDay,10);var dm=parseInt(item.dataset.bdayMonth,10);
        for(var i2=0;i2<BDAYS.length;i2++){if(BDAYS[i2].name===n&&BDAYS[i2].day===dd&&BDAYS[i2].month===dm){b2=BDAYS[i2];break;}}
        if(!b2)b2={name:n,day:dd,month:dm};
      }
      var _self=item;
      _bdLpTimer=setTimeout(function(){_bdLpTimer=null;_bdLpFired=true;_showBdayInlineCtrl(_self,b2);},500);
    },{passive:true});
    item.addEventListener('touchend',function(){if(_bdLpTimer){clearTimeout(_bdLpTimer);_bdLpTimer=null;}});
    item.addEventListener('touchmove',function(){if(_bdLpTimer){clearTimeout(_bdLpTimer);_bdLpTimer=null;}});
    item.addEventListener('click',function(){
      if(_bdLpFired){_bdLpFired=false;return;}
      var prev=document.querySelector('.bday-inline-ctrl');
      if(prev){prev.remove();return;}
      /* Bug 1 fix: usar índice directo para evitar ambigüedad con dos VIPs el mismo día */
      var bidxUp=parseInt(item.dataset.bdayIdx,10);
      var b=null;
      if(!isNaN(bidxUp)&&bidxUp>=0&&bidxUp<BDAYS.length){b=BDAYS[bidxUp];}
      if(!b){
        var name=item.dataset.bdayName;
        var day=parseInt(item.dataset.bdayDay,10);
        var month=parseInt(item.dataset.bdayMonth,10);
        for(var i=0;i<BDAYS.length;i++){if(BDAYS[i].name===name&&BDAYS[i].day===day&&BDAYS[i].month===month){b=BDAYS[i];break;}}
        if(!b)b={name:name,day:day,month:month};
      }
      openBdayDetail(b);
    });
  });
}

function bdayPanelHost(){
  /* Desde Recordatorios el panel se abre encima de ellos. */
  var home=document.getElementById('homePopup');if(home&&home.style.display==='flex')return home;
  var events=document.getElementById('eventsOverlay');
  return events&&events.classList.contains('open')?events:document.body;
}

function openBdayCalendarDay(day,month){
  function close(){cerrarPanel('bdDayWrap','bdDayOv');}
  var wrap=abrirPanel('bdDayWrap',renderBdayCalendarDay(day,month),{contenedor:bdayPanelHost(),overlay:'bdDayOv',alCerrar:close});
  wrap.querySelector('#bdDayClose').onclick=close;
  wrap.querySelectorAll('[data-day-person]').forEach(function(button){button.onclick=function(){
    bdaySwitchPanel('bdDayWrap',function(){openBdayDetail(BDAYS[+button.dataset.dayPerson]);});
  };});
  wrap.querySelector('#bdDayAdd').onclick=function(){bdaySwitchPanel('bdDayWrap',function(){openBdayForm(null,day,month);});};
}
