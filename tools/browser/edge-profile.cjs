/* Perfiles fijos de Edge para Playwright en Windows.

   Por qué: Edge comprueba, la primera vez que arranca con un perfil nuevo, si la
   contraseña de Windows está en blanco. Lo hace con un inicio de sesión de
   contraseña vacía que Windows anota como fallido (evento 4625) y cuenta para el
   bloqueo de la cuenta (10 intentos en 10 minutos). Playwright crea un perfil
   temporal en cada arranque, así que cada worker de cada ejecución sumaba un
   intento: el 14/12/2026 la batería completa bloqueó la cuenta de Ángel.
   El resultado queda guardado en el perfil: reutilizándolo, solo el primer
   arranque de cada perfil cuenta (medido el 15/12/2026).

   Cómo: una reserva compartida de perfiles (`slot-N`), cada uno con un candado
   para que dos Edge nunca abran el mismo a la vez. Las pruebas no usan el perfil:
   trabajan en contextos nuevos (`browser.newContext()`), igual de aislados que con
   `chromium.launch()`. El perfil solo guarda el estado propio de Edge. */
const fs=require('fs'),os=require('os'),path=require('path');
const {channel:defaultChannel}=require('./browser-channel.cjs');

const ROOT=process.env.GESTIFY_EDGE_PROFILES||path.join(process.env.LOCALAPPDATA||os.tmpdir(),'gestify-playwright','edge-profiles');
const SLOTS=64;

function alive(pid){
  try{process.kill(pid,0);return true;}catch(e){return e.code==='EPERM';}
}

/* Reserva el primer perfil libre. Un candado de un proceso que ya no existe se
   considera abandonado y se recupera. */
function acquireProfile(){
  fs.mkdirSync(ROOT,{recursive:true});
  for(let i=0;i<SLOTS;i++){
    const dir=path.join(ROOT,'slot-'+i),lock=dir+'.lock';
    for(let attempt=0;attempt<2;attempt++){
      try{
        fs.writeFileSync(lock,String(process.pid),{flag:'wx'});
        let released=false;
        const release=()=>{if(released)return;released=true;try{if(fs.readFileSync(lock,'utf8')===String(process.pid))fs.unlinkSync(lock);}catch{}process.removeListener('exit',release);};
        process.on('exit',release);
        return {dir,release};
      }catch(e){
        if(e.code!=='EEXIST')throw e;
        const owner=parseInt(fs.readFileSync(lock,'utf8'),10);
        if(owner&&alive(owner))break;
        try{fs.unlinkSync(lock);}catch{}
      }
    }
  }
  throw new Error('No hay perfil de Edge libre en '+ROOT+' ('+SLOTS+' ocupados).');
}

/* El resultado de la comprobación vive en `Local State` → `password_manager`
   (`os_password_blank`, `os_password_last_changed`). Un perfil nuevo que ya lo
   trae no vuelve a comprobar: así solo el primer perfil de la reserva cuesta un
   intento fallido. Si la contraseña cambia, Edge repite la comprobación una vez
   por perfil y actualiza el dato. */
function seedSource(){
  let best=null,bestTime=0;
  for(let i=0;i<SLOTS;i++){
    const file=path.join(ROOT,'slot-'+i,'Local State');
    try{
      const time=fs.statSync(file).mtimeMs,pm=JSON.parse(fs.readFileSync(file,'utf8')).password_manager;
      if(pm&&'os_password_blank' in pm&&'os_password_last_changed' in pm&&time>bestTime){best=pm;bestTime=time;}
    }catch{}
  }
  return best;
}

function seedProfile(dir,pm){
  const file=path.join(dir,'Local State');
  if(!pm||fs.existsSync(file))return;
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(file,JSON.stringify({password_manager:pm}));
}

const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* Si ningún perfil tiene aún el dato, abre y cierra uno solo. Los demás procesos
   esperan a que termine en vez de estrenar perfiles a la vez. */
async function ensureSeed(browserType,options){
  const ready=seedSource();
  if(ready)return ready;
  fs.mkdirSync(ROOT,{recursive:true});
  const lock=path.join(ROOT,'seed.lock');
  try{fs.writeFileSync(lock,String(process.pid),{flag:'wx'});}
  catch(e){
    if(e.code!=='EEXIST')throw e;
    for(let i=0;i<240;i++){
      const pm=seedSource();
      if(pm)return pm;
      let owner=0;
      try{owner=parseInt(fs.readFileSync(lock,'utf8'),10);}catch{return ensureSeed(browserType,options);}
      if(!alive(owner)){try{fs.unlinkSync(lock);}catch{}return ensureSeed(browserType,options);}
      await wait(500);
    }
    return null;
  }
  try{
    const {dir,release}=acquireProfile();
    try{
      const context=await browserType.launchPersistentContext(dir,{headless:true,...options,channel:'msedge'});
      await context.close();
    }finally{release();}
  }finally{try{fs.unlinkSync(lock);}catch{}}
  return seedSource();
}

async function openEdgeProfile(browserType,options){
  const pm=await ensureSeed(browserType,options);
  const {dir,release}=acquireProfile();
  try{
    seedProfile(dir,pm);
    const context=await browserType.launchPersistentContext(dir,{headless:true,...options,channel:'msedge'});
    return {context,release};
  }catch(e){release();throw e;}
}

/* Abre Edge con un perfil reservado y devuelve el navegador. Al cerrarlo se libera
   el perfil. El contexto del propio perfil no se usa: abre contextos nuevos. */
async function launchEdge(browserType,options={}){
  const {context,release}=await openEdgeProfile(browserType,options);
  const browser=context.browser();
  browser.on('disconnected',release);
  return browser;
}

/* Sustituto de `chromium.launch()` para scripts y pruebas: con Edge usa un perfil
   reservado; con otro canal (CI usa Chrome) lanza como siempre. */
async function launchBrowser(browserType,options={}){
  const channel='channel' in options?options.channel:defaultChannel;
  if(channel==='msedge')return launchEdge(browserType,options);
  return browserType.launch({headless:true,...options,channel});
}

/* Contexto persistente para pruebas que necesitan un perfil real (no incógnito):
   con Edge reutiliza un perfil reservado y borra antes los datos del sitio, para
   empezar igual de limpio que con un perfil nuevo. */
async function launchProfileContext(browserType,fallbackDir,origin,options={}){
  const channel='channel' in options?options.channel:defaultChannel;
  if(channel!=='msedge')return browserType.launchPersistentContext(fallbackDir,{headless:true,...options,channel});
  const {context,release}=await openEdgeProfile(browserType,options);
  context.on('close',release);
  await context.clearCookies();
  const page=context.pages()[0]||await context.newPage();
  const cdp=await context.newCDPSession(page);
  await cdp.send('Storage.clearDataForOrigin',{origin,storageTypes:'all'});
  await cdp.detach();
  return context;
}

module.exports={acquireProfile,seedProfile,seedSource,launchEdge,launchBrowser,launchProfileContext,PROFILE_ROOT:ROOT};
