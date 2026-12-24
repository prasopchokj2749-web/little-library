// ============================================
// Little Library - ระบบผู้ดูแล (Admin)
// ใช้ข้อมูลชุดเดียวกับ script.js ผ่าน localStorage
// ============================================

const STORAGE_BOOKS_KEY = "littleLibrary_books";
const STORAGE_LOANS_KEY = "littleLibrary_loans";
const AUTH_KEY = "littleLibrary_adminAuth";

const ADMIN_PASSWORD = "admin1234";

const DEFAULT_BOOKS = [
  { id: 1, title: "เจ้าหมีนักผจญภัย", author: "นภัสสร ใจดี", category: "เด็กและเยาวชน", stock: 3, emoji: "🐻", theme: "peach" },
  { id: 2, title: "สวนดอกไม้ในความทรงจำ", author: "พิมพ์ชนก แสงดาว", category: "นิยาย", stock: 2, emoji: "🌷", theme: "sage" },
  { id: 3, title: "โลกใบใหญ่ของเรา", author: "ธนกฤต วัฒนา", category: "ความรู้", stock: 4, emoji: "🌎", theme: "blue" },
  { id: 4, title: "เริ่มต้นรักการอ่าน", author: "อรทัย สุขใจ", category: "พัฒนาตนเอง", stock: 2, emoji: "📖", theme: "gold" },
  { id: 5, title: "เจ้าหญิงแห่งดวงดาว", author: "มาลินี ฟ้าคราม", category: "นิยาย", stock: 1, emoji: "✨", theme: "lavender" },
  { id: 6, title: "เรื่องเล่าจากทะเล", author: "กานต์ธีรา ทะเลใส", category: "เด็กและเยาวชน", stock: 3, emoji: "🐳", theme: "amber" },
  { id: 7, title: "ปลูกนิสัยให้เติบโต", author: "ภาณุพงศ์ ตั้งใจ", category: "พัฒนาตนเอง", stock: 2, emoji: "🌱", theme: "mint" },
  { id: 8, title: "บ้านหลังเล็กของฉัน", author: "สุดารัตน์ อบอุ่น", category: "นิยาย", stock: 2, emoji: "🏡", theme: "rose" }
];

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error("อ่านข้อมูลไม่สำเร็จ:", key, error);
    return fallback;
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ปรับข้อมูลรายการยืมรุ่นเก่าให้เป็นรูปแบบเดียวกัน
function normalizeLoan(loan) {
  return {
    loanId: Number(loan.loanId ?? loan.id ?? Date.now()),
    bookId: Number(loan.bookId),
    name: loan.name ?? loan.borrower ?? "ไม่ระบุชื่อ",
    member: loan.member ?? loan.memberId ?? "-",
    borrowDate: loan.borrowDate ?? loan.date ?? "-",
    dueDate: loan.dueDate ?? "-",
    returned:
      typeof loan.returned === "boolean"
        ? loan.returned
        : loan.status === "คืนแล้ว",
    returnDate: loan.returnDate ?? ""
  };
}

// โหลดข้อมูลร่วมกับหน้าเว็บไซต์หลัก
let books = loadData(STORAGE_BOOKS_KEY, null);
if (!Array.isArray(books)) {
  books = DEFAULT_BOOKS.map((book) => ({ ...book }));
}

// รองรับข้อมูลรายการยืมเดิม
let loans = loadData(STORAGE_LOANS_KEY, null);
if (!Array.isArray(loans)) {
  const oldLoans = loadData("libraryLoans", []);
  loans = Array.isArray(oldLoans) ? oldLoans.map(normalizeLoan) : [];
} else {
  loans = loans.map(normalizeLoan);
}

saveData(STORAGE_BOOKS_KEY, books);
saveData(STORAGE_LOANS_KEY, loans);

// อ้างอิง HTML
const loginOverlay = document.getElementById("loginOverlay");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const adminPassword = document.getElementById("adminPassword");
const logoutBtn = document.getElementById("logoutBtn");

const bookForm = document.getElementById("bookForm");
const formTitle = document.getElementById("formTitle");
const bookIdInput = document.getElementById("bookId");
const bookTitleInput = document.getElementById("bookTitle");
const bookAuthorInput = document.getElementById("bookAuthor");
const bookCategoryInput = document.getElementById("bookCategory");
const bookStockInput = document.getElementById("bookStock");
const bookEmojiInput = document.getElementById("bookEmoji");
const bookThemeInput = document.getElementById("bookTheme");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const searchBookInput = document.getElementById("searchBookInput");

const booksTableBody = document.getElementById("booksTableBody");
const loansTableBody = document.getElementById("loansTableBody");
const toastEl = document.getElementById("toast");

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2200);
}

// จำนวนหนังสือที่กำลังถูกยืม
function borrowedCount(bookId) {
  return loans.filter(
    (loan) =>
      Number(loan.bookId) === Number(bookId) &&
      !loan.returned
  ).length;
}

// จำนวนหนังสือที่พร้อมให้ยืม
function availableCount(book) {
  return Math.max(
    0,
    Number(book.stock || 0) - borrowedCount(book.id)
  );
}

// ตรวจสอบสถานะล็อกอิน
function checkAuth() {
  if (sessionStorage.getItem(AUTH_KEY) === "true") {
    loginOverlay.classList.add("hidden");
  } else {
    loginOverlay.classList.remove("hidden");
  }
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (adminPassword.value === ADMIN_PASSWORD) {
    sessionStorage.setItem(AUTH_KEY, "true");
    loginError.textContent = "";
    adminPassword.value = "";
    checkAuth();
    showToast("เข้าสู่ระบบแอดมินสำเร็จ");
  } else {
    loginError.textContent = "รหัสผ่านไม่ถูกต้อง";
  }
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(AUTH_KEY);
  checkAuth();
});

// สลับแท็บ
document.querySelectorAll(".tab-btn").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((item) => {
      item.classList.remove("active");
    });

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.remove("active");
    });

    button.classList.add("active");
    document.getElementById(button.dataset.tab).classList.add("active");
  });
});

// อัปเดตตัวเลขสรุป
function renderStats() {
  const totalAvailable = books.reduce(
    (sum, book) => sum + availableCount(book),
    0
  );

  const totalBorrowed = loans.filter((loan) => !loan.returned).length;

  document.getElementById("statTitles").textContent = books.length;
  document.getElementById("statAvailable").textContent = totalAvailable;
  document.getElementById("statBorrowed").textContent = totalBorrowed;
  document.getElementById("statLoans").textContent = loans.length;
}

// แสดงตารางหนังสือ
function renderBooks() {
  const keyword = searchBookInput.value.trim().toLowerCase();

  const filtered = books.filter((book) =>
    book.title.toLowerCase().includes(keyword) ||
    book.author.toLowerCase().includes(keyword) ||
    book.category.toLowerCase().includes(keyword)
  );

  if (filtered.length === 0) {
    booksTableBody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center;color:#7e6c5a;">
          ไม่พบข้อมูลหนังสือ
        </td>
      </tr>
    `;
    return;
  }

  booksTableBody.innerHTML = filtered.map((book) => {
    const available = availableCount(book);

    return `
      <tr>
        <td>
          <div class="book-cell">
            <div class="book-thumb theme-${book.theme || "peach"}">
              ${book.emoji || "📘"}
            </div>
            <div>
              <div class="book-title">${book.title}</div>
              <div class="book-author">${book.author}</div>
            </div>
          </div>
        </td>
        <td>${book.category}</td>
        <td>
          <span class="badge ${available > 0 ? "ok" : "empty"}">
            ${available > 0 ? `ว่าง ${available} เล่ม` : "หมด"}
          </span>
        </td>
        <td>
          <button class="btn-sm" onclick="editBook(${book.id})">แก้ไข</button>
          <button class="btn-sm danger" onclick="deleteBook(${book.id})">ลบ</button>
        </td>
      </tr>
    `;
  }).join("");
}

// แสดงตารางรายการยืม-คืน
function renderLoans() {
  if (loans.length === 0) {
    loansTableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center;color:#7e6c5a;">
          ยังไม่มีรายการยืม-คืน
        </td>
      </tr>
    `;
    return;
  }

  loansTableBody.innerHTML = loans.map((loan) => {
    const book = books.find(
      (item) => Number(item.id) === Number(loan.bookId)
    );

    const status = loan.returned ? "คืนแล้ว" : "กำลังยืม";

    return `
      <tr>
        <td>${loan.name}</td>
        <td>${book ? book.title : "ไม่พบหนังสือ"}</td>
        <td>1 เล่ม</td>
        <td>${loan.borrowDate}</td>
        <td>
          <span class="badge ${loan.returned ? "ok" : "borrowing"}">
            ${status}
          </span>
        </td>
        <td>
          ${
            !loan.returned
              ? `<button class="btn-sm return" onclick="markReturned(${loan.loanId})">รับคืนแล้ว</button>`
              : ""
          }
          <button class="btn-sm danger" onclick="deleteLoan(${loan.loanId})">ลบ</button>
        </td>
      </tr>
    `;
  }).join("");
}

// บันทึกและแสดงข้อมูลทั้งหมด
function refreshAll() {
  saveData(STORAGE_BOOKS_KEY, books);
  saveData(STORAGE_LOANS_KEY, loans);

  renderStats();
  renderBooks();
  renderLoans();
}

// เพิ่มหรือแก้ไขหนังสือ
bookForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const id = bookIdInput.value;

  const payload = {
    title: bookTitleInput.value.trim(),
    author: bookAuthorInput.value.trim(),
    category: bookCategoryInput.value,
    stock: Math.max(0, parseInt(bookStockInput.value, 10) || 0),
    emoji: bookEmojiInput.value.trim() || "📘",
    theme: bookThemeInput.value
  };

  if (id) {
    books = books.map((book) =>
      Number(book.id) === Number(id)
        ? { ...book, ...payload }
        : book
    );

    showToast("แก้ไขข้อมูลหนังสือเรียบร้อย");
  } else {
    books.unshift({
      id: Date.now(),
      ...payload
    });

    showToast("เพิ่มหนังสือใหม่เรียบร้อย");
  }

  resetForm();
  refreshAll();
});

// แก้ไขหนังสือ
function editBook(id) {
  const book = books.find((item) => Number(item.id) === Number(id));
  if (!book) return;

  formTitle.textContent = "แก้ไขหนังสือ";
  bookIdInput.value = book.id;
  bookTitleInput.value = book.title;
  bookAuthorInput.value = book.author;
  bookCategoryInput.value = book.category;
  bookStockInput.value = book.stock;
  bookEmojiInput.value = book.emoji || "📘";

  const allowedThemes = [
    "peach", "sage", "blue", "gold",
    "lavender", "amber", "mint", "rose"
  ];

  bookThemeInput.value = allowedThemes.includes(book.theme)
    ? book.theme
    : "peach";

  cancelEditBtn.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ลบหนังสือ
function deleteBook(id) {
  const hasActiveLoan = loans.some(
    (loan) =>
      Number(loan.bookId) === Number(id) &&
      !loan.returned
  );

  if (hasActiveLoan) {
    alert("หนังสือเล่มนี้ยังมีผู้ยืมอยู่ จึงยังลบไม่ได้");
    return;
  }

  if (!confirm("ต้องการลบหนังสือเล่มนี้ใช่หรือไม่?")) return;

  books = books.filter((book) => Number(book.id) !== Number(id));

  showToast("ลบหนังสือแล้ว");
  refreshAll();
}

// ล้างฟอร์ม
function resetForm() {
  formTitle.textContent = "เพิ่มหนังสือใหม่";
  bookForm.reset();
  bookIdInput.value = "";
  bookStockInput.value = 1;
  bookEmojiInput.value = "📘";
  cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", resetForm);
searchBookInput.addEventListener("input", renderBooks);

// รับคืนหนังสือ
function markReturned(loanId) {
  const loan = loans.find(
    (item) => Number(item.loanId) === Number(loanId)
  );

  if (!loan || loan.returned) return;

  loan.returned = true;
  loan.returnDate = new Date().toLocaleDateString("th-TH");

  showToast("บันทึกการคืนหนังสือเรียบร้อยแล้ว");
  refreshAll();
}

// ลบประวัติรายการยืม
function deleteLoan(loanId) {
  if (!confirm("ต้องการลบประวัติรายการนี้ใช่หรือไม่?")) return;

  loans = loans.filter(
    (loan) => Number(loan.loanId) !== Number(loanId)
  );

  showToast("ลบรายการแล้ว");
  refreshAll();
}

// เพิ่มรายการยืมตัวอย่าง
document.getElementById("addDemoLoanBtn").addEventListener("click", () => {
  const availableBook = books.find(
    (book) => availableCount(book) > 0
  );

  if (!availableBook) {
    showToast("ไม่มีหนังสือว่างให้ยืม");
    return;
  }

  loans.unshift({
    loanId: Date.now() + Math.floor(Math.random() * 100000),
    bookId: Number(availableBook.id),
    name: "ผู้ยืมทดสอบ",
    member: "TEST001",
    borrowDate: new Date().toLocaleDateString("th-TH"),
    dueDate: "-",
    returned: false,
    returnDate: ""
  });

  showToast("เพิ่มรายการยืมทดสอบแล้ว");
  refreshAll();
});

// รับข้อมูลใหม่อัตโนมัติ เมื่อผู้ใช้ยืมหรือคืนหนังสือจากอีกแท็บหนึ่ง
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_BOOKS_KEY || event.key === STORAGE_LOANS_KEY) {
    books = loadData(STORAGE_BOOKS_KEY, DEFAULT_BOOKS);
    loans = loadData(STORAGE_LOANS_KEY, []).map(normalizeLoan);
    refreshAll();
  }
});

// เริ่มต้นระบบ
checkAuth();
refreshAll();