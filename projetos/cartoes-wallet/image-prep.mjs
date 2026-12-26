// Preparo de imagens usado pela compra e pela prévia da landing.
export async function imgData(file,kind){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10000000)throw new Error('Escolha uma imagem PNG, JPG ou WebP de até 10 MB.');
 let im;try{im=await createImageBitmap(file);}catch{throw new Error('Não foi possível abrir a imagem.');}
 try{
  const logo=kind==='logo',aspect=im.width/im.height,max=logo?900:1032;
  let w=logo?max:Math.max(1,Math.round(Math.min(max,im.width,im.height*aspect))),h=logo?max:Math.max(1,Math.round(w/aspect));if(!logo&&h>max){h=max;w=Math.max(1,Math.round(h*aspect));}
  for(let i=0;i<7;i++){
   const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:!logo});
   // Preserve the entire logo in a square transparent canvas and leave a
   // 15% margin, as Google masks the logo into a circle.
   const fit=logo?Math.min(w*.7/im.width,h*.7/im.height):Math.min(w/im.width,h/im.height);
   const dw=Math.max(1,Math.round(im.width*fit)),dh=Math.max(1,Math.round(im.height*fit));ctx.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh);
   // Use official Wallet-recommended PNG for logos and transparent images;
   // an opaque hero may use JPEG for efficient high-resolution storage.
   let type='image/png';if(!logo){const pixels=ctx.getImageData(0,0,w,h).data;let transparent=false;for(let j=3;j<pixels.length;j+=4)if(pixels[j]!==255){transparent=true;break;}if(!transparent)type='image/jpeg';}
   const url=c.toDataURL(type,.88),[meta,data]=url.split(',');const actual=meta.match(/^data:(image\/(png|jpeg));base64$/)?.[1];
   if(actual&&data.length*3/4-(data.endsWith('==')?2:data.endsWith('=')?1:0)<=260000)return {type:actual,data};
   w=Math.max(1,Math.round(w*.75));h=Math.max(1,Math.round(h*.75));
  }
  throw new Error('Não foi possível reduzir a imagem. Use um arquivo menor.');
 }finally{im.close();}
}
