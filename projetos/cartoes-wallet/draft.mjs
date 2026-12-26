// Leva a prévia da landing para o formulário de compra. Fica só nesta aba (sessionStorage).
const KEY='cartao-previa';
export function saveDraft(draft){try{sessionStorage.setItem(KEY,JSON.stringify(draft));return true;}catch{return false;}}
export function clearDraft(){try{sessionStorage.removeItem(KEY);}catch{}}
function toFile({url,name}){
 const [meta,data]=url.split(','),type=meta.slice(5).split(';')[0];
 return new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],name,{type});
}
export function takeDraft(form,done){
 let d;try{d=JSON.parse(sessionStorage.getItem(KEY));}catch{}
 if(!d)return;
 for(const n of ['name','description','color'])if(d[n])form.elements[n].value=d[n];
 for(const n of ['logo','hero'])if(d[n]){const list=new DataTransfer();list.items.add(toFile(d[n]));form.elements[n].files=list.files;form.elements[n].dispatchEvent(new Event('change'));}
 done(Boolean(d.name&&d.description));
}
