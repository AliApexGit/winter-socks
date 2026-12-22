let people=[];const sizes=["L","XL","XXL","3XL","4XL","5XL"],colors=["أبيض","أسود"],sum=a=>a.reduce((x,y)=>x+y,0),price=[0,220,380,510,620]
const icon=j=>'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+["M10 2h10v12L11 21a5 5 0 0 1-6-8l5-4z M10 6h10 M20 10q-5 0-5 8 M5 13q5 1 6 8","M4 7h16l1 14H3z M8 10V6a4 4 0 0 1 8 0v4","M15 21v-2a6 5 0 0 0-12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q5 3 0 7 M18 15q4 1 3 6","M21 8H5a2 2 0 0 1 0-4h13v4 M3 6v12q0 2 2 2h16z M21 12h-6v4h6","M6 9h12v12H6z M9 9V3h12v14h-3"][j]+'"/></svg>'
logo.innerHTML=icon(0)
let a=Array(96).fill(0),c=0,v=0,busy=false,ready=false,summary
function mode(i){v=i;render()}
function choose(i){c=i;render()}
function render(){
const totals=people.map((_,p)=>sum(a.slice(p*12,p*12+12))),n=sum(totals),cost=Math.floor(n/4)*620+price[n%4],counts=colors.map((_,k)=>sizes.map((_,s)=>sum(people.map((_,p)=>a[p*12+k*6+s]))))
const lines=data=>data.flatMap((row,k)=>row.map((x,s)=>x?colors[k]+" "+sizes[s]+" × "+x:"").filter(Boolean)).join("، ")
const person=p=>lines(colors.map((_,k)=>a.slice(p*12+k*6,p*12+k*6+6)))
summary=["طلب شرابات الجلد",lines(counts),...people.map((name,p)=>totals[p]?name+" — "+person(p):""),"الإجمالي "+n+" زوج • "+cost+" ج.م قبل الشحن"].filter(Boolean).join("\n")
cards.innerHTML=["إجمالي الأزواج","أفراد طلبوا","السعر التقديري"].map((l,j)=>`<article><i>${icon(j+1)}</i><div>${l}<strong>${[n,totals.filter(Boolean).length,cost][j]} <em>${["زوج","من 8","ج.م"][j]}</em></strong></div></article>`).join("")
calc.textContent=Math.floor(n/4)+" × 620 + "+price[n%4]+" = "+cost+" EGP"
document.querySelectorAll("nav button").forEach((b,i)=>b.className=i===v?"on":"")
tools.style.display=v?"none":"flex"
const dot=k=>'<u class="'+(k?"black":"")+'"></u>'
tools.querySelectorAll("button").forEach((b,k)=>{b.setAttribute("aria-pressed",c===k);b.innerHTML=dot(k)+colors[k]+" ("+sum(counts[k])+")"})
const cells=f=>sizes.map((s,j)=>"<td>"+f(j,s)+"</td>").join("")
grid.innerHTML="<thead><tr><th>"+(v?"اللون":"الاسم")+"</th>"+sizes.map((s,j)=>`<th>${s}<span dir=ltr>${36+j*2} – ${37+j*2}</span></th>`).join("")+"<th>الإجمالي</th></tr></thead><tbody>"+(v?colors:people).map((name,p)=>"<tr><th>"+(v?dot(p):'<b style="background:'+["#e8dffd","#d7efed","#ffdfd6","#fbe8be","#f8daea","#dae7ff","#e2efcc","#ffe3ce"][p]+'">'+name[0]+'</b>')+name+"</th>"+cells((j,s)=>{
if(v)return counts[p][j]
let id=p*12+c*6+j
return `<div class="step ${a[id]?"active":""}" dir=ltr>${[-1,1].map(d=>`<button aria-label="${d>0?"زيادة":"تقليل"} ${name} ${colors[c]} ${s}" ${!ready||d<0&&!a[id]?"disabled":""} onclick="sync(${id},${d})">${d>0?"+":"−"}</button>`).join("")}<strong>${a[id]}</strong></div>`
})+"<td>"+(v?sum(counts[p]):sum(a.slice(p*12+c*6,p*12+c*6+6)))+"</td></tr>").join("")+"</tbody><tfoot><tr><th>"+(v?"الإجمالي":colors[c])+"</th>"+cells(j=>v?counts[0][j]+counts[1][j]:counts[c][j])+"<td>"+(v?n:sum(counts[c]))+"</td></tr></tfoot>"
individual.innerHTML=v?'<div class=details><h3>طلب كل واحد</h3>'+people.map((l,p)=>`<p><b>${l}</b> ${person(p)||"لسه ما طلبش"} <b>${totals[p]} زوج</b></p>`).join("")+"</div>":""
copy.disabled=!ready
}
copy.onclick=async()=>{try{await navigator.clipboard.writeText(summary);copy.textContent="تم النسخ ✓";setTimeout(()=>copy.textContent="نسخ الملخص",1600)}catch{modal.querySelector("textarea").value=summary;modal.showModal()}}

const panel=document.querySelector('main')
const db=window.supabase && window.settings?.key ? window.supabase.createClient(settings.url,settings.key):null
let pending=false,channel
async function sync(id,d){
 if(busy){pending=true;return}
 if(!people.length||id!=null&&!ready)return
 busy=true
 if(id!=null){ready=false;render();state.textContent='جاري الحفظ…'}
 try{
  if(id!=null){const result=await db.rpc('adjust_order',{slot:id,delta:d});if(result.error)throw result.error}
  const {data,error}=await db.from('orders').select('id,qty').order('id')
  if(error||data.length!==96)throw Error()
  const b=data.map(row=>row.qty)
  let refresh=!ready||b.join()!=a.join()
  ready=true;a=b;state.textContent='تم التحديث ✓'
  if(refresh)render()
 }catch{
  ready=false;render();state.textContent='تعذّر التحديث. راجع الكمية قبل المحاولة تاني'
  if(id!=null)pending=true
 }finally{busy=false;if(pending){pending=false;setTimeout(()=>sync(),700)}}
}
async function openOrder(){
 const {data,error}=await db.rpc('family_names')
 if(error||data?.length!==8){note.textContent='تعذر فتح الطلب. راجع الاتصال وعضوية الحساب.';return}
 people=data.map(n=>n.replace(/[<>&"]/g,''))
 login.hidden=true;panel.hidden=false
 channel=db.channel('orders').on('postgres_changes',{event:'UPDATE',schema:'public',table:'orders'},()=>sync()).subscribe()
 await sync()
 setInterval(()=>{if(!document.hidden)sync()},15000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
}
login.onsubmit=async e=>{
 e.preventDefault()
 if(!db)return
 note.textContent='جاري الدخول…'
 const {error}=await db.auth.signInWithPassword({email:mail.value.trim(),password:pw.value})
 pw.value=''
 if(error){note.textContent='راجع البريد وكلمة مرور الطلبات والاتصال.';return}
 await openOrder()
}
logout.onclick=async()=>{await db.auth.signOut({scope:'local'});location.reload()}
if(!db)note.textContent='تعذر تحميل إعدادات الاتصال'
else db.auth.getSession().then(({data})=>{if(data.session)openOrder()})
