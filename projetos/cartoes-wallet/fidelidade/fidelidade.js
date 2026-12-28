// Protótipo navegável da fidelidade. Dados fictícios, guardados só neste navegador.
import {CARD_QR,MEMBER_QR} from './qr.js';
const $=(s,root=document)=>root.querySelector(s),KEY='cartao-virtual-fidelidade-1',DAY=864e5;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const money=c=>(c/100).toLocaleString('pt-BR',{minimumFractionDigits:2});
const day=t=>new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
const num=n=>n.slice(0,4)+'-'+n.slice(4),digits=s=>String(s).replace(/\D/g,'');
const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const uid=()=>Math.random().toString(36).slice(2,10);
const ICON={
 cone:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a5.5 5.5 0 0 0-5.4 6.6A2.2 2.2 0 0 0 7 13h10a2.2 2.2 0 0 0 .4-4.4A5.5 5.5 0 0 0 12 2ZM7.6 14.5 12 22.5l4.4-8Z"/></svg>',
 house:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 2.5 11H5v10h5v-6h4v6h5V11h2.5Z"/></svg>',
 scan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M8 8h3v3H8zM14 8h2M14 11h2v2M8 14h2v2M13 16h3"/></svg>'
};
const qr=([n,d],label)=>`<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;

// ---------- Exemplos ----------
function seed(){
 const now=Date.now(),codes=Object.keys(MEMBER_QR);
 const person=(name,phone,number,code)=>({id:uid(),name,phone,number,code});
 const stamps=on=>({on,model:'stamps',earn:'amount',step:2500,perReal:1,goal:10,prize:'1 sorvete grátis',rewards:[{id:'a',name:'1 sorvete grátis',cost:100}],bonus:0,validity:12});
 const gelato={name:'Gelato da Praça',line:'Sorvetes artesanais todos os dias',color:'#7a1f4b',icon:'cone'};
 const casa={name:'Casa Miúda',line:'Presentes e coisas para a casa',color:'#1f4d3f',icon:'house'};
 const filled=(brand,program,people,buys)=>{
  const members=people.map((p,i)=>person(...p,codes[i])),entries=[];
  for(const [i,cents,ago] of buys)entries.push({id:uid(),m:members[i].id,kind:'earn',q:gain(program,cents),cents,at:now-ago*DAY});
  entries.sort((a,b)=>a.at-b.at);return {...brand,program,members,entries,holder:members[0].id,alerts:{}};
 };
 const loja={on:true,model:'points',earn:'amount',step:2500,perReal:1,goal:10,prize:'',rewards:[{id:'a',name:'Caneca esmaltada',cost:100},{id:'b',name:'Vela perfumada',cost:250},{id:'c',name:'Vale de R$ 50,00',cost:500}],bonus:0,validity:12};
 return {shop:'zero',shops:{
  zero:{...gelato,label:'Sorveteria, do zero',program:stamps(false),members:[],entries:[],holder:null,alerts:{}},
  gelato:{label:'Sorveteria, com clientes',...filled(gelato,stamps(true),[['Ana Souza','11900001234','482715'],['João Silva','11900005678','306142'],['João Silva','11900005678','719358'],['Marina Costa','11900004321','254096']],[[0,7500,40],[0,10000,21],[0,3200,6],[1,5000,30],[1,2500,12],[2,15000,9],[3,25000,15],[3,5200,2]])},
  casa:{label:'Loja, com clientes',...filled(casa,loja,[['Beatriz Lima','11900002468','591837'],['João Silva','11900005678','306142'],['João Silva','11900005678','840275'],['Rafael Nunes','11900001357','163904']],[[0,8990,33],[0,4550,11],[1,31990,25],[2,2790,18],[3,56000,7]])}
 }};
}
let state;try{state=JSON.parse(localStorage.getItem(KEY));}catch{}if(!state?.shops?.zero)state=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}};
const shop=()=>state.shops[state.shop];
// Estado só da tela: rascunho da configuração, busca, valor digitado, confirmações.
let draft,ui;
const resetUi=()=>{draft=structuredClone(shop().program);ui={page:'card',form:{},query:'',amount:0,confirm:null,note:null,configNote:null};};

// ---------- Regras ----------
function gain(p,cents){return p.model==='points'?Math.floor(cents*p.perReal/100):p.earn==='visit'?1:Math.floor(cents/p.step);}
const unit=(p,n)=>p.model==='points'?(n===1?'ponto':'pontos'):(n===1?'carimbo':'carimbos');
const amountOf=(p,n)=>n.toLocaleString('pt-BR')+' '+unit(p,n);
const prizes=p=>p.model==='stamps'?[{id:'card',name:p.prize,cost:p.goal}]:p.rewards;
const entriesOf=(s,m)=>s.entries.filter(e=>e.m===m.id);
const balance=(s,m)=>entriesOf(s,m).reduce((t,e)=>t+e.q,0);
const ruleText=p=>p.model==='points'?`A cada R$ 1,00 você ganha ${amountOf(p,p.perReal)}.`:(p.earn==='visit'?'A cada visita':'A cada '+brl(p.step))+` você ganha 1 carimbo. Com ${p.goal}, leva ${p.prize||'o prêmio'}.`;
const summary=(p,b)=>p.model==='stamps'&&b<=p.goal?`${b} de ${p.goal} carimbos`:amountOf(p,b);
function expires(s,m){
 const last=entriesOf(s,m).at(-1);if(!last||!s.program.validity||!balance(s,m))return null;
 const d=new Date(last.at);d.setMonth(d.getMonth()+s.program.validity);return d;
}
function add(s,m,entry){
 const before=balance(s,m);s.entries.push({id:uid(),m:m.id,at:Date.now(),...entry});const after=balance(s,m);
 // O celular só avisa quando a pessoa alcança um prêmio.
 const won=prizes(s.program).filter(r=>before<r.cost&&after>=r.cost).at(-1);
 if(won&&entry.kind!=='undo')s.alerts[m.id]=won.name;else if(!prizes(s.program).some(r=>after>=r.cost))delete s.alerts[m.id];
}
function problem(p){
 if(p.model==='stamps'){
  if(p.earn==='amount'&&p.step<100)return 'Informe o valor de cada carimbo, a partir de R$ 1,00.';
  if(!(p.goal>=2&&p.goal<=50))return 'A cartela aceita de 2 a 50 carimbos.';
  if(!p.prize.trim())return 'Escreva qual é o prêmio.';
  if(p.bonus>=p.goal)return 'O bônus de entrada precisa ser menor que a cartela.';
 }else{
  if(!(p.perReal>=1&&p.perReal<=1000))return 'Informe quantos pontos cada R$ 1,00 vale.';
  if(!p.rewards.length||p.rewards.some(r=>!r.name.trim()||!(r.cost>=1)))return 'Preencha o nome e os pontos de cada prêmio.';
 }
 return null;
}

// ---------- Botões: desativam, mostram o que estão fazendo e só voltam com a resposta ----------
async function act(button,label,work){
 if(button.disabled)return;
 const idle=button.innerHTML;button.disabled=true;button.setAttribute('aria-busy','true');button.textContent=label;
 await new Promise(r=>setTimeout(r,450));
 button.disabled=false;button.removeAttribute('aria-busy');button.innerHTML=idle;work();save();
}
const note=n=>`<p class="result${n?.ok?' ok':''}" role="status">${n?esc(n.text):''}</p>`;

// ---------- Cartão na carteira ----------
// A prévia mostra o cartão de quem já participa, com um saldo de exemplo.
const SAMPLE={};
function cardHTML(s,p,m,live){
 const b=m===SAMPLE?(p.model==='stamps'?Math.min(3,p.goal):120):m?balance(s,m):0,alert=m&&live&&s.alerts[m.id],label=m?'Minha fidelidade':'Participar da fidelidade';
 const front=!p.on?'':live?`<button type="button" class="front" data-do="open">${label}</button>`:`<span class="front">${label}</span>`;
 return `<div class="pass" style="--card:${s.color}">${alert?`<button type="button" class="push" data-do="mine"><span class="logo">${ICON[s.icon]}</span><span><b>Você ganhou: ${esc(alert)}</b><small>Mostre seu código no balcão.</small></span></button>`:''}
 <span class="logo">${ICON[s.icon]}</span><p>${esc(s.name)}</p><h3>Cartão virtual</h3><p class="fine">${esc(s.line)}</p>
 ${qr(CARD_QR,'QR Code para adicionar este cartão')}<p class="fine">Aponte a câmera para salvar este cartão</p>${front}
 ${m&&p.on?`<ul class="group"><li><b>Fidelidade</b><span class="points">${summary(p,b)}</span></li></ul>`:''}
 <ul class="group"><li>Conversar no WhatsApp</li><li>Instagram</li><li>Compartilhar cartão</li></ul></div>`;
}
const stampsHTML=(s,p,b)=>`<ul class="stamps${p.goal<=10?' short':''}" role="img" aria-label="${summary(p,b)}">${Array.from({length:p.goal},(_,i)=>`<li class="${i<b?'on':''}">${ICON[s.icon]}</li>`).join('')}</ul>${b>p.goal?`<p class="fine muted">Cartela completa e mais ${amountOf(p,b-p.goal)} para a próxima.</p>`:''}`;
const KIND={earn:'Compra',bonus:'Bônus de entrada',redeem:'Prêmio',undo:'Desfeito'};
const entryName=e=>e.kind==='redeem'?'Prêmio: '+e.reward:e.kind==='earn'&&!e.cents?'Visita':KIND[e.kind];
const signed=e=>(e.q>0?'+':'−')+Math.abs(e.q).toLocaleString('pt-BR');

// ---------- Celular do cliente ----------
const brandHTML=s=>`<div class="brand" style="--card:${s.color}"><span class="logo">${ICON[s.icon]}</span><span>${esc(s.name)}</span></div>`;
const PAGES={
 join:s=>`<div class="page">${brandHTML(s)}<h1>Participe da fidelidade</h1><p>${esc(ruleText(s.program))}${s.program.bonus?` Você já começa com ${amountOf(s.program,s.program.bonus)}.`:''}</p>
 <form data-form="join" novalidate><label class="field">Seu nome<input name="name" maxlength="80" autocomplete="name" value="${esc(ui.form.name||'')}"></label>
 <label class="field">Telefone com DDD<input name="phone" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="(11) 90000-0000" value="${esc(ui.form.phone||'')}"></label>
 <label class="check"><input type="checkbox" name="accept" ${ui.form.accept?'checked':''}><span>Aceito que ${esc(s.name)} use meu nome e telefone para cuidar da minha fidelidade.</span></label>
 ${ui.form.ask?`<div class="confirm" role="alert"><p><b>Este telefone já tem cadastro aqui.</b> Se for seu, recupere o saldo. Se não, siga com um cadastro novo.</p><div class="actions"><button type="button" class="btn small" data-do="have">Já tenho cadastro</button><button type="button" class="btn alt small" data-do="joinNew">Fazer cadastro novo</button></div></div>`
 :`<button class="btn full">Participar</button>`}${note(ui.form.note)}</form>
 <p class="center"><button type="button" class="link" data-do="have">Já tenho cadastro</button></p><p class="center"><button type="button" class="link" data-do="card">Voltar ao cartão</button></p></div>`,
 have:s=>`<div class="page">${brandHTML(s)}<h1>Já tenho cadastro</h1><p>Seu saldo passa para este cartão. O cartão anterior deixa de mostrar o saldo.</p>
 <form data-form="have" novalidate><label class="field">Número de cadastro<input name="number" inputmode="numeric" maxlength="7" placeholder="0000-00"></label>
 <label class="field">Telefone do cadastro<input name="phone" type="tel" inputmode="tel" maxlength="20" value="${esc(ui.form.phone||'')}"></label>
 <button class="btn full" style="margin-top:18px">Recuperar meu saldo</button>${note(ui.form.note)}</form>
 <p class="fine muted" style="margin-top:14px">Não lembra o número? A loja encontra você pelo nome ou telefone.</p>
 <p class="center"><button type="button" class="link" data-do="join">Fazer cadastro novo</button></p></div>`,
 mine:(s,m)=>{const p=s.program,b=balance(s,m),until=expires(s,m);return `<div class="page">${brandHTML(s)}<h1>Olá, ${esc(m.name.split(' ')[0])}</h1>
 <div class="balance"><p class="big">${b.toLocaleString('pt-BR')} <small>${p.model==='stamps'&&b<=p.goal?'de '+p.goal+' carimbos':unit(p,b)}</small></p>${p.model==='stamps'?stampsHTML(s,p,b):''}${until?`<p class="fine muted">Vale até ${day(until)}. Cada compra renova o prazo.</p>`:''}</div>
 ${prizes(p).some(r=>b>=r.cost)?`<div class="won"><b>Você já pode pedir seu prêmio.</b><br>Mostre o código abaixo no balcão.</div>`:''}
 <h2>Seu código</h2><div class="center">${qr(MEMBER_QR[m.code],'QR Code da sua fidelidade')}<p class="number">${num(m.number)}</p><p class="fine muted">Mostre no balcão ou informe o número pelo WhatsApp.</p></div>
 <h2>Prêmios</h2><ul class="rows">${prizes(p).map(r=>`<li><span>${esc(r.name)}</span><span class="q">${amountOf(p,r.cost)}</span><span class="wide"><small>${b>=r.cost?'Disponível':'Faltam '+amountOf(p,r.cost-b)}</small><span class="bar"><i style="width:${Math.min(100,b/r.cost*100)}%"></i></span></span></li>`).join('')}</ul>
 <h2>Extrato</h2>${entriesHTML(s,m)}<p class="center"><button type="button" class="link" data-do="card">Voltar ao cartão</button></p></div>`;}
};
function entriesHTML(s,m,counter){
 const list=entriesOf(s,m).slice().reverse();if(!list.length)return '<p class="muted">Nenhum lançamento ainda.</p>';
 return `<ul class="rows">${list.map(e=>{const undone=list.some(x=>x.undoes===e.id),can=counter&&!undone&&['earn','redeem'].includes(e.kind);
  return `<li><span class="${undone?'off':''}">${esc(entryName(e))}<small>${day(e.at)}${e.cents?' · '+brl(e.cents):''}${undone?' · desfeito':''}</small></span><span class="q ${undone?'off':''}">${signed(e)}</span>
  ${can?ui.confirm?.undo===e.id?`<div class="wide confirm"><p><b>Desfazer ${e.kind==='redeem'?'o resgate':'esta compra'}?</b> O registro continua no extrato.</p><div class="actions"><button type="button" class="btn small" data-do="undo" data-id="${e.id}">Desfazer</button><button type="button" class="btn alt small" data-do="no">Voltar</button></div>${note(ui.confirm.note)}</div>`
  :`<button type="button" class="link wide" data-do="askUndo" data-id="${e.id}" aria-label="Desfazer ${esc(entryName(e))} de ${day(e.at)}">Desfazer</button>`:''}</li>`;}).join('')}</ul>`;
}
const dirty=()=>JSON.stringify(draft)!==JSON.stringify(shop().program);
function renderPhone(){
 const s=shop(),view=document.body.dataset.view,preview=view==='configurar'&&(dirty()||!s.program.on),m=s.members.find(x=>x.id===s.holder);
 if(ui.page==='mine'&&!m||ui.page!=='card'&&!s.program.on)ui.page='card';
 const scroll=$('.screen')?.scrollTop||0,same=$('.phone')?.dataset.page===ui.page+preview;
 $('#cliente').innerHTML=preview?`<h2>Prévia do cartão</h2><div class="phone" data-page="${ui.page+preview}"><div class="screen">${cardHTML(s,{...draft,on:true},SAMPLE,false)}</div></div>`
 :`<label class="holder">Celular de<select id="holder"><option value="">Pessoa que ainda não participa</option>${s.members.map(x=>`<option value="${x.id}" ${x.id===s.holder?'selected':''}>${esc(x.name)} · ${num(x.number)}</option>`).join('')}</select></label>
 <div class="phone" data-page="${ui.page+preview}"><div class="screen">${ui.page==='card'?cardHTML(s,s.program,m,true):PAGES[ui.page](s,m)}</div></div>`;
 if(same)$('.screen').scrollTop=scroll;
}
function openPage(page,keep){ui.page=page;if(!keep)ui.form={};renderPhone();window.innerWidth<900&&scrollTo(0,0);$('#cliente .page input')?.focus({preventScroll:true});}
function createMember(){
 const s=shop(),f=ui.form,used=new Set(s.members.map(m=>m.number)),codes=Object.keys(MEMBER_QR);let number;
 do number=String(100000+Math.floor(Math.random()*900000));while(used.has(number));
 const m={id:uid(),name:f.name.trim().replace(/\s+/g,' '),phone:digits(f.phone),number,code:codes[s.members.length%codes.length]};
 s.members.push(m);s.holder=m.id;if(s.program.bonus)add(s,m,{kind:'bonus',q:s.program.bonus});openPage('mine');renderCounter();
}

// ---------- Configurar ----------
const radio=(name,value,on,html,off)=>`<label class="choice"><input type="radio" name="${name}" value="${value}" ${on?'checked':''} ${off?'disabled':''}><span>${html}</span></label>`;
function sampleText(){
 const p=draft;if(p.model==='stamps'&&p.earn==='visit')return `São ${p.goal||0} visitas para ganhar ${p.prize||'o prêmio'}.`;
 if(p.model==='stamps'&&p.step<100||p.model==='points'&&!p.perReal)return 'Informe a regra para ver um exemplo.';
 return `Uma compra de R$ 60,00 ganha ${amountOf(p,gain(p,6000))}. ${p.model==='stamps'?'A sobra não acumula.':'Os centavos são arredondados para baixo.'}`;
}
function renderConfig(){
 const s=shop(),p=draft,on=s.program.on,locked=s.members.length>0,stamps=p.model==='stamps';
 $('#configurar').innerHTML=`<form class="box" data-form="config" novalidate><div class="who"><h1>Fidelidade</h1><span class="status ${on?'on':''}">${on?'Ligada':'Desligada'}</span></div>
 <p class="muted">Escolha como seus clientes ganham. O cartão deles recebe o botão sozinho.</p>
 <fieldset><legend>Modelo</legend><div class="choices two">${radio('model','stamps',stamps,'<b>Carimbos</b><small>Completa a cartela e ganha</small>',locked)}${radio('model','points',!stamps,'<b>Pontos</b><small>Junta e troca por prêmios</small>',locked)}</div>${locked?'<p class="fine muted" style="margin:8px 0 0">Você já tem participantes, por isso o modelo não muda.</p>':''}</fieldset>
 ${stamps?`<fieldset><legend>Como ganha carimbo</legend><div class="choices two">${radio('earn','amount',p.earn==='amount','<b>Por valor</b><small>1 a cada valor gasto</small>')}${radio('earn','visit',p.earn==='visit','<b>Por visita</b><small>1 a cada compra</small>')}</div>
 ${p.earn==='amount'?`<label class="field">1 carimbo a cada<span class="money"><input name="step" data-money inputmode="numeric" value="${money(p.step)}"></span></label>`:''}</fieldset>
 <fieldset><legend>Prêmio</legend><div class="pair"><label class="field">Carimbos<input name="goal" inputmode="numeric" maxlength="2" value="${p.goal||''}"></label><label class="field">O que a pessoa ganha<input name="prize" maxlength="60" value="${esc(p.prize)}"></label></div></fieldset>`
 :`<fieldset><legend>Como ganha pontos</legend><label class="field">Pontos a cada R$ 1,00<input name="perReal" inputmode="numeric" maxlength="4" value="${p.perReal||''}"></label></fieldset>
 <fieldset><legend>Prêmios</legend>${p.rewards.map((r,i)=>`<div class="prize"><label><span>Prêmio</span><input name="rname" data-i="${i}" maxlength="60" aria-label="Prêmio ${i+1}" value="${esc(r.name)}"></label><label><span>Pontos</span><input name="rcost" data-i="${i}" inputmode="numeric" maxlength="6" aria-label="Pontos do prêmio ${i+1}" value="${r.cost||''}"></label><button type="button" class="remove" data-do="dropPrize" data-i="${i}" aria-label="Retirar prêmio ${i+1}" ${p.rewards.length===1?'disabled hidden':''}>×</button></div>`).join('')}
 ${p.rewards.length<10?'<button type="button" class="link" data-do="addPrize">Adicionar prêmio</button>':''}</fieldset>`}
 <p class="sample" id="sample">${esc(sampleText())}</p>
 <fieldset><legend>Bônus de entrada</legend><label class="field" style="margin-top:6px">${stamps?'Carimbos':'Pontos'} para quem se cadastra<input name="bonus" inputmode="numeric" maxlength="5" value="${p.bonus||''}" placeholder="Sem bônus"></label></fieldset>
 <fieldset><legend>Validade do saldo</legend><div class="choices three">${[[6,'6 meses'],[12,'12 meses'],[0,'Não vence']].map(([v,t])=>radio('validity',v,p.validity===v,t)).join('')}</div><p class="fine muted" style="margin:8px 0 0">Conta da última compra ou resgate.</p></fieldset>
 <div class="inline-preview"><h2>Prévia do cartão</h2><div class="phone" id="inlineCard">${cardHTML(s,{...p,on:true},SAMPLE,false)}</div></div>
 <div class="actions"><button class="btn" id="saveConfig">${on?'Salvar mudanças':'Ligar fidelidade'}</button>${on?'<button type="button" class="btn alt" data-do="off">Desligar</button>':''}</div>${note(ui.configNote)}
 ${ui.configNote?.ok&&on?'<p style="margin:4px 0 0"><a class="link" href="#cliente">Ver no celular do cliente</a></p>':''}</form>`;
}
function editConfig(el){
 const v=el.value,n=Number(digits(v))||0,name=el.name;
 if(['model','earn','validity'].includes(name)){draft[name]=name==='validity'?Number(v):v;ui.configNote=null;renderConfig();$(`#configurar [name=${name}]:checked`).focus({preventScroll:true});}
 else if(name==='prize')draft.prize=v;else if(name==='rname')draft.rewards[el.dataset.i].name=v;else if(name==='rcost')draft.rewards[el.dataset.i].cost=n;
 else draft[name]=n;
 $('#sample').textContent=sampleText();$('#inlineCard').innerHTML=cardHTML(shop(),{...draft,on:true},SAMPLE,false);renderPhone();
}

// ---------- Balcão ----------
function found(){
 const s=shop(),q=ui.query.trim(),d=digits(q).replace(/^0+/,'');
 if(/\p{L}/u.test(q)){const words=plain(q).split(/\s+/);return plain(q).length<2?null:s.members.filter(m=>words.every(w=>plain(m.name).includes(w)));}
 return d.length<4?null:s.members.filter(m=>m.number===d||m.phone.includes(d));
}
function resultsHTML(){
 const s=shop(),list=found();if(!list)return '<p class="muted" style="margin:14px 0 0">Digite pelo menos 2 letras ou 4 números.</p>';
 if(!list.length)return '<p style="margin:14px 0 0"><b>Ninguém encontrado.</b> Confira ou peça o número de cadastro. Quem ainda não participa se cadastra pelo botão do cartão.</p>';
 return `${list.length>1?`<p style="margin:14px 0 0">${list.length} clientes encontrados. Confira o número de cadastro.</p>`:''}<ul class="people">${list.map(m=>`<li><button type="button" data-do="member" data-id="${m.id}"><b>${esc(m.name)}</b><small>Nº ${num(m.number)} · telefone final ${m.phone.slice(-4)}</small><em>${amountOf(s.program,balance(s,m))}</em></button></li>`).join('')}</ul>`;
}
function launchLabel(p){const n=gain(p,ui.amount);return p.earn==='visit'&&p.model==='stamps'?'Lançar 1 carimbo':!ui.amount?'Lançar':n?'Lançar '+amountOf(p,n):'Valor abaixo do mínimo';}
function renderCounter(){
 const s=shop(),p=s.program,m=s.members.find(x=>x.id===route().id),el=$('#balcao');
 if(!s.members.length){el.innerHTML=`<div class="box"><h1>Balcão</h1><p>${p.on?'Ninguém participa ainda. Quando a primeira pessoa se cadastrar pelo cartão, ela aparece aqui.':'Ligue a fidelidade para começar a lançar.'}</p><a class="btn" href="${p.on?'#cliente':'#configurar'}">${p.on?'Ver o celular do cliente':'Configurar fidelidade'}</a></div>`;return;}
 if(!m){el.innerHTML=`<div class="box"><h1>Balcão</h1><div class="find"><label>Nome, telefone ou número<input id="query" type="search" autocomplete="off" maxlength="80" value="${esc(ui.query)}"></label><button type="button" class="btn" data-do="scan">${ICON.scan}<span>Ler QR</span></button></div><div id="results" aria-live="polite">${ui.query?resultsHTML():''}</div></div>`;return;}
 const b=balance(s,m),visit=p.model==='stamps'&&p.earn==='visit',can=prizes(p).filter(r=>b>=r.cost),ask=prizes(p).find(r=>r.id===ui.confirm?.redeem&&b>=r.cost);
 el.innerHTML=`<div class="box"><a class="link" href="#balcao" style="display:inline-flex;align-items:center">Buscar outro cliente</a>
 <div class="who"><div><h1>${esc(m.name)}</h1><p class="muted">Nº ${num(m.number)} · (${m.phone.slice(0,2)}) ${m.phone.slice(2,7)}-${m.phone.slice(7)}</p></div></div>
 <div class="balance"><p class="big" style="margin:0">${b.toLocaleString('pt-BR')} <small>${p.model==='stamps'&&b<=p.goal?'de '+p.goal+' carimbos':unit(p,b)}</small></p>${p.model==='stamps'?stampsHTML(s,p,b):''}</div>
 ${ui.note?note(ui.note):''}
 ${ask?`<div class="confirm"><p><b>Entregar ${esc(ask.name)}?</b> Desconta ${amountOf(p,ask.cost)} e ficam ${amountOf(p,b-ask.cost)}.</p><div class="actions"><button type="button" class="btn small" data-do="redeem" data-id="${ask.id}">Confirmar entrega</button><button type="button" class="btn alt small" data-do="no">Voltar</button></div></div>`
 :can.length?`<div class="won"><b>${can.length>1?'Prêmios disponíveis':'Prêmio disponível'}</b><div class="actions" style="margin-top:10px">${can.map(r=>`<button type="button" class="btn small" data-do="askRedeem" data-id="${r.id}">Entregar ${esc(r.name)}</button>`).join('')}</div></div>`:''}
 ${p.on?`<form class="launch" data-form="launch" novalidate>${visit?'':`<label class="field">Valor da compra<span class="money"><input name="amount" data-money inputmode="numeric" autocomplete="off" placeholder="0,00" value="${ui.amount?money(ui.amount):''}"></span></label>`}
 <button class="btn full" id="launch" ${visit||gain(p,ui.amount)?'':'disabled'}>${launchLabel(p)}</button><p class="fine muted" style="margin:8px 0 0" id="hint">${visit?'Um carimbo por visita.':hint(p)}</p></form>`:'<p class="sample">A fidelidade está desligada. Você ainda pode entregar prêmios já conquistados. <a href="#configurar">Ligar de novo</a></p>'}</div>
 <div class="box"><h2>Extrato</h2>${entriesHTML(s,m,true)}</div>`;
}
const hint=p=>p.model==='stamps'?'1 carimbo a cada '+brl(p.step)+' completos.':amountOf(p,p.perReal)+' a cada R$ 1,00.';
function openReader(){
 const s=shop(),d=$('#reader');
 d.innerHTML=`<h2 id="readerTitle">Ler QR da fidelidade</h2><div class="finder">${ICON.scan}</div><p>Escolha o código que o cliente está mostrando.</p><ul class="people">${s.members.map(m=>`<li><button type="button" data-do="scanned" data-id="${m.id}"><b>${esc(m.name)}</b><small>Nº ${num(m.number)}</small></button></li>`).join('')}<li><button type="button" data-do="wrongQr"><b>Código de outra loja</b><small>Para ver a recusa</small></button></li></ul>${note(null)}<div class="actions"><button type="button" class="btn alt" data-do="closeReader">Fechar</button></div>`;
 d.showModal();
}

// ---------- Navegação ----------
function route(){const [view,id]=location.hash.slice(1).split('/');return {view:['configurar','cliente','balcao','q'].includes(view)?view:'configurar',id};}
function render(){
 const r=route(),pub=r.view==='q';
 for(const e of [$('#app'),$('.tabs'),$('.example'),$('footer')])e.hidden=pub;$('#public').hidden=!pub;
 if(pub){$('#public').innerHTML='<div class="box"><h1>Apresente este código no balcão</h1><p style="margin:0">A loja lê o código para lançar suas compras e entregar seus prêmios.</p></div>';return;}
 document.body.dataset.view=r.view;for(const a of document.querySelectorAll('.tabs a'))a.dataset.tab===r.view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 $('#shop').innerHTML=Object.entries(state.shops).map(([k,s])=>`<option value="${k}" ${k===state.shop?'selected':''}>${esc(s.label)}</option>`).join('');
 renderConfig();renderCounter();renderPhone();
}
addEventListener('hashchange',()=>{ui.confirm=ui.note=null;ui.amount=0;render();scrollTo(0,0);const r=route();if(r.view==='balcao')($('#balcao [name=amount]')||$('#query'))?.focus({preventScroll:true});});
const refresh=()=>{renderCounter();renderPhone();};
const DO={
 reset(){state=seed();save();resetUi();if(location.hash==='#configurar'||!location.hash)render();else location.hash='configurar';},
 open(){openPage(shop().holder?'mine':'join');},mine(){delete shop().alerts[shop().holder];save();openPage('mine');},
 card(){openPage('card');},join(){openPage('join');},have(){const phone=ui.form.phone;openPage('have');if(phone){ui.form.phone=phone;$('#cliente [name=phone]').value=phone;}},
 joinNew(b){act(b,'Cadastrando…',createMember);},
 addPrize(){draft.rewards.push({id:uid(),name:'',cost:0});renderConfig();renderPhone();[...document.querySelectorAll('[name=rname]')].at(-1).focus();},
 dropPrize(b){draft.rewards.splice(Number(b.dataset.i),1);renderConfig();renderPhone();},
 off(b){act(b,'Desligando…',()=>{shop().program.on=false;draft.on=false;ui.configNote={ok:true,text:'Fidelidade desligada. Os saldos ficam guardados.'};render();});},
 scan:openReader,closeReader(){$('#reader').close();},wrongQr(){const p=$('#reader .result');p.textContent='Este código não é de um participante desta loja.';},
 scanned(b){$('#reader').close();location.hash='balcao/'+b.dataset.id;},member(b){location.hash='balcao/'+b.dataset.id;},
 askRedeem(b){ui.confirm={redeem:b.dataset.id};ui.note=null;renderCounter();$('[data-do=redeem]').focus();},
 askUndo(b){ui.confirm={undo:b.dataset.id};renderCounter();$('[data-do=undo]').focus();},no(){ui.confirm=null;renderCounter();},
 redeem(b){act(b,'Registrando…',()=>{const s=shop(),m=s.members.find(x=>x.id===route().id),r=prizes(s.program).find(x=>x.id===b.dataset.id);ui.confirm=null;
  add(s,m,{kind:'redeem',q:-r.cost,reward:r.name});ui.note={ok:true,text:`Prêmio entregue: ${r.name}.`};refresh();});},
 undo(b){act(b,'Desfazendo…',()=>{const s=shop(),m=s.members.find(x=>x.id===route().id),e=s.entries.find(x=>x.id===b.dataset.id);
  if(balance(s,m)-e.q<0){ui.confirm.note={text:'Não dá para desfazer: esse ganho já foi usado em um prêmio. Se foi engano, desfaça antes o resgate.'};return renderCounter();}
  add(s,m,{kind:'undo',q:-e.q,undoes:e.id});ui.confirm=null;ui.note={ok:true,text:e.kind==='redeem'?'Resgate desfeito. O saldo voltou.':'Compra desfeita.'};refresh();scrollTo({top:0});});}
};
const FORMS={
 config(f){act($('#saveConfig'),'Salvando…',()=>{const s=shop(),bad=problem(draft),was=s.program.on;
  if(bad)ui.configNote={text:bad};else{draft.on=true;s.program=structuredClone(draft);ui.configNote={ok:true,text:was?'Mudanças salvas. Os saldos já ganhos não mudam.':'Fidelidade ligada. Os cartões já salvos recebem o botão.'};}
  render();$('#configurar .result').scrollIntoView({block:'nearest'});});},
 join(f){const s=shop();Object.assign(ui.form,{name:f.name.value,phone:f.phone.value,accept:f.accept.checked,ask:false,note:null});
  const d=digits(f.phone.value),bad=!f.name.value.trim()?'Informe seu nome.':!/^[1-9]\d{9,10}$/.test(d)?'Informe o telefone com DDD.':!f.accept.checked?'Marque o aceite para participar.':null;
  act($('.btn',f),'Cadastrando…',()=>{if(bad){ui.form.note={text:bad};return renderPhone();}if(s.members.some(m=>m.phone===d)){ui.form.ask=true;return renderPhone();}createMember();});},
 have(f){act($('.btn',f),'Procurando…',()=>{const s=shop(),m=s.members.find(x=>x.number===digits(f.number.value)&&x.phone===digits(f.phone.value));
  if(!m){$('.result',f).textContent='Não encontramos. Confira o número e o telefone.';return;}s.holder=m.id;openPage('mine');});},
 launch(){act($('#launch'),'Lançando…',()=>{const s=shop(),p=s.program,m=s.members.find(x=>x.id===route().id),q=gain(p,ui.amount);if(!q)return;
  add(s,m,{kind:'earn',q,cents:ui.amount||null});ui.amount=0;ui.confirm=null;ui.note={ok:true,text:`${q===1?'Lançado':'Lançados'} ${amountOf(p,q)}.`};refresh();});}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)DO[b.dataset.do](b);});
document.addEventListener('submit',e=>{e.preventDefault();FORMS[e.target.dataset.form]?.(e.target);});
document.addEventListener('input',e=>{const t=e.target;
 if('money' in t.dataset){const c=Math.min(Number(digits(t.value))||0,99999999);t.value=c?money(c):'';
  if(t.name==='amount'){ui.amount=c;const p=shop().program,b=$('#launch');b.textContent=launchLabel(p);b.disabled=!gain(p,c);}else t.value=c?money(c):'';}
 if(t.closest('#configurar'))editConfig(t);
 const old=t.closest('#cliente form')?.querySelector('.result');if(old?.textContent){old.textContent='';ui.form.note=null;}
 if(t.id==='query'){ui.query=t.value;$('#results').innerHTML=t.value.trim()?resultsHTML():'';}
});
document.addEventListener('change',e=>{
 if(e.target.id==='shop'){state.shop=e.target.value;save();resetUi();const view=route().view;if(route().id)location.hash=view;else render();}
 if(e.target.id==='holder'){shop().holder=e.target.value||null;save();openPage('card');}
});
resetUi();render();
