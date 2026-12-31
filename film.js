const gate=document.querySelector('#gate'),input=gate.querySelector('input'),button=gate.querySelector('button'),msg=document.querySelector('#gateError')
button.disabled=false
let data
gate.onsubmit=async e=>{
 e.preventDefault()
 if(button.disabled)return
 button.disabled=true
 msg.textContent='正在打开礼物，请稍等…'
 const password=input.value
 input.value=''
 try{
  if(!data){
   const response=await fetch('gift.bin')
   if(!response.ok)throw Error()
   data=new Uint8Array(await response.arrayBuffer())
  }
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
  const aes=await crypto.subtle.deriveKey({name:'PBKDF2',salt:data.subarray(0,16),iterations:600000,hash:'SHA-256'},key,{name:'AES-GCM',length:256},false,['decrypt'])
  const bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(16,28)},aes,data.subarray(28)))
  data=null
  let i=bytes.indexOf(10)+1
  const [length,sizes]=JSON.parse(new TextDecoder().decode(bytes.subarray(0,i)))
  const script=document.createElement('script')
  script.textContent=new TextDecoder().decode(bytes.subarray(i,i+length))
  i+=length
  window.giftFrames={}
  for(const [name,n] of Object.entries(sizes)){
   giftFrames[name]=URL.createObjectURL(new Blob([bytes.subarray(i,i+n)],{type:'image/jpeg'}))
   i+=n
  }
  const film=document.querySelector('#film').content
  film.querySelector('#frame').src=giftFrames.gift
  gate.replaceWith(film)
  document.body.append(script)
  document.querySelector('#start').focus({preventScroll:true})
 }catch(err){
  msg.textContent=err.name==='OperationError'?'密码不对，再试一次吧。':'打开失败，请刷新重试。'
  button.disabled=false
  input.focus()
 }
}
