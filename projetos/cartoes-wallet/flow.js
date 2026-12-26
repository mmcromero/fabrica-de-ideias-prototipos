// Protótipo: tudo fica neste navegador. Nada é enviado nem cobrado.
import {imgData} from './image-prep.mjs';
import {takeDraft,clearDraft} from './draft.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],page=document.body.dataset.page;
const KEY='cartoes-wallet-proto',base={order:null,coupons:[{code:'BEMVINDO100',percent:100,used:false},{code:'AMIGO50',percent:50,used:false}]};
let db=structuredClone(base);try{db={...db,...JSON.parse(localStorage.getItem(KEY))};}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));}catch{}};
const money=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const demo={name:'Café Aurora',description:'Cafés especiais e pães de fermentação natural.',color:'#43291c',logo:'landing/cafe-logo.svg',hero:'landing/cafe-hero.svg'};
function phone(c){
 const v=$('.phone.mine .screen');if(!v)return;v.style.setProperty('--card',c.color);
 v.querySelector('.ct').textContent=c.name||'Seu negócio';v.querySelector('.sh').textContent=c.description||'O que você faz aparece aqui';
 v.querySelector('.logo').replaceChildren(c.logo?Object.assign(new Image(),{src:c.logo,alt:''}):'Seu logo');
 const h=v.querySelector('.hero-art');h.hidden=!c.hero;if(c.hero)h.src=c.hero;
}
async function read(input){const r=await imgData(input.files[0],input.name);return 'data:'+r.type+';base64,'+r.data;}

if(page==='comprar'){
 const f=$('#order'),img={logo:null,hero:null},pending={};let coupon=null,step=1;
 const total=()=>12000-(coupon?Math.round(12000*coupon.percent/100):0);
 const data=()=>({name:f.elements.name.value.trim(),description:f.elements.description.value.trim(),color:f.elements.color.value,...img});
 const paint=()=>phone(data());
 function go(n){
  $('#msg').textContent='';
  if(n>step){for(const i of f.querySelectorAll(`[data-step="${step}"] input`))if(!i.checkValidity()){i.reportValidity();return;}
   if(step===2&&!['whatsapp','instagram','website'].some(k=>f.elements[k].value.trim())){$('#msg').textContent='Informe um contato: WhatsApp, Instagram ou site.';return;}}
  step=n;all('[data-step]').forEach(s=>s.hidden=+s.dataset.step!==n);all('#steps li').forEach((li,i)=>{li.className=i===n-1?'on':i<n-1?'ok':'';});scrollTo(0,0);
 }
 all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
 f.addEventListener('input',paint);
 for(const k of ['logo','hero'])f.elements[k].addEventListener('change',()=>{const input=f.elements[k];if(!input.files[0])return;
  pending[k]=read(input).then(u=>{img[k]=u;input.parentElement.classList.add('done');input.nextElementSibling.textContent=k==='logo'?'Logo pronto':'Foto pronta';paint();}).catch(e=>{$('#msg').textContent=e.message;});});
 takeDraft(f,()=>{});paint();
 function prices(){$('#off').textContent=money(12000-total());$('#total').textContent=money(total());$('#pay').textContent=total()?'Pagar '+money(total()):'Finalizar de graça';}
 $('#apply').onclick=()=>{const code=f.elements.coupon.value.trim().toUpperCase(),c=db.coupons.find(x=>x.code===code&&!x.used),out=$('#couponMsg');coupon=c||null;out.className='msg'+(c?'':' err');out.textContent=c?`Cupom aplicado: ${c.percent}% de desconto.`:'Esse cupom não vale ou já foi usado.';prices();};
 f.elements.coupon.addEventListener('input',()=>{coupon=null;$('#couponMsg').textContent='';prices();});
 async function finish(){
  await Promise.all(Object.values(pending));
  if(coupon){const c=db.coupons.find(x=>x.code===coupon.code);c.used=true;}
  db.order={...data(),email:f.elements.email.value.trim(),total:total(),coupon:coupon?.code||'',status:'ok'};save();clearDraft();
  $('#gateway').hidden=true;$('.split').hidden=true;$('#steps').hidden=true;$('#done').hidden=false;
  $('#doneText').textContent=img.logo?'Agora é com a gente: vamos preparar o seu cartão e avisar em '+db.order.email+'.':'Quando tiver o logo, envie pela sua conta para a gente preparar o cartão.';scrollTo(0,0);
 }
 f.addEventListener('submit',e=>{e.preventDefault();if(step!==3){go(step+1);return;}if(!f.elements.ok.checked){f.elements.ok.reportValidity();return;}
  if(!total()){finish();return;}$('#gwTotal').textContent=money(total());$('.split').hidden=true;$('#steps').hidden=true;$('#gateway').hidden=false;scrollTo(0,0);});
 $('#gwOk').onclick=finish;$('#gwBack').onclick=()=>{$('#gateway').hidden=true;$('.split').hidden=false;$('#steps').hidden=false;};
}

if(page==='entrar'){
 const ask=$('#askCode'),use=$('#useCode');
 ask.onsubmit=e=>{e.preventDefault();$('#sentTo').textContent=ask.elements.email.value.trim();ask.hidden=true;use.hidden=false;use.elements.code.focus();};
 $('#other').onclick=()=>{use.hidden=true;ask.hidden=false;use.reset();};
 use.onsubmit=e=>{e.preventDefault();location.href='painel.html';};
}

if(page==='painel'){
 // Sem pedido neste navegador, mostra um exemplo pronto.
 const sample={...demo,email:'contato@cafeaurora.com',total:12000,status:'ok'};
 let o=db.order||sample;const keep=()=>{if(db.order){db.order=o;save();}};
 function paint(){
  const off=o.status==='cancel',has=!!o.logo;phone(o);$('#hello').textContent=o.name||'Meu cartão';
  $('#state').textContent=off?'Pedido de cancelamento recebido. A gente responde por e-mail.':has?'Seu cartão está pronto para divulgar.':'Pagamento certo. Falta o logo para preparar o cartão.';
  $('#track').hidden=off;all('#track li').forEach((li,i)=>li.className=has?'ok':i===0?'ok':i===1?'on':'');
  $('#needLogo').hidden=off||has;$('#ready').hidden=off||!has;$('#cancel').hidden=off;
 }
 const logo=$('#needLogo input');logo.addEventListener('change',()=>{if(logo.files[0])read(logo).then(u=>{o={...o,logo:u};keep();paint();}).catch(e=>{$('#logoMsg').textContent=e.message;});});
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(new URL('index.html',location.href).href);$('#copyMsg').textContent='Link copiado.';}catch{$('#copyMsg').textContent='Não deu para copiar agora.';}};
 $('#help').onsubmit=e=>{e.preventDefault();e.target.reset();$('#helpMsg').textContent='Mensagem enviada. A resposta chega no seu e-mail.';};
 $('#cancel').onclick=e=>{const b=e.target;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Toque de novo para confirmar o cancelamento';return;}o={...o,status:'cancel'};keep();paint();scrollTo(0,0);};
 paint();
}

if(page==='admin'){
 const item=(a,b)=>{const li=document.createElement('li'),s=document.createElement('b'),t=document.createElement('span');s.textContent=a;t.textContent=b;li.append(s,t);return li;};
 const paint=()=>{
  $('#coupons').replaceChildren(...db.coupons.map(c=>item(c.code,c.percent+'% · '+(c.used?'usado':'disponível'))));
  const o=db.order;$('#orders').replaceChildren(...(o?[item(o.name,money(o.total)+(o.coupon?' · '+o.coupon:'')+' · '+(o.status==='cancel'?'pediu cancelamento':o.logo?'pronto':'falta o logo'))]:[item('Café Aurora','R$ 120,00 · pronto'),item('Flora & Folha','R$ 0,00 · BEMVINDO100 · falta o logo')]));
 };
 $('#newCoupon').onsubmit=e=>{e.preventDefault();const f=e.target,code=f.elements.code.value.trim().toUpperCase();if(!code||db.coupons.some(c=>c.code===code))return f.elements.code.select();db.coupons.unshift({code,percent:+f.elements.percent.value,used:false});save();f.reset();paint();};
 paint();
}
