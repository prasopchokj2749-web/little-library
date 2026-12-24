// ============================================
// Little Library - ระบบผู้ใช้งาน
// ใช้ข้อมูลร่วมกับ admin.js ผ่าน localStorage
// ============================================

const BOOKS_KEY = "littleLibrary_books";
const LOANS_KEY = "littleLibrary_loans";
const CART_KEY = "libraryCart";

const initialBooks = [
  { id: 1, title: "เจ้าหมีนักผจญภัย", author: "นภัสสร ใจดี", category: "เด็กและเยาวชน", emoji: "🐻", theme: 1, stock: 3 },
  { id: 2, title: "สวนดอกไม้ในความทรงจำ", author: "พิมพ์ชนก แสงดาว", category: "นิยาย", emoji: "🌷", theme: 2, stock: 2 },
  { id: 3, title: "โลกใบใหญ่ของเรา", author: "ธนกฤต วัฒนา", category: "ความรู้", emoji: "🌎", theme: 3, stock: 4 },
  { id: 4, title: "เริ่มต้นรักการอ่าน", author: "อรทัย สุขใจ", category: "พัฒนาตนเอง", emoji: "📖", theme: 4, stock: 2 },
  { id: 5, title: "เจ้าหญิงแห่งดวงดาว", author: "มาลินี ฟ้าคราม", category: "นิยาย", emoji: "✨", theme: 5, stock: 1 },
  { id: 6, title: "เรื่องเล่าจากทะเล", author: "กานต์ธีรา ทะเลใส", category: "เด็กและเยาวชน", emoji: "🐳", theme: 6, stock: 3 },
  { id: 7, title: "ปลูกนิสัยให้เติบโต", author: "ภาณุพงศ์ ตั้งใจ", category: "พัฒนาตนเอง", emoji: "🌱", theme: 7, stock: 2 },
  { id: 8, title: "บ้านหลังเล็กของฉัน", author: "สุดารัตน์ อบอุ่น", category: "นิยาย", emoji: "🏡", theme: 8, stock: 2 }
];

const $ = (id) => document.getElementById(id);

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error("อ่านข้อมูลไม่สำเร็จ:", key, error);
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// แปลงข้อมูลรายการยืมรุ่นเก่าให้เป็นรูปแบบกลาง
function normalizeLoan(loan) {
  const isReturned =
    typeof loan.returned === "boolean"
      ? loan.returned
      : loan.status === "คืนแล้ว";

  return {
    loanId: Number(loan.loanId ?? loan.id ?? Date.now()),
    bookId: Number(loan.bookId),
    name: loan.name ?? loan.borrower ?? "ไม่ระบุชื่อ",
    member: loan.member ?? loan.memberId ?? "-",
    borrowDate: loan.borrowDate ?? loan.date ?? "-",
    dueDate: loan.dueDate ?? "-",
    returned: isReturned,
    returnDate: loan.returnDate ?? ""
  };
}

// โหลดข้อมูลหนังสือร่วมกับหน้าแอดมิน
let books = loadData(BOOKS_KEY, null);
if (!Array.isArray(books)) {
  books = initialBooks.map((book) => ({ ...book }));
}

// ย้ายรายการยืมเก่ามาใช้คีย์กลาง
let loans = loadData(LOANS_KEY, null);
if (!Array.isArray(loans)) {
  const oldLoans = loadData("libraryLoans", []);
  loans = Array.isArray(oldLoans) ? oldLoans.map(normalizeLoan) : [];
} else {
  loans = loans.map(normalizeLoan);
}

let cart = loadData(CART_KEY, []);
if (!Array.isArray(cart)) cart = [];

saveData(BOOKS_KEY, books);
saveData(LOANS_KEY, loans);
saveData(CART_KEY, cart);

function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2300);
}

// แปลงชื่อธีมจากหน้าแอดมินให้ตรงกับ CSS ของหน้าแรก
function getCoverTheme(theme) {
  const themeMap = {
    peach: 1,
    sage: 2,
    blue: 3,
    gold: 4,
    lavender: 5,
    amber: 6,
    mint: 7,
    rose: 8
  };

  return themeMap[theme] || Number(theme) || 1;
}

// จำนวนเล่มที่ยังสามารถยืมได้
function available(book) {
  const borrowedCount = loans.filter(
    (loan) => Number(loan.bookId) === Number(book.id) && !loan.returned
  ).length;

  return Math.max(0, Number(book.stock || 0) - borrowedCount);
}

function renderBooks() {
  const query = $("searchInput").value.trim().toLowerCase();
  const category = $("categoryFilter").value;
  const sort = $("sortFilter").value;

  let list = books.filter((book) => {
    const matchesText =
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query);

    const matchesCategory =
      category === "all" || book.category === category;

    return matchesText && matchesCategory;
  });

  if (sort === "name") {
    list.sort((a, b) => a.title.localeCompare(b.title, "th"));
  }

  $("resultCount").textContent = `พบหนังสือ ${list.length} รายการ`;

  $("bookGrid").innerHTML = list.map((book) => {
    const left = available(book);
    const inCart = cart.filter((id) => Number(id) === Number(book.id)).length;
    const theme = getCoverTheme(book.theme);

    return `
      <article class="book-card">
        <div class="cover-wrap">
          <div class="cover-art cover-${theme}">
            <span class="emoji">${book.emoji || "📘"}</span>
            <span>${book.title}</span>
            <small>LITTLE LIBRARY</small>
          </div>
          <span class="status ${left <= 0 ? "unavailable" : ""}">
            ${left > 0 ? `ว่าง ${left} เล่ม` : "ถูกยืมหมดแล้ว"}
          </span>
        </div>
        <div class="book-info">
          <h3>${book.title}</h3>
          <p>${book.author} · ${book.category}</p>
          <div class="book-bottom">
            <small>ในรายการ ${inCart} เล่ม</small>
            <button class="add-btn" data-add="${book.id}" ${left <= inCart ? "disabled" : ""}>
              ＋ เพิ่มรายการยืม
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("") || `<div class="empty-state">ไม่พบหนังสือที่ค้นหา</div>`;

  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(Number(button.dataset.add));
    });
  });
}

function addToCart(id) {
  const book = books.find((item) => Number(item.id) === Number(id));
  if (!book) return;

  const alreadyInCart = cart.filter(
    (item) => Number(item) === Number(id)
  ).length;

  if (alreadyInCart >= available(book)) {
    showToast("ขออภัย หนังสือเล่มนี้ไม่มีเล่มว่าง");
    return;
  }

  cart.push(Number(id));
  saveData(CART_KEY, cart);
  renderAll();
  showToast("เพิ่มหนังสือลงรายการแล้ว ♡");
}

function openCart() {
  $("cartDrawer").classList.add("show");
  $("overlay").classList.add("show");
}

function closeCart() {
  $("cartDrawer").classList.remove("show");
  $("overlay").classList.remove("show");
}

function renderCart() {
  $("cartCount").textContent = cart.length;
  $("drawerCount").textContent = cart.length;

  if (!cart.length) {
    $("cartItems").innerHTML = `
      <div class="empty-state">
        <strong>ยังไม่มีหนังสือในรายการ ♡</strong>
        เลือกหนังสือที่ต้องการยืมได้เลย
      </div>
    `;
    return;
  }

  const grouped = [...new Set(cart)].map((id) => ({
    book: books.find((book) => Number(book.id) === Number(id)),
    qty: cart.filter((item) => Number(item) === Number(id)).length
  })).filter((item) => item.book);

  $("cartItems").innerHTML = grouped.map(({ book, qty }) => `
    <div class="cart-row">
      <div class="mini-cover cover-${getCoverTheme(book.theme)}">${book.emoji || "📘"}</div>
      <div>
        <h4>${book.title}</h4>
        <p>${book.author}</p>
        <p>จำนวน ${qty} เล่ม</p>
      </div>
      <button class="remove-btn" data-remove="${book.id}">นำออก</button>
    </div>
  `).join("");

  document.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.remove);
      cart = cart.filter((item) => Number(item) !== id);
      saveData(CART_KEY, cart);
      renderAll();
    });
  });
}

function confirmBorrow() {
  const name = $("borrowerName").value.trim();
  const member = $("borrowerId").value.trim();

  if (!cart.length) {
    showToast("กรุณาเลือกหนังสือก่อน");
    return;
  }

  if (!name || !member) {
    showToast("กรุณากรอกชื่อและรหัสสมาชิก");
    return;
  }

  // ตรวจสอบสต็อกอีกครั้งก่อนยืนยัน
  const requested = {};
  cart.forEach((id) => {
    requested[id] = (requested[id] || 0) + 1;
  });

  for (const id of Object.keys(requested)) {
    const book = books.find((item) => Number(item.id) === Number(id));
    if (!book || requested[id] > available(book)) {
      showToast("หนังสือบางเล่มหมดแล้ว กรุณาตรวจสอบรายการใหม่");
      renderAll();
      return;
    }
  }

  const today = new Date();
  const due = new Date();
  due.setDate(due.getDate() + 7);

  const formatDate = (date) =>
    date.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  cart.forEach((id) => {
    loans.push({
      loanId: Date.now() + Math.floor(Math.random() * 100000),
      bookId: Number(id),
      name,
      member,
      borrowDate: formatDate(today),
      dueDate: formatDate(due),
      returned: false,
      returnDate: ""
    });
  });

  saveData(LOANS_KEY, loans);

  cart = [];
  saveData(CART_KEY, cart);

  $("borrowerName").value = "";
  $("borrowerId").value = "";

  renderAll();
  closeCart();
  showToast("ยืนยันการยืมเรียบร้อยแล้ว ♡");
  showView("myloans");
}

function renderLoans() {
  const activeLoans = loans.filter((loan) => !loan.returned);

  if (!activeLoans.length) {
    $("loanList").innerHTML = `
      <div class="empty-state">
        <strong>ยังไม่มีรายการยืมหนังสือ</strong>
        เมื่อเลือกและยืนยันการยืมแล้ว รายการจะแสดงที่นี่
      </div>
    `;
    return;
  }

  $("loanList").innerHTML = activeLoans.map((loan) => {
    const book = books.find(
      (item) => Number(item.id) === Number(loan.bookId)
    );

    return `
      <div class="loan-row">
        <div>
          <h3>${book ? book.title : "หนังสือ"}</h3>
          <p>ผู้ยืม: ${loan.name} (${loan.member})</p>
          <p>วันที่ยืม: ${loan.borrowDate} · กำหนดคืน: ${loan.dueDate}</p>
        </div>
        <button class="return-btn" data-return="${loan.loanId}">
          คืนหนังสือ
        </button>
      </div>
    `;
  }).join("");

  document.querySelectorAll("[data-return]").forEach((button) => {
    button.addEventListener("click", () => {
      returnBook(Number(button.dataset.return));
    });
  });
}

function returnBook(id) {
  const loan = loans.find((item) => Number(item.loanId) === Number(id));
  if (!loan || loan.returned) return;

  loan.returned = true;
  loan.returnDate = new Date().toLocaleDateString("th-TH");

  saveData(LOANS_KEY, loans);
  renderAll();
  showToast("คืนหนังสือเรียบร้อยแล้ว ♡");
}

function renderAll() {
  renderBooks();
  renderCart();
  renderLoans();
}

function showView(view) {
  $("homeView").classList.toggle("hidden", view === "myloans");
  $("loansView").classList.toggle("hidden", view !== "myloans");

  document.querySelectorAll("[data-view]").forEach((link) => {
    link.classList.toggle("active", link.dataset.view === view);
  });

  if (view === "myloans") renderLoans();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// เมนูนำทาง
document.querySelectorAll("[data-view]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showView(link.dataset.view);
    $("navLeft").classList.remove("open");
  });
});

// ปุ่มเปิด/ปิดรายการยืม
$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
$("confirmBorrow").addEventListener("click", confirmBorrow);

// ค้นหาและกรองหนังสือ
$("searchInput").addEventListener("input", renderBooks);
$("categoryFilter").addEventListener("change", renderBooks);
$("sortFilter").addEventListener("change", renderBooks);

$("searchFocus").addEventListener("click", () => {
  $("searchInput").focus();
  $("books").scrollIntoView({ behavior: "smooth" });
});

$("backToBooks").addEventListener("click", () => showView("books"));

$("mobileMenu").addEventListener("click", () => {
  $("navLeft").classList.toggle("open");
});

// รับข้อมูลใหม่อัตโนมัติ เมื่อหน้าแอดมินเปลี่ยนข้อมูลในอีกแท็บหนึ่ง
window.addEventListener("storage", (event) => {
  if (event.key === BOOKS_KEY || event.key === LOANS_KEY) {
    books = loadData(BOOKS_KEY, initialBooks);
    loans = loadData(LOANS_KEY, []).map(normalizeLoan);
    renderAll();
  }
});

// เริ่มต้นแสดงข้อมูล
renderAll();