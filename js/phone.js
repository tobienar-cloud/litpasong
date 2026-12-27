// ເບີໂທລູກຄ້າ: ພິມ 8 ຕົວເລກ ບໍ່ຕ້ອງໃສ່ 020 (27/12/2026) — ກົດດຽວກັບ src/phone.ts ໃນແອັບ
function phone8(t){
  var d=String(t||'').replace(/[^0-9]/g,'');
  if(d.length>8)d=d.replace(/^856/,'');
  if(/^020/.test(d))d=d.slice(3);else if(d.length>8)d=d.replace(/^20/,'');
  if(d.length>2)d=d.replace(/^0+/,'');
  return d.slice(0,8);
}
function phoneOk(p){return /^[1-9][0-9]{7}$/.test(p);}
var PHONE_ERR='ເບີໂທຕ້ອງມີ 8 ຕົວເລກ (ບໍ່ຕ້ອງໃສ່ 020)';
function phoneInput(id){
  var i=document.getElementById(id),w=document.createElement('span'),b=document.createElement('b'),n=document.createElement('small');
  w.style.cssText='display:flex;align-items:stretch';
  b.textContent='020';b.style.cssText='display:flex;align-items:center;padding:0 14px;background:#f3e3d3;color:#2b1315;border-radius:10px 0 0 10px';
  i.parentNode.insertBefore(w,i);w.appendChild(b);w.appendChild(i);w.parentNode.insertBefore(n,w.nextSibling);
  i.style.borderRadius='0 10px 10px 0';i.style.flex='1';i.style.minWidth='0';i.style.width='0';
  function f(){var v=phone8(i.value);if(v!==i.value)i.value=v;n.textContent=phoneOk(v)?'✓ ຄົບ 8 ຕົວແລ້ວ':'ບໍ່ຕ້ອງໃສ່ 020 · ພິມແລ້ວ '+v.length+'/8 ຕົວ';}
  i.addEventListener('input',f);i.addEventListener('change',f);f();
}
