const initialBooks = [
 {id:1,title:"เจ้าหมีนักผจญภัย",author:"นภัสสร ใจดี",category:"เด็กและเยาวชน",emoji:"🐻",theme:1,stock:3},
 {id:2,title:"สวนดอกไม้ในความทรงจำ",author:"พิมพ์ชนก แสงดาว",category:"นิยาย",emoji:"🌷",theme:2,stock:2},
 {id:3,title:"โลกใบใหญ่ของเรา",author:"ธนกฤต วัฒนา",category:"ความรู้",emoji:"🌎",theme:3,stock:4},
 {id:4,title:"เริ่มต้นรักการอ่าน",author:"อรทัย สุขใจ",category:"พัฒนาตนเอง",emoji:"📖",theme:4,stock:2},
 {id:5,title:"เจ้าหญิงแห่งดวงดาว",author:"มาลินี ฟ้าคราม",category:"นิยาย",emoji:"✨",theme:5,stock:1},
 {id:6,title:"เรื่องเล่าจากทะเล",author:"กานต์ธีรา ทะเลใส",category:"เด็กและเยาวชน",emoji:"🐳",theme:6,stock:3},
 {id:7,title:"ปลูกนิสัยให้เติบโต",author:"ภาณุพงศ์ ตั้งใจ",category:"พัฒนาตนเอง",emoji:"🌱",theme:7,stock:2},
 {id:8,title:"บ้านหลังเล็กของฉัน",author:"สุดารัตน์ อบอุ่น",category:"นิยาย",emoji:"🏡",theme:8,stock:2}
];
const $ = id => document.getElementById(id);
const get = key => JSON.parse(localStorage.getItem(key) || "[]");
const save = (key,value) => localStorage.setItem(key,JSON.stringify(value));
let books = initialBooks.map(b=>({...b}));
let cart = get("libraryCart");
let loans = get("libraryLoans");

function showToast(message){const t=$("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function available(book){return book.stock - loans.filter(l=>l.bookId===book.id && !l.returned).length}
function renderBooks(){
 const query=$("searchInput").value.trim().toLowerCase(), category=$("categoryFilter").value, sort=$("sortFilter").value;
 let list=books.filter(b=>(b.title.toLowerCase().includes(query)||b.author.toLowerCase().includes(query))&&(category==="all"||b.category===category));
 if(sort==="name")list.sort((a,b)=>a.title.localeCompare(b.title,"th"));
 $("resultCount").textContent=`พบหนังสือ ${list.length} รายการ`;
 $("bookGrid").innerHTML=list.map(b=>{const left=available(b),inCart=cart.filter(x=>x===b.id).length;
 return `<article class="book-card">
  <div class="cover-wrap"><div class="cover-art cover-${b.theme}"><span class="emoji">${b.emoji}</span><span>${b.title}</span><small>LITTLE LIBRARY</small></div>
  <span class="status ${left<=0?"unavailable":""}">${left>0?`ว่าง ${left} เล่ม`:"ถูกยืมหมดแล้ว"}</span></div>
  <div class="book-info"><h3>${b.title}</h3><p>${b.author} · ${b.category}</p>
  <div class="book-bottom"><small>ในรายการ ${inCart} เล่ม</small><button class="add-btn" data-add="${b.id}" ${left<=inCart?"disabled":""}>＋ เพิ่มรายการยืม</button></div></div></article>`}).join("") || `<div class="empty-state">ไม่พบหนังสือที่ค้นหา</div>`;
 document.querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>addToCart(Number(btn.dataset.add))));
}
function addToCart(id){const b=books.find(x=>x.id===id);if(cart.filter(x=>x===id).length>=available(b)){showToast("ขออภัย หนังสือเล่มนี้ไม่มีเล่มว่าง");return}cart.push(id);save("libraryCart",cart);renderAll();showToast("เพิ่มหนังสือลงรายการแล้ว ♡")}
function openCart(){ $("cartDrawer").classList.add("show");$("overlay").classList.add("show")}
function closeCart(){ $("cartDrawer").classList.remove("show");$("overlay").classList.remove("show")}
function renderCart(){
 $("cartCount").textContent=cart.length;$("drawerCount").textContent=cart.length;
 if(!cart.length){$("cartItems").innerHTML='<div class="empty-state"><strong>ยังไม่มีหนังสือในรายการ ♡</strong>เลือกหนังสือที่ต้องการยืมได้เลย</div>';return}
 const grouped=[...new Set(cart)].map(id=>({book:books.find(b=>b.id===id),qty:cart.filter(x=>x===id).length}));
 $("cartItems").innerHTML=grouped.map(({book:b,qty})=>`<div class="cart-row"><div class="mini-cover cover-${b.theme}">${b.emoji}</div><div><h4>${b.title}</h4><p>${b.author}</p><p>จำนวน ${qty} เล่ม</p></div><button class="remove-btn" data-remove="${b.id}">นำออก</button></div>`).join("");
 document.querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",()=>{cart=cart.filter(id=>id!==Number(btn.dataset.remove));save("libraryCart",cart);renderAll()}));
}
function confirmBorrow(){
 const name=$("borrowerName").value.trim(),member=$("borrowerId").value.trim();
 if(!cart.length){showToast("กรุณาเลือกหนังสือก่อน");return}
 if(!name||!member){showToast("กรุณากรอกชื่อและรหัสสมาชิก");return}
 const today=new Date(),due=new Date();due.setDate(today.getDate()+7);
 const fmt=d=>d.toLocaleDateString("th-TH",{day:"numeric",month:"short",year:"numeric"});
 cart.forEach(id=>loans.push({loanId:Date.now()+Math.random(),bookId:id,name,member,borrowDate:fmt(today),dueDate:fmt(due),returned:false}));
 save("libraryLoans",loans);cart=[];save("libraryCart",cart);$("borrowerName").value="";$("borrowerId").value="";
 renderAll();closeCart();showToast("ยืนยันการยืมเรียบร้อยแล้ว ♡");showView("myloans");
}
function renderLoans(){
 const active=loans.filter(l=>!l.returned);
 if(!active.length){$("loanList").innerHTML='<div class="empty-state"><strong>ยังไม่มีรายการยืมหนังสือ</strong>เมื่อเลือกและยืนยันการยืมแล้ว รายการจะแสดงที่นี่</div>';return}
 $("loanList").innerHTML=active.map(l=>{const b=books.find(x=>x.id===l.bookId);return `<div class="loan-row"><div><h3>${b?b.title:"หนังสือ"}</h3><p>ผู้ยืม: ${l.name} (${l.member})</p><p>วันที่ยืม: ${l.borrowDate} · กำหนดคืน: ${l.dueDate}</p></div><button class="return-btn" data-return="${l.loanId}">คืนหนังสือ</button></div>`}).join("");
 document.querySelectorAll("[data-return]").forEach(btn=>btn.addEventListener("click",()=>returnBook(Number(btn.dataset.return))));
}
function returnBook(id){const loan=loans.find(l=>l.loanId===id);if(!loan)return;loan.returned=true;loan.returnDate=new Date().toLocaleDateString("th-TH");save("libraryLoans",loans);renderAll();showToast("คืนหนังสือเรียบร้อยแล้ว ♡")}
function renderAll(){renderBooks();renderCart();renderLoans()}
function showView(view){$("homeView").classList.toggle("hidden",view==="myloans");$("loansView").classList.toggle("hidden",view!=="myloans");document.querySelectorAll("[data-view]").forEach(a=>a.classList.toggle("active",a.dataset.view===view));if(view==="myloans")renderLoans();window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-view]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();showView(a.dataset.view);$("navLeft").classList.remove("open")}));
$("openCart").addEventListener("click",openCart);$("closeCart").addEventListener("click",closeCart);$("overlay").addEventListener("click",closeCart);
$("confirmBorrow").addEventListener("click",confirmBorrow);
$("searchInput").addEventListener("input",renderBooks);$("categoryFilter").addEventListener("change",renderBooks);$("sortFilter").addEventListener("change",renderBooks);
$("searchFocus").addEventListener("click",()=>{$("searchInput").focus();$("books").scrollIntoView({behavior:"smooth"})});
$("backToBooks").addEventListener("click",()=>showView("books"));
$("mobileMenu").addEventListener("click",()=>$("navLeft").classList.toggle("open"));
renderAll();