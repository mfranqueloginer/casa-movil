'use strict';
const byId=id=>document.getElementById(id);
const fingerprint='632775727cb7f7b684c5329f54e93e5e278d570db21a5ecf3f2cd776e5086683';
const prefix='https://script.google.com/macros/s/';
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const key='casa.instalacion.v1';
let promptEvent=null, target='';
const notice=s=>byId('info').textContent=s;
const show=(id,on=true)=>byId(id).hidden=!on;
function device(iphone){
  byId('android').setAttribute('aria-pressed',String(!iphone));
  byId('apple').setAttribute('aria-pressed',String(iphone));
  show('play',!iphone); show('ios',iphone);
  show('install',!!promptEvent&&!iphone&&!standalone);
}
byId('android').onclick=()=>device(false);
byId('apple').onclick=()=>device(true);
window.addEventListener('beforeinstallprompt',e=>{
  if(standalone)return;
  e.preventDefault();promptEvent=e;device(false);
});
window.addEventListener('appinstalled',()=>{
  show('how',false);show('install',false);show('platform',false);
  notice('Busca el icono de Casa en tu móvil.');
});
byId('install').onclick=async()=>{
  const p=promptEvent;if(!p)return;
  promptEvent=null;show('install',false);
  try{
    await p.prompt();
    if((await p.userChoice).outcome==='accepted') notice('Instalando Casa…');
    else notice('Puedes volver a instalarla desde el menú de Chrome.');
  }catch{notice('Prueba desde el menú de Chrome.');}
};
function readId(){
  try{return localStorage.getItem(key)||''}catch{return ''}
}
async function connect(value,launch=false){
  const id=value.trim().replace(/^https:\/\/script\.google\.com\/macros\/s\/([a-zA-Z0-9_-]+)\/exec\/?$/,'$1').split('#').pop();
  if(!/^[A-Za-z0-9_-]{50,180}$/.test(id))return false;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id));
  if(Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')!==fingerprint)return false;
  target=prefix+id+'/exec';
  try{localStorage.setItem(key,id)}catch{notice('Activa el almacenamiento de este navegador para recordar este enlace.')}
  byId('open').href=target;
  byId('url').value='';
  show('pair',false);
  if(standalone){show('platform',false);show('how',false)}
  if(launch&&navigator.onLine){
    show('waiting');location.replace(target);
    setTimeout(()=>{show('waiting',false);show('ready')},2300);
  }else{
    show('ready');
    if(!navigator.onLine)notice('Sin conexión. Vuelve a abrir Casa cuando recuperes internet.');
  }
  return true;
}
byId('pair').querySelector('form').onsubmit=async e=>{
  e.preventDefault();notice('');
  if(!await connect(byId('url').value,standalone))notice('Este enlace no coincide con Casa. Copia el de «En tu móvil».');
};
async function init(){
  device(ios);
  if(window!==window.top)return;
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
  if(!window.isSecureContext||!crypto.subtle){notice('Abre el enlace seguro en Chrome o Safari.');return}
  if(!await connect(location.hash.slice(1)||readId(),standalone||new URLSearchParams(location.search).has('inicio'))){
    show('pair');if(location.hash)notice('Comprueba el enlace antes de instalar.');
  }
}
window.addEventListener('online',()=>{if(target)notice('Ya puedes abrir Casa.')});
window.addEventListener('offline',()=>notice('Necesitas internet para abrir el panel privado.'));
window.addEventListener('hashchange',()=>location.reload());
init().catch(()=>{show('pair');notice('Vuelve a abrir el enlace privado en el navegador.')});
