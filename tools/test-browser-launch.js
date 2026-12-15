/* Edge con perfil reservado (ver tools/browser/edge-profile.cjs).
   1. Ninguna herramienta abre el navegador por su cuenta: con un perfil temporal,
      cada arranque de Edge suma un inicio de sesión fallido en Windows.
   2. La reserva no entrega el mismo perfil dos veces y recupera los candados
      de procesos que ya no existen. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('fs'),os=require('os'),path=require('path');

const ROOT=path.join(__dirname,'..');
const files=[];
(function walk(dir){
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    if(e.name==='node_modules'||e.name.startsWith('.'))continue;
    const p=path.join(dir,e.name);
    if(e.isDirectory())walk(p);
    else if(/\.(c|m)?js$/.test(e.name))files.push(p);
  }
})(path.join(ROOT,'tools'));

const OWN=path.join(ROOT,'tools','browser','edge-profile.cjs');
const offenders=[];
for(const f of files){
  if(f===OWN||f===__filename)continue;
  const src=fs.readFileSync(f,'utf8'),rel=path.relative(ROOT,f).replace(/\\/g,'/');
  if(/\b(chromium|browserType)\.launch\(|\.launchPersistentContext\(|\.launchServer\(/.test(src))offenders.push(rel+': lanza el navegador sin launchBrowser/launchProfileContext');
  if(/\.spec\.js$/.test(f)&&/require\(['"]@playwright\/test['"]\)/.test(src))offenders.push(rel+": importa @playwright/test; usar require('./fixtures.cjs')");
}
assert.deepEqual(offenders,[],'Lanzamientos de navegador fuera de edge-profile.cjs:\n'+offenders.join('\n'));

// Reserva de perfiles en una carpeta temporal propia.
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'edge-profiles-test-'));
process.env.GESTIFY_EDGE_PROFILES=tmp;
delete require.cache[OWN];
const {acquireProfile}=require(OWN);
const a=acquireProfile(),b=acquireProfile();
assert.notEqual(a.dir,b.dir,'dos reservas a la vez reciben perfiles distintos');
a.release();
assert.equal(acquireProfile().dir,a.dir,'un perfil liberado se vuelve a usar');
fs.writeFileSync(path.join(tmp,'slot-5.lock'),'999999');
for(let i=2;i<5;i++)acquireProfile();
assert.equal(acquireProfile().dir,path.join(tmp,'slot-5'),'el candado de un proceso inexistente se recupera');
// Siembra: un perfil nuevo hereda el resultado guardado más reciente y uno usado no se toca.
const {seedProfile,seedSource}=require(OWN);
assert.equal(seedSource(),null,'sin perfiles usados no hay dato que sembrar');
const pm={os_password_blank:false,os_password_last_changed:'13436103423936779'};
fs.mkdirSync(path.join(tmp,'slot-0'),{recursive:true});
fs.writeFileSync(path.join(tmp,'slot-0','Local State'),JSON.stringify({otra:1,password_manager:pm}));
assert.deepEqual(seedSource(),pm);
seedProfile(path.join(tmp,'slot-9'),seedSource());
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(tmp,'slot-9','Local State'),'utf8')),{password_manager:pm});
seedProfile(path.join(tmp,'slot-0'),{os_password_blank:true,os_password_last_changed:'1'});
assert.equal(JSON.parse(fs.readFileSync(path.join(tmp,'slot-0','Local State'),'utf8')).otra,1,'no pisa un perfil usado');
fs.rmSync(tmp,{recursive:true,force:true});

console.log('Navegador: '+files.length+' archivos sin lanzamientos sueltos; reserva de perfiles OK');
