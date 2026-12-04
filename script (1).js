const SH={Shirt:"M30 15 L10 28 L20 42 L28 38 L28 88 L72 88 L72 38 L80 42 L90 28 L70 15 Q50 28 30 15Z",
Pants:"M28 12 H72 L78 90 H55 L50 40 L45 90 H22 Z",
Dress:"M38 10 H62 L60 35 L78 90 H22 L40 35 Z",
Jacket:"M32 12 L8 30 L14 70 L26 66 L26 90 H74 V66 L86 70 L92 30 L68 12 L50 30 Z"};
const COL=["#d9498a","#2d5d8b","#7a8aa0","#b9822f","#3f8f6b","#8a5fb0","#c4554a","#4a6fa5"];
const SEED=[
["Faded denim jacket","Jacket","M","Good","Soft wash, all buttons intact.",180,450],
["Striped knit top","Shirt","S","Like new","No pilling, no stains.",60,180],
["Black straight pants","Pants","M","Good","Light fading at the knees.",90,260],
["Floral midi dress","Dress","M","Like new","Lining intact, zipper works.",120,350],
["White oversized tee","Shirt","L","Good","Clean collar, no yellowing.",40,120],
["Olive cargo pants","Pants","L","Minor flaw","One pocket stitch redone, photographed.",100,240],
["Corduroy jacket","Jacket","L","Good","Slight wear on cuffs.",200,520],
["Plaid polo","Shirt","M","Like new","Worn once, tags removed.",70,200],
["Gray hoodie","Jacket","XL","Minor flaw","Small faded spot on sleeve, shown in photo 3.",110,280],
["Pleated school skirt dress","Dress","S","Good","Hem checked, no tears.",80,230],
["Light-wash jeans","Pants","S","Good","No rips, true to size.",130,340],
["Linen button-up","Shirt","XL","Like new","Crisp, no odor.",90,250]
].map((r,i)=>({id:"i"+i,name:r[0],cat:r[1],size:r[2],cond:r[3],note:r[4],cost:r[5],price:r[6],status:"live",col:i%COL.length,sup:i%4===3?"Backup supplier":"Main wholesaler",isNew:i<4}));
let S={items:SEED,cart:[],orders:[]};
try{const r=localStorage.getItem("am-mvp");if(r){const p=JSON.parse(r);if(p&&p.items)S=p}}catch(e){}
let A={users:[],session:null};
try{const r=localStorage.getItem("am-acct");if(r){const p=JSON.parse(r);if(p&&Array.isArray(p.users))A=p}}catch(e){}
const saveA=()=>{try{localStorage.setItem("am-acct",JSON.stringify(A))}catch(e){}};
let U=A.users.find(u=>u.email===A.session)||null;
const SELLER_CODE="AM2026";
async function hash(p){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("am:"+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return"p:"+p}}
function setU(u){U=u;A.session=u?u.email:null;saveA();render()}
let P={theme:"auto",acc:"",banner:"grad",gname:"",gnum:"",gqr:""};
try{const r=localStorage.getItem("am-prefs");if(r)Object.assign(P,JSON.parse(r))}catch(e){}
const saveP=()=>{try{localStorage.setItem("am-prefs",JSON.stringify(P))}catch(e){}};
const SEEDREV=[{n:"Sample buyer A",r:5,t:"Matched the photos exactly. Fast reply."},{n:"Sample buyer B",r:4,t:"Fair price and honest condition notes."}];
if(!S.reviews)S.reviews=SEEDREV.slice();if(!S.expenses)S.expenses=[];S.items.forEach(i=>{if(!i.sup)i.sup="Main wholesaler"});
const save=()=>{try{localStorage.setItem("am-mvp",JSON.stringify(S))}catch(e){}};
const FLOW=m=>m==="Delivery"?["Placed","Packed","Out for delivery","Delivered"]:["Placed","Packed","Ready for pickup","Picked up"];
function stepIdx(o){const f=FLOW(o.mode),s=o.status||"Placed";let i=f.indexOf(s);if(i<0)i=s==="Completed"?3:0;return i}
function trackHTML(o){const f=FLOW(o.mode),i=stepIdx(o);return `<div class="steps" aria-label="Order progress">${f.map((s,k)=>`<div class="${k<=i?"on":""}">${s}</div>`).join("")}</div><p>Status: <b>${f[i]}</b></p>`+(o.note?`<p class="meta">Rider or courier: ${esc(o.note)}</p>`:"")+`<ul class="tl">${(o.hist||[]).slice().reverse().map(h=>`<li>${esc(h.s)} · ${new Date(h.t).toLocaleString("en-PH",{dateStyle:"medium",timeStyle:"short"})}</li>`).join("")}</ul>`}
function shrink(file,max,q){return new Promise(res=>{const r=new FileReader();r.onerror=()=>res("");r.onload=()=>{const im=new Image();im.onerror=()=>res("");im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",q||.72))};im.src=r.result};r.readAsDataURL(file)})}
function genQR(t){try{const q=qrcode(0,"M");q.addData(t);q.make();return q.createSvgTag({scalable:true})}catch(e){return"<p class='meta'>QR could not be drawn. Use the number below.</p>"}}
function payBox(){const on=document.querySelector("[name=pay]").value.startsWith("GCash"),b=$("#gpay");b.hidden=!on;$("#proofL").hidden=!on;if(!on)return;const amt=$("#total").textContent;
 b.innerHTML=(P.gqr?`<div class="qr"><img src="${P.gqr}" alt="GCash QR code"></div>`:`<div class="qr">${genQR("GCash "+(P.gnum||"A&M Clothing")+" "+amt)}</div>`)+`<p>Send <b>${amt}</b> to <b>${esc(P.gname||"A&M Clothing")}</b>${P.gnum?" · "+esc(P.gnum):""}</p><p class="meta">${P.gqr?"Scan this with the GCash app.":"This is a sample QR for the demo. The shop owner adds the real GCash QR in Settings."}</p>`}
function renderX(){
 $("#authBtn").textContent=U?"Hi, "+U.name.split(" ")[0]:"Log in";$("#sess").hidden=!U;$("#forms").hidden=!!U;$("#sellBtn").hidden=!(U&&U.role==="seller");$("#gset").hidden=!(U&&U.role==="seller");
 if(U){const pf=$("#pf").elements;pf["name"].value=U.name;pf["phone"].value=U.phone||"";pf["addr"].value=U.addr||"";$("#avW").innerHTML=U.photo?`<img class="av" src="${U.photo}" alt="Profile photo">`:`<div class="av">${esc(U.name.charAt(0).toUpperCase())}</div>`;$("#sessTxt").textContent=U.name+" · "+U.email+" · "+(U.role==="seller"?"Seller":"Customer")+(U.google?" · Gmail":"");
  $("#mine").innerHTML=S.orders.filter(o=>o.email===U.email).map(o=>`<div class="panel"><b>${o.ref}</b> · ${peso(o.total)}${trackHTML(o)}</div>`).join("")||'<p class="meta">No orders yet.</p>'}
 const rv=S.reviews,avg=rv.length?(rv.reduce((a,r)=>a+r.r,0)/rv.length).toFixed(1):"–";
 $("#revs").innerHTML=`<p class="meta">Average ${avg} out of 5 from ${rv.length} reviews</p>`+rv.slice(0,6).map(r=>`<div class="line"><span>${"★".repeat(r.r)}${"☆".repeat(5-r.r)} ${esc(r.t)}</span><span class="meta">${esc(r.n)}</span></div>`).join("");
 const stock=S.items.reduce((a,i)=>a+i.cost,0),exp=S.expenses.reduce((a,x)=>a+x.amt,0),inc=S.orders.reduce((a,o)=>a+o.total,0);
 $("#cap").innerHTML=[["Startup capital",peso(100000)],["Spent on stock","−"+peso(stock)],["Other expenses","−"+peso(exp)],["Sales received",peso(inc)],["Estimated cash left",peso(100000-stock-exp+inc)]].map((r,k)=>`<div class="line${k===4?" tot":""}"><span>${r[0]}</span><span>${r[1]}</span></div>`).join("")+S.expenses.map(x=>`<div class="line meta"><span>${esc(x.label)}</span><span>${peso(x.amt)}</span></div>`).join("");
 const sp=["Main wholesaler","Backup supplier"].map(n=>{const a=S.items.filter(i=>i.sup===n),d=a.filter(i=>i.status==="damaged").length;return{n,t:a.length,d,rate:a.length?Math.round(d/a.length*100):0}});
 const warn=sp[0].d>=2&&sp[0].rate>sp[1].rate;
 $("#sup").innerHTML=sp.map(s=>`<div class="line"><span>${s.n}</span><span>${s.t} items · ${s.d} damaged (${s.rate}%)</span></div>`).join("")+`<p class="${warn?"bad":"meta"}">${warn?"Main wholesaler has 2 or more damaged items. Contact them and buy the next batch from the backup supplier.":"Defect rates are within range. Keep inspecting every batch."}</p>`;
}
const $=s=>document.querySelector(s),peso=n=>"₱"+Number(n).toLocaleString("en-PH");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2200)}
function art(it){return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SH[it.cat]}" fill="${COL[it.col%COL.length]}"/></svg>`}
const cc=c=>c==="Like new"?"c-new":c==="Good"?"c-good":"c-flaw";
function show(v){if(v==="seller"&&!(U&&U.role==="seller")){toast("The Seller page needs a seller account. Log in or create one.");v="auth"}
  if(v==="cart"&&U){const f=$("#f");if(!f.elements["name"].value)f.elements["name"].value=U.name;if(!f.elements["contact"].value)f.elements["contact"].value=U.phone||U.email;if(U.addr&&!f.elements["addr"].value)f.elements["addr"].value=U.addr}
  ["shop","cart","seller","auth","settings"].forEach(s=>$("#"+s).hidden=s!==v);
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v===v));
  try{history.replaceState(null,"","#"+v)}catch(e){} render()}
function render(){
  $("#cc").textContent=S.cart.length;renderX();
  const q=$("#q").value.toLowerCase(),fc=$("#fc").value,fs=$("#fs").value,fn=$("#fn").value;
  const list=S.items.filter(i=>i.status!=="damaged"&&(!q||i.name.toLowerCase().includes(q))&&(!fc||i.cat===fc)&&(!fs||i.size===fs)&&(!fn||i.cond===fn)&&(!$("#fnew").checked||i.isNew));
  $("#grid").innerHTML=list.map(i=>{const sold=i.status==="sold",inC=S.cart.includes(i.id);
    return `<article class="card ${sold?"sold":""}"><div class="pic">${i.img?`<img src="${i.img}" alt="${esc(i.name)}">`:art(i)}</div><div class="b"><h3>${esc(i.name)}${i.isNew&&!sold?' <span class="badge">New</span>':""}</h3>
    <div class="meta">${i.cat} · Size ${i.size}</div><span class="cond ${cc(i.cond)}">${i.cond}</span><div class="note">${esc(i.note)}</div>
    <div class="row"><span class="price">${peso(i.price)}</span><button class="btn" data-add="${i.id}" ${sold||inC?"disabled":""}>${sold?"Sold":inC?"In cart":"Add to cart"}</button></div></div></article>`}).join("");
  $("#empty").hidden=list.length>0;
  const ci=S.cart.map(id=>S.items.find(i=>i.id===id)).filter(Boolean);
  $("#cartList").innerHTML=ci.length?ci.map(i=>`<div class="line"><span>${esc(i.name)} <span class="meta">(${i.size})</span></span><span>${peso(i.price)} <button class="btn alt" data-rm="${i.id}" aria-label="Remove ${esc(i.name)}">Remove</button></span></div>`).join(""):`<p class="meta">Your cart is empty. Add a piece from the shop.</p>`;
  const sub=ci.reduce((a,i)=>a+i.price,0),dc=ci.length>=3?Math.round(sub*0.1):0;$("#discL").hidden=!dc;$("#disc").textContent="−"+peso(dc);$("#total").textContent=peso(sub-dc);payBox();
  $("#inv").innerHTML=S.items.map(i=>`<tr><td>${esc(i.name)}<div class="meta">${i.cat} · ${i.size} · ${i.cond}</div></td>
    <td class="${i.status==="damaged"?"bad":i.status==="sold"?"ok":""}">${i.status==="live"?"Live":i.status==="sold"?"Sold":"Pulled (damaged)"}</td>
    <td>${peso(i.cost)}</td><td>${peso(i.price)}</td><td>${peso(i.price-i.cost)}</td>
    <td>${i.status==="live"?`<button class="btn danger" data-dmg="${i.id}">Mark damaged</button>`:i.status==="damaged"?`<button class="btn alt" data-ok="${i.id}">Relist</button>`:""}</td></tr>`).join("");
  const sold=S.items.filter(i=>i.status==="sold"),rev=sold.reduce((a,i)=>a+i.price,0),pr=sold.reduce((a,i)=>a+i.price-i.cost,0);
  $("#stats").textContent=`Sold ${sold.length} of ${S.items.length} items · Revenue ${peso(rev)} · Profit ${peso(pr)} · Damaged and pulled: ${S.items.filter(i=>i.status==="damaged").length}`;
  $("#ord").innerHTML=S.orders.length?S.orders.map(o=>`<tr><td>${o.ref}</td><td>${esc(o.name)}<div class="meta">${esc(o.contact)}</div></td><td>${o.items.map(esc).join(", ")}</td><td>${o.mode}${o.addr?"<div class='meta'>"+esc(o.addr)+"</div>":""}<div class="meta">${esc(o.pay)}</div>${o.proof?`<img src="${o.proof}" alt="Payment screenshot" style="width:64px;display:block;margin-top:4px;border-radius:6px">`:""}</td><td>${peso(o.total)}</td><td><select data-st="${o.ref}" aria-label="Status for ${o.ref}">${FLOW(o.mode).map((s,k)=>`<option ${k===stepIdx(o)?"selected":""}>${s}</option>`).join("")}</select><input data-nt="${o.ref}" value="${esc(o.note||"")}" placeholder="Rider name or number" aria-label="Rider note for ${o.ref}" style="margin-top:6px"></td></tr>`).join(""):`<tr><td colspan="6" class="meta">No orders yet.</td></tr>`;
}
document.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  if(t.dataset.v)return show(t.dataset.v);
  if(t.dataset.add){S.cart.push(t.dataset.add);save();render();toast("Added to cart")}
  if(t.dataset.rm){S.cart=S.cart.filter(x=>x!==t.dataset.rm);save();render()}
  if(t.dataset.dmg){const i=S.items.find(x=>x.id===t.dataset.dmg);i.status="damaged";S.cart=S.cart.filter(x=>x!==i.id);save();render();toast("Pulled from listing. Contact "+i.sup+".")}
  if(t.dataset.ok){S.items.find(x=>x.id===t.dataset.ok).status="live";save();render()}
});
["q","fc","fs","fn","fnew"].forEach(id=>$("#"+id).addEventListener("input",render));
$("#mode").addEventListener("change",e=>$("#addrL").hidden=e.target.value!=="Delivery");
$("#place").addEventListener("click",()=>{
  const f=$("#f"),d=Object.fromEntries(new FormData(f)),err=$("#err");err.textContent="";
  if(!U){toast("Log in or create an account to place your order.");show("auth");return}
  const ci=S.cart.map(id=>S.items.find(i=>i.id===id)).filter(i=>i&&i.status==="live");
  if(!ci.length){err.textContent="Your cart is empty. Add an item first.";return}
  if(!d.name.trim()||!d.contact.trim()){err.textContent="Enter your name and contact so we can confirm your order.";return}
  if(d.mode==="Delivery"&&!(d.addr||"").trim()){err.textContent="Enter a delivery address.";return}
  const sub=ci.reduce((a,i)=>a+i.price,0),total=sub-(ci.length>=3?Math.round(sub*0.1):0),ref="AM-"+String(S.orders.length+1).padStart(4,"0");
  S.orders.unshift({ref,name:d.name,contact:d.contact,mode:d.mode,addr:d.mode==="Delivery"?d.addr:"",pay:d.pay,items:ci.map(i=>i.name),total,status:"Placed",email:U.email,proof:d.pay.startsWith("GCash")?PROOF:"",hist:[{s:"Placed",t:Date.now()}],note:""});PROOF="";$("#proofOk").textContent="";
  ci.forEach(i=>i.status="sold");S.cart=[];save();f.reset();$("#addrL").hidden=true;
  const dn=$("#done");dn.hidden=false;
  dn.innerHTML=`<h2>Order ${ref} received</h2><p>Thanks, ${esc(d.name)}. We’ll message you to confirm ${d.mode==="Delivery"?"delivery details":"your pickup time"} before dispatch. Total to pay: <b>${peso(total)}</b> (${esc(d.pay)}). Save your reference to track the order.${d.pay.startsWith("GCash")?" We confirm your GCash payment before packing.":""}</p><form id="rv"><h3>Leave feedback</h3><input type="hidden" name="n" value="${esc(d.name)}"><label>Rating<select name="r"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label><label>Comment<input name="t" required></label><button class="btn" type="submit">Share feedback</button></form>`;
  render();
});
$("#add").addEventListener("submit",async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const img=d.photo&&d.photo.size?await shrink(d.photo,500):"";
  S.items.unshift({id:"n"+Date.now(),name:d.name,cat:d.cat,size:d.size,cond:d.cond,note:d.note,cost:+d.cost,price:+d.price,status:"live",img,sup:d.sup,isNew:true,col:Math.floor(Math.random()*COL.length)});
  save();e.target.reset();render();toast("Listed in the shop")});
$("#reset").addEventListener("click",()=>{S={items:JSON.parse(JSON.stringify(SEED)),cart:[],orders:[],reviews:SEEDREV.slice(),expenses:[]};save();$("#done").hidden=true;render();toast("Demo data reset")});
$("#ex").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));S.expenses.push({label:d.label,amt:+d.amt});save();e.target.reset();render();toast("Expense recorded")});
$("#tf").addEventListener("submit",e=>{e.preventDefault();const r=$("#tref").value.trim().toUpperCase(),o=S.orders.find(x=>x.ref===r);$("#tres").innerHTML=o?`<p><b>${o.ref}</b> for ${esc(o.name)}</p>`+trackHTML(o):"<p class='meta'>No order found with that reference. Check the code in your confirmation.</p>"});
document.addEventListener("submit",e=>{if(e.target.id!=="rv")return;e.preventDefault();const d=Object.fromEntries(new FormData(e.target));S.reviews.unshift({n:d.n||"Buyer",r:+d.r,t:d.t});save();e.target.outerHTML="<p>Thank you. Your feedback is now on the shop page.</p>";render()});
document.addEventListener("change",e=>{const r=e.target.dataset&&e.target.dataset.st;if(!r)return;const o=S.orders.find(x=>x.ref===r);o.status=e.target.value;(o.hist=o.hist||[]).push({s:o.status,t:Date.now()});save();render();toast("Status updated")});
$("#tl").addEventListener("click",()=>{$("#login").hidden=false;$("#signup").hidden=true;$("#tl").className="btn";$("#tc").className="btn alt";$("#aerr").textContent=""});
$("#tc").addEventListener("click",()=>{$("#login").hidden=true;$("#signup").hidden=false;$("#tc").className="btn";$("#tl").className="btn alt";$("#aerr").textContent=""});
$("#role").addEventListener("change",e=>$("#codeL").hidden=e.target.value!=="seller");
$("#login").addEventListener("submit",async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),em=d.email.trim().toLowerCase(),u=A.users.find(x=>x.email===em),err=$("#aerr");
  if(u&&u.google){err.textContent="This account uses Gmail sign-in. Use Continue with Gmail below.";return}
  if(!u||u.pw!==await hash(d.pw)){err.textContent="Email or password is incorrect.";return}
  err.textContent="";setU(u);e.target.reset();toast("Logged in");show(u.role==="seller"?"seller":"shop")});
$("#signup").addEventListener("submit",async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),em=d.email.trim().toLowerCase(),err=$("#aerr");err.textContent="";
  if(A.users.some(x=>x.email===em)){err.textContent="An account with this email already exists. Log in instead.";return}
  if(d.pw.length<6){err.textContent="Use a password with at least 6 characters.";return}
  if(d.role==="seller"&&d.code!==SELLER_CODE){err.textContent="Shop code is incorrect. Ask the shop owner for it.";return}
  const u={name:d.name.trim(),email:em,pw:await hash(d.pw),role:d.role};A.users.push(u);setU(u);e.target.reset();$("#codeL").hidden=true;toast("Account created");show(u.role==="seller"?"seller":"shop")});
$("#gm").addEventListener("submit",e=>{e.preventDefault();const em=String(new FormData(e.target).get("email")).trim().toLowerCase(),err=$("#aerr");
  if(!/^[^@\s]+@(gmail|googlemail)\.com$/.test(em)){err.textContent="Enter a valid Gmail address ending in @gmail.com.";return}
  let u=A.users.find(x=>x.email===em);
  if(u&&!u.google){err.textContent="This email has a password account. Log in with your password.";return}
  if(!u){u={name:em.split("@")[0],email:em,google:true,role:"customer"};A.users.push(u)}
  err.textContent="";setU(u);e.target.reset();toast("Signed in with Gmail");show("shop")});
$("#out").addEventListener("click",()=>{setU(null);toast("Logged out");show("shop")});
let PROOF="";
const ACC=["#2d5d8b","#d9498a","#2f8f67","#7a55c4","#b9822f"];
function applyP(){const r=document.documentElement;if(P.theme==="auto")r.removeAttribute("data-theme");else r.setAttribute("data-theme",P.theme);if(P.acc)r.style.setProperty("--blue",P.acc);else r.style.removeProperty("--blue");r.setAttribute("data-banner",P.banner||"grad")}
function gprev(){$("#gqrPrev").innerHTML=P.gqr?`<div class="qr"><img src="${P.gqr}" alt="Saved GCash QR"></div>`:"No QR uploaded yet. Checkout shows a sample QR until you add yours."}
$("#sTheme").value=P.theme;$("#sBan").value=P.banner;$("#gf").elements["gname"].value=P.gname;$("#gf").elements["gnum"].value=P.gnum;gprev();
$("#sAcc").innerHTML=ACC.map(c=>`<button type="button" data-acc="${c}" style="background:${c}" aria-label="Accent color ${c}" aria-pressed="${(P.acc||ACC[0])===c}"></button>`).join("");
$("#sTheme").addEventListener("change",e=>{P.theme=e.target.value;saveP();applyP()});
$("#sBan").addEventListener("change",e=>{P.banner=e.target.value;saveP();applyP()});
$("#sAcc").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;P.acc=b.dataset.acc===ACC[0]?"":b.dataset.acc;saveP();applyP();[...$("#sAcc").children].forEach(x=>x.setAttribute("aria-pressed",String(x===b)))});
$("#gf").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));P.gname=d.gname.trim();P.gnum=d.gnum.trim();saveP();render();toast("Payment details saved")});
$("#gqr").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;P.gqr=await shrink(f,800,.92);saveP();gprev();render();toast("GCash QR saved")});
$("#proof").addEventListener("change",async e=>{const f=e.target.files[0];PROOF=f?await shrink(f,800):"";$("#proofOk").textContent=PROOF?"Screenshot attached.":""});
document.querySelector("[name=pay]").addEventListener("change",payBox);
$("#pf").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));U.name=d.name.trim()||U.name;U.phone=d.phone.trim();U.addr=d.addr.trim();saveA();render();toast("Profile saved")});
$("#avIn").addEventListener("change",async e=>{const f=e.target.files[0];if(!f||!U)return;U.photo=await shrink(f,160);saveA();render()});
document.addEventListener("change",e=>{const r=e.target.dataset&&e.target.dataset.nt;if(!r)return;S.orders.find(o=>o.ref===r).note=e.target.value.trim();save();render();toast("Rider note saved")});
$("#wipe").addEventListener("click",e=>{if(!e.target.dataset.sure){e.target.dataset.sure="1";e.target.textContent="Tap again to erase everything";return}try{["am-mvp","am-acct","am-prefs"].forEach(k=>localStorage.removeItem(k))}catch(x){}location.reload()});
applyP();
const h=(location.hash||"").slice(1);show(["shop","cart","seller","auth","settings"].includes(h)?h:"shop");
