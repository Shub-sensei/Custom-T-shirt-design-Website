const PRODUCTS=[
{id:1,name:"The Essential Tee",kind:"tshirt",price:899,tag:"BESTSELLER",desc:"A considered everyday essential. Heavyweight cotton with a relaxed, easy fit.",image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",color:"#222"},
{id:2,name:"Studio Oversized Tee",kind:"tshirt",price:1099,tag:"NEW ARRIVAL",desc:"An oversized silhouette with a little more room for self-expression.",image:"https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=85",color:"#e8e5de"},
{id:3,name:"The Everyday Hoodie",kind:"hoodie",price:1699,tag:"THE ESSENTIAL",desc:"Soft fleece, clean lines and a comfortable fit for every day.",image:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",color:"#777c82"},
{id:4,name:"Creator Hoodie",kind:"hoodie",price:1899,tag:"LIMITED EDITION",desc:"A premium heavyweight layer, ready for your personal touch.",image:"https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=85",color:"#171717"}
];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],money=n=>"₹"+Number(n).toLocaleString("en-IN");
let cart=JSON.parse(localStorage.getItem("cas-premium-cart")||"[]"),wishlist=JSON.parse(localStorage.getItem("cas-wishlist")||"[]");
let currentKind="tshirt",currentColor="#e8e5de",currentColorName="Oat",currentSize="M",currentInk="#171717",selectedItem=null,drag=null,history=[],future=[],filter="all",sortAsc=false,backView=false;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2300)}
function product(id){return PRODUCTS.find(p=>p.id===Number(id))}
function persistCart(){localStorage.setItem("cas-premium-cart",JSON.stringify(cart));renderCart()}
function renderProducts(){
 let list=PRODUCTS.filter(p=>(filter==="all"||p.kind===filter));
 const q=($("#searchInput")?.value||"").trim().toLowerCase();if(q)list=list.filter(p=>(p.name+" "+p.kind+" "+p.desc).toLowerCase().includes(q));
 if(sortAsc)list.sort((a,b)=>a.price-b.price);
 $("#productGrid").innerHTML=list.map(p=>`<article class="product-card"><div class="product-visual"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.tag}</span><button class="wishlist ${wishlist.includes(p.id)?"active":""}" data-wish="${p.id}" aria-label="Add ${p.name} to wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button><div class="quick-actions"><button data-add="${p.id}">QUICK ADD +</button><button data-quick="${p.id}">QUICK VIEW</button></div></div><div class="product-info"><div><h3>${p.name}</h3><p>${p.kind==="tshirt"?"Premium cotton · T-shirt":"Soft fleece · Hoodie"}</p></div><strong>${money(p.price)}</strong></div></article>`).join("")||'<p class="no-results">No pieces found. Try another search.</p>';
}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.price*x.qty,0);
 $("#cartCount").textContent=count;$("#drawerCount").textContent=`(${count})`;$("#subtotal").textContent=money(total);$("#checkoutTotal").textContent=money(total);
 $("#cartItems").innerHTML=cart.length?cart.map((x,i)=>`<div class="cart-line"><div class="cart-thumb"><img src="${x.image||"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=200&q=70"}" alt=""></div><div><h3>${x.name}</h3><p>${x.size||"M"} · ${x.colorName||"As shown"}</p><strong>${money(x.price)}</strong><div class="qty-control"><button data-qty="${i}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${i}" data-delta="1">+</button></div></div><button class="remove-line" data-remove="${i}">REMOVE</button></div>`).join(""):'<div class="empty-bag"><span>✳</span><p>Your next favourite piece<br>is waiting here.</p><a href="#shop" id="continueShopping">EXPLORE THE COLLECTION ↗</a></div>';
}
function openCart(){$("#cartDrawer").classList.add("open");$("#overlay").classList.add("show");document.body.classList.add("no-scroll")}
function closeCart(){$("#cartDrawer").classList.remove("open");$("#overlay").classList.remove("show");document.body.classList.remove("no-scroll")}
function addItem(item){const key=[item.name,item.size,item.colorName].join("|");const found=cart.find(x=>x.key===key);if(found)found.qty++;else cart.push({...item,key,qty:1});persistCart();toast("Added to your bag.");}
function basePrice(){return currentKind==="tshirt"?899:1699}
function updatePrice(){$("#studioPrice").textContent=money(basePrice())}
function setKind(kind){currentKind=kind;$$(".base-option").forEach(b=>b.classList.toggle("selected",b.dataset.kind===kind));$("#hoodGraphic").style.display=kind==="hoodie"?"block":"none";updatePrice()}
function saveHistory(){history.push(designLayer.innerHTML);if(history.length>30)history.shift();future=[];updateHistoryButtons()}
function restoreHistory(){designLayer.innerHTML=history.pop()||"";selectedItem=null;updateHistoryButtons()}
function updateHistoryButtons(){$("#undoBtn").disabled=history.length===0;$("#redoBtn").disabled=future.length===0}
function addText(){
 const text=$("#designText").value.trim();if(!text){toast("Write something first.");return}saveHistory();
 const el=document.createElement("div");el.className="design-item";el.dataset.type="text";el.textContent=text;el.style.color=currentInk;el.style.fontFamily=$("#fontSelect").value;el.style.fontSize=$("#fontSize").value+"px";designLayer.append(el);selectLayer(el);$("#designText").value="";toast("Text added — drag it into place.");
}
function selectLayer(el){$$(".design-item").forEach(x=>x.classList.remove("selected"));selectedItem=el;if(el)el.classList.add("selected")}
function uploadImage(file){
 if(!file)return;if(!["image/png","image/jpeg","image/webp"].includes(file.type)){toast("Use a PNG, JPG or WEBP image.");return}if(file.size>5*1024*1024){toast("Artwork must be under 5 MB.");return}
 const reader=new FileReader();reader.onload=()=>{saveHistory();const el=document.createElement("div");el.className="design-item";el.dataset.type="image";el.style.left="50%";el.style.top="50%";const img=document.createElement("img");img.src=reader.result;img.alt="Your uploaded artwork";el.append(img);designLayer.append(el);selectLayer(el);toast("Artwork added to your canvas.")};reader.readAsDataURL(file)
}
function clearDesign(){if(!designLayer.children.length)return;saveHistory();designLayer.innerHTML="";selectedItem=null;toast("Canvas cleared.")}
function positionDesign(pos){$("#printBoundary").classList.remove("left","large");if(pos!=="center")$("#printBoundary").classList.add(pos);$$(".position-option").forEach(b=>b.classList.toggle("selected",b.dataset.position===pos))}
function addCustomToCart(){
 const design=designLayer.innerHTML;addItem({name:`Custom ${currentKind==="tshirt"?"T-Shirt":"Hoodie"}`,price:basePrice(),size:currentSize,color:currentColor,colorName:currentColorName,image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=70",design});}
function openModal(id){$(id).classList.add("show");document.body.classList.add("no-scroll")}
function closeModal(el){el.classList.remove("show");if(!$(".modal-overlay.show")&&!$("#cartDrawer").classList.contains("open"))document.body.classList.remove("no-scroll")}
function openQuick(id){const p=product(id);$("#quickViewContent").innerHTML=`<div class="quick-content"><img src="${p.image}" alt="${p.name}"><div><p class="eyebrow">${p.tag}</p><h2>${p.name}</h2><p>${p.desc}</p><strong>${money(p.price)}</strong><button class="button button-black" data-modal-add="${p.id}">ADD TO BAG ↗</button></div></div>`;openModal("#quickViewModal")}
function exportPreview(){
 const shape=$("#garmentShape").getAttribute("d"),elements=[...designLayer.children].map(el=>{
  const left=parseFloat(el.style.left)||50,top=parseFloat(el.style.top)||50;
  if(el.dataset.type==="text"){const font=(el.style.fontFamily||"Arial").replace(/[^a-zA-Z ]/g,"");const size=parseInt(el.style.fontSize)||24;return `<text x="${left*4.4}" y="${top*4.7}" text-anchor="middle" fill="${el.style.color||currentInk}" font-family="${font}" font-size="${size}" font-weight="bold">${xml(el.textContent)}</text>`}
  const img=el.querySelector("img");if(img){const w=95,h=100;return `<image href="${img.src}" x="${left*4.4-w/2}" y="${top*4.7-h/2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`}return "";
 }).join("");
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="880" height="940" viewBox="0 0 440 470"><rect width="440" height="470" fill="#e8e5de"/><path d="${shape}" fill="${currentColor}" stroke="#000" stroke-opacity=".1" stroke-width="2"/>${elements}</svg>`;
 const blob=new Blob([svg],{type:"image/svg+xml"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="cas-custom-design.svg";a.click();URL.revokeObjectURL(url);toast("Your SVG preview is downloading.");
}
function xml(s){return s.replace(/[<>&'"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;","'":"&apos;",'"':"&quot;"}[c]))}

// Initial render
renderProducts();renderCart();updatePrice();updateHistoryButtons();

// Catalogue controls
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;$$(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
$("#sortButton").addEventListener("click",()=>{sortAsc=!sortAsc;$("#sortButton").textContent=sortAsc?"PRICE: LOW–HIGH ↑":"FEATURED ↕";renderProducts()});
$("#productGrid").addEventListener("click",e=>{
 const wish=e.target.closest("[data-wish]");if(wish){const id=Number(wish.dataset.wish);wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];localStorage.setItem("cas-wishlist",JSON.stringify(wishlist));renderProducts();toast(wishlist.includes(id)?"Saved to your wishlist.":"Removed from wishlist.");return}
 const add=e.target.closest("[data-add]");if(add){const p=product(add.dataset.add);addItem({name:p.name,price:p.price,size:"M",color:p.color,colorName:"As shown",image:p.image});return}
 const quick=e.target.closest("[data-quick]");if(quick)openQuick(quick.dataset.quick);
});
$("#quickViewContent").addEventListener("click",e=>{const b=e.target.closest("[data-modal-add]");if(!b)return;const p=product(b.dataset.modalAdd);addItem({name:p.name,price:p.price,size:"M",color:p.color,colorName:"As shown",image:p.image});closeModal($("#quickViewModal"))});

// Search
$("#searchToggle").addEventListener("click",()=>{$("#searchBar").classList.toggle("open");if($("#searchBar").classList.contains("open"))$("#searchInput").focus()});
$("#searchClose").addEventListener("click",()=>{$("#searchBar").classList.remove("open");$("#searchInput").value="";renderProducts()});
$("#searchInput").addEventListener("input",renderProducts);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){$("#searchBar").classList.remove("open");$$(".modal-overlay.show").forEach(closeModal);closeCart()}});

// Cart and checkout
$("#cartOpen").addEventListener("click",openCart);$("#cartClose").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
$("#cartItems").addEventListener("click",e=>{
 const rem=e.target.closest("[data-remove]");if(rem){cart.splice(Number(rem.dataset.remove),1);persistCart();return}
 const qty=e.target.closest("[data-qty]");if(qty){const i=Number(qty.dataset.qty);cart[i].qty+=Number(qty.dataset.delta);if(cart[i].qty<1)cart.splice(i,1);persistCart()}
});
$("#cartItems").addEventListener("click",e=>{if(e.target.closest("#continueShopping"))closeCart()});
$("#checkoutBtn").addEventListener("click",()=>{if(!cart.length){toast("Your bag is empty.");return}closeCart();openModal("#checkoutModal")});
$("#checkoutClose").addEventListener("click",()=>closeModal($("#checkoutModal")));
$("#checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")closeModal(e.target)});
$("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const orders=JSON.parse(localStorage.getItem("cas-demo-orders")||"[]");const total=cart.reduce((s,x)=>s+x.price*x.qty,0);const id="CAS-"+Date.now().toString().slice(-7);orders.push({id,date:new Date().toISOString(),customer:data,items:cart,total});localStorage.setItem("cas-demo-orders",JSON.stringify(orders));cart=[];persistCart();e.target.reset();closeModal($("#checkoutModal"));toast(`Demo order ${id} created. No payment was taken.`)});

// Studio tabs and garment options
$$(".studio-tab").forEach(b=>b.addEventListener("click",()=>{$$(".studio-tab").forEach(x=>x.classList.toggle("active",x===b));$$(".studio-panel").forEach(x=>x.classList.toggle("active",x.id===b.dataset.tab));$(".step-count").textContent=b.dataset.tab==="garmentPanel"?"01 / 03":b.dataset.tab==="artPanel"?"02 / 03":"03 / 03"}));
$$(".base-option").forEach(b=>b.addEventListener("click",()=>setKind(b.dataset.kind)));
$("#colorOptions").addEventListener("click",e=>{const b=e.target.closest("[data-color]");if(!b)return;currentColor=b.dataset.color;currentColorName=b.dataset.name;$$(".color-dot[data-color]").forEach(x=>x.classList.toggle("selected",x===b));$("#garmentShape").setAttribute("fill",currentColor)});
$("#sizeOptions").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;currentSize=b.textContent;$$(".size-options button").forEach(x=>x.classList.toggle("selected",x===b))});
$("#inkOptions").addEventListener("click",e=>{const b=e.target.closest("[data-ink]");if(!b)return;currentInk=b.dataset.ink;$$(".ink-dot").forEach(x=>x.classList.toggle("selected",x===b));if(selectedItem?.dataset.type==="text")selectedItem.style.color=currentInk});
$$(".position-option").forEach(b=>b.addEventListener("click",()=>positionDesign(b.dataset.position)));
$("#addText").addEventListener("click",addText);$("#imageUpload").addEventListener("change",e=>{uploadImage(e.target.files[0]);e.target.value=""});
$("#addToBag").addEventListener("click",addCustomToCart);$("#downloadPreview").addEventListener("click",exportPreview);$("#clearDesign").addEventListener("click",clearDesign);
$("#removeLayer").addEventListener("click",()=>{if(!selectedItem){toast("Select a design layer first.");return}saveHistory();selectedItem.remove();selectedItem=null;toast("Layer removed.")});
$("#bringFront").addEventListener("click",()=>{if(selectedItem){saveHistory();designLayer.append(selectedItem)}});
$("#sendBack").addEventListener("click",()=>{if(selectedItem){saveHistory();designLayer.prepend(selectedItem)}});
$("#undoBtn").addEventListener("click",()=>{if(!history.length)return;future.push(designLayer.innerHTML);restoreHistory()});
$("#redoBtn").addEventListener("click",()=>{if(!future.length)return;history.push(designLayer.innerHTML);designLayer.innerHTML=future.pop();updateHistoryButtons()});
$("#designLayer").addEventListener("click",e=>{const el=e.target.closest(".design-item");if(el)selectLayer(el)});
$("#designLayer").addEventListener("pointerdown",e=>{const el=e.target.closest(".design-item");if(!el)return;selectLayer(el);const r=$("#printBoundary").getBoundingClientRect();drag={el,x:e.clientX,y:e.clientY,left:parseFloat(el.style.left)||50,top:parseFloat(el.style.top)||50,w:r.width,h:r.height};el.setPointerCapture(e.pointerId)});
$("#designLayer").addEventListener("pointermove",e=>{if(!drag)return;const dx=(e.clientX-drag.x)/drag.w*100,dy=(e.clientY-drag.y)/drag.h*100;drag.el.style.left=Math.max(0,Math.min(100,drag.left+dx))+"%";drag.el.style.top=Math.max(0,Math.min(100,drag.top+dy))+"%";});
$("#designLayer").addEventListener("pointerup",()=>drag=null);$("#designLayer").addEventListener("pointercancel",()=>drag=null);
$("#frontView").addEventListener("click",()=>{backView=false;$("#frontView").classList.add("active");$("#backView").classList.remove("active");$("#garmentShape").style.opacity="1";toast("Front view selected.")});
$("#backView").addEventListener("click",()=>{backView=true;$("#backView").classList.add("active");$("#frontView").classList.remove("active");toast("Back view preview selected. Artwork placement is shared in this prototype.")});

// Size guide, newsletter, nav, scroll
$("#sizeGuideLink").addEventListener("click",e=>{e.preventDefault();openModal("#sizeGuide")});
$$("[data-close-modal]").forEach(b=>b.addEventListener("click",()=>closeModal(b.closest(".modal-overlay"))));
$$(".modal-overlay").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m)}));
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();toast("Thanks for joining the CAS dispatch.");e.target.reset()});
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").addEventListener("click",e=>{if(e.target.tagName==="A")$("#mainNav").classList.remove("open")});
$("#accountBtn").addEventListener("click",()=>{const orders=JSON.parse(localStorage.getItem("cas-demo-orders")||"[]");toast(orders.length?`You have ${orders.length} demo order(s) on this device.`:"Your account area will be available when customer accounts are connected.")});
window.addEventListener("scroll",()=>$("#backTop").classList.toggle("visible",window.scrollY>500));
$("#backTop").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
