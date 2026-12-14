/* v648 — Céntimos alineados (Ángel, 14/12/2026).
   Las cifras de dinero redondas se escriben sin «,00» (fc, fcPlain, invoiceMoney, energyNumber).
   Excepción: si en la misma columna de una tabla, o en la misma lista de elementos hermanos,
   alguna cifra lleva céntimos, las redondas recuperan el «,00» para que la columna se lea igual.
   Se aplica una sola vez, aquí, sobre lo ya pintado: los renders no cambian. */
var MONEY_TEXT_RE=/^\s*([+\-−]?(?:\d{1,3}(?:\.\d{3})+|\d+))(,\d{2})?(\s?€.*)$/;

/* Grupo de una cifra: su columna si está en una tabla; si no, la lista de hermanos con la misma
   clase (subiendo como mucho cuatro niveles) y su posición dentro de cada elemento. */
function _moneyGroupKey(el,ids){
  function id(node){if(!ids.has(node))ids.set(node,ids.size+1);return ids.get(node);}
  var cell=el.closest('td,th');
  if(cell&&cell.closest('table'))return 't'+id(cell.closest('table'))+':'+cell.cellIndex;
  /* Ruta de la cifra dentro de su fila (etiquetas), para no mezclar cifras de distinto papel. */
  var item=el,path=[el.tagName];
  for(var i=0;i<4&&item&&item.parentElement;i++){
    var p=item.parentElement,tag=item.tagName;
    var same=Array.prototype.filter.call(p.children,function(c){return c.tagName===tag;});
    if(same.length>1){
      /* Solo filas apiladas (una columna): tarjetas en rejilla son cifras independientes. */
      var r0=same[0].getBoundingClientRect(),left=Math.round(r0.left),top=Math.round(r0.top);
      if(same.every(function(c){return Math.round(c.getBoundingClientRect().left)===left;}))return 'l'+id(p)+':'+path.join('>');
      /* Hermanos en la misma fila (etiqueta y cifra): se sigue subiendo; en rejilla, se para. */
      if(!same.every(function(c){return Math.round(c.getBoundingClientRect().top)===top;}))return null;
      /* Si otro de la fila también tiene cifra, son cifras paralelas (tarjetas), no etiqueta y valor. */
      if(same.some(function(c){return c!==item&&/\d\s?€/.test(c.textContent);}))return null;
    }
    item=p;path.unshift(p.tagName);
  }
  return null;
}
function moneyAlignCents(root){
  if(!root||!root.querySelectorAll)return;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return MONEY_TEXT_RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;}});
  var groups={},ids=new Map(),node;
  while((node=walker.nextNode())){
    var el=node.parentElement;if(!el||el.closest('input,textarea,select,script,style'))continue;
    var key=_moneyGroupKey(el,ids);if(!key)continue;
    (groups[key]=groups[key]||[]).push(node);
  }
  Object.keys(groups).forEach(function(k){
    var list=groups[k];if(list.length<2)return;
    var cents=list.some(function(n){return MONEY_TEXT_RE.exec(n.nodeValue)[2];});
    if(!cents)return;
    list.forEach(function(n){var m=MONEY_TEXT_RE.exec(n.nodeValue);if(!m[2])n.nodeValue=n.nodeValue.replace(m[1]+m[3],m[1]+',00'+m[3]);});
  });
}
/* Revisa lo que se va pintando, una vez por fotograma. */
(function(){
  if(typeof MutationObserver==='undefined'||typeof document==='undefined')return;
  /* Un cambio puede alterar una columna entera (p. ej. mostrar importes ocultos): se revisa toda
     la página, como mucho una vez por fotograma y solo si lo añadido contiene un «€». */
  var frame=0;
  function flush(){frame=0;moneyAlignCents(document.body);}
  function start(){
    new MutationObserver(function(records){
      if(frame)return;
      var money=records.some(function(r){return Array.prototype.some.call(r.addedNodes,function(n){return (n.textContent||'').indexOf('€')>=0;});});
      if(money)frame=requestAnimationFrame(flush);
    }).observe(document.body,{childList:true,subtree:true});
    moneyAlignCents(document.body);
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
