const $=s=>document.querySelector(s);
function lock(){
 $('iframe').removeAttribute('srcdoc');
 $('#viewer').hidden=true;
 $('#gate').hidden=false;
 $('#password').value='';
}
$('#lock').onclick=lock;
window.addEventListener('pagehide',lock);
$('form').onsubmit=async event=>{
 event.preventDefault();
 $('form button').disabled=true;
 $('p').textContent='';
 let downloaded=false;
 try{
  const response=await fetch('applications.bin',{cache:'no-store'});
  if(!response.ok)throw Error();
  const bytes=new Uint8Array(await response.arrayBuffer());
  downloaded=true;
  const secret=new TextEncoder().encode($('#password').value.trim());
  const material=await crypto.subtle.importKey('raw',secret,'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes.slice(0,16),iterations:600000},material,{name:'AES-GCM',length:256},false,['decrypt']);
  const html=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28));
  $('#password').value='';
  $('iframe').srcdoc=new TextDecoder().decode(html);
  $('#gate').hidden=true;
  $('#viewer').hidden=false;
 }catch{
  $('p').textContent=downloaded?'Unable to unlock. Check your password and try again.':'Unable to load applications. Please try again.';
 }finally{$('form button').disabled=false}
};
