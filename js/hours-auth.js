/* Only the explicit Outlook action requests recovery. Status reads never open the mailbox. */
var HOURS_AUTH_RUN=null,HOURS_AUTH_CODE='';
/* Aprobar desde Gestify: Kairo lanza la notificación y aquí se ve el número. */
function hoursAuthApprovalText(code){return 'Abre Microsoft Authenticator y escribe el número '+code+'.';}
var HOURS_AUTH_PENDING='Kairo sigue comprobando el acceso.';
var HOURS_AUTH_MESSAGES={
  ready:'Acceso a Outlook confirmado.',
  mfa:'Microsoft pide confirmar en Authenticator. Pulsa «Comprobar acceso» para recibir el número.',
  rejected:'Microsoft ha rechazado la contraseña. Actualiza el secreto privado en Kairo.',
  unknown:'Microsoft requiere intervención. Revisa la pantalla de Outlook en Kairo.',
  browser_unavailable:'El navegador de Outlook no está disponible en Kairo.',
  disabled:'La recuperación automática de Outlook está desactivada.'
};
async function hoursAuthPhase(url,request){
  var controller=new AbortController(),timeout=setTimeout(function(){controller.abort();},5000);
  try{
    var options={mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',targetAddressSpace:'local',signal:controller.signal};
    if(request){options.method='POST';options.headers={'Content-Type':'application/json'};options.body=JSON.stringify({action:'check'});}
    var response=await fetch(url+(request?'auth-check':'auth-status'),options);
    if(!response.ok)throw Error('access');
    var data=await response.json(),phase=data.phase;
    if(!Object.hasOwn(HOURS_AUTH_MESSAGES,phase)&&!['checking','waiting','reauthenticating'].includes(phase))throw Error('state');
    /* Número de Authenticator mientras Microsoft espera la aprobación (v663). */
    HOURS_AUTH_CODE=phase==='mfa'&&/^\d{1,3}$/.test(data.code||'')?data.code:'';
    return phase;
  }finally{clearTimeout(timeout);}
}
async function checkHoursAuth(){
  var url=hoursKairoUrl();if(!url)return;
  try{if(await hoursAuthPhase(url,false)==='mfa'&&url===hoursKairoUrl())showToast(HOURS_AUTH_MESSAGES.mfa);}catch(e){}
}
async function requestHoursSyncAccess(onApproval){
  if(HOURS_AUTH_RUN)return HOURS_AUTH_RUN;
  var url=hoursKairoUrl();if(!url)return;
  HOURS_AUTH_RUN=(async function(){
    var phase=await hoursAuthPhase(url,true);
    /* Con número pendiente se sigue esperando (hasta 3 min) a que Ángel lo apruebe. */
    for(var i=0;i<90&&(!HOURS_AUTH_MESSAGES[phase]||phase==='mfa'&&HOURS_AUTH_CODE)&&url===hoursKairoUrl();i++){
      if(HOURS_AUTH_CODE&&onApproval)onApproval(HOURS_AUTH_CODE);
      if(i>=40&&!HOURS_AUTH_CODE)break;
      await new Promise(function(resolve){setTimeout(resolve,2000);});
      phase=await hoursAuthPhase(url,false);
    }
    if(typeof HOME_SYNC_ERROR!=='undefined'){HOME_SYNC_ERROR=phase!=='ready';paintHomeSyncDate();}
    return HOURS_AUTH_MESSAGES[phase]||HOURS_AUTH_PENDING;
  })();
  try{return await HOURS_AUTH_RUN;}finally{HOURS_AUTH_RUN=null;}
}
