// ตั้งค่าคีย์สำหรับ localStorage (ปรับชื่อให้ตรงกับ script.js เดิมของคุณได้)
const STORAGE_BOOKS_KEY = "littleLibrary_books";
const STORAGE_LOANS_KEY = "littleLibrary_loans";
const AUTH_KEY = "littleLibrary_adminAuth";

// รหัสผ่านทดสอบ (สำหรับโปรเจกต์หน้าบ้านเท่านั้น)
const ADMIN_PASSWORD = "admin1234";

// ข้อมูลเริ่มต้น (กรณี localStorage ยังว่าง)
const DEFAULT_BOOKS = [
  { id: 1, title: "เจ้าหมีนักผจญภัย", author: "นภัสสร ใจดี", category: "เด็กและเยาวชน", stock: 2, emoji: "🐻", theme: "peach" },
  { id: 2, title: "สวนดอกไม้ในความทรงจำ", author: "พิมพ์ชนก แสงดาว", category: "นิทาน", stock: 2, emoji: "🌷", theme: "sage" },
  { id: 3, title: "โลกใบใหญ่ของเรา", author: "ธนกฤต วัฒนา", category: "ความรู้", stock: 4, emoji: "🌍", theme: "blue" },
  { id: 4, title: "เริ่มต้นรักการอ่าน", author: "อภิชัย สุขใจ", category: "พัฒนาตนเอง", stock: 2, emoji: "📖", theme: "gold" },
  { id: 5, title: "เจ้าหญิงแห่งดวงดาว", author: "มาลินี ฟ้าคราม", category: "นิยาย", stock: 1, emoji: "✨", theme: "lavender" },
  { id: 6, title: "เรื่องเล่าจากทะเล", author: "กานต์ธีรา ทะเลใส", category: "เด็กและเยาวชน", stock: 3, emoji: "🐳", theme: "amber" },
  { id: 7, title: "ปลูกนิสัยให้เติบโต", author: "ภาณุพงศ์ ตั้งใจ", category: "พัฒนาตนเอง", stock: 2, emoji: "🌱", theme: "mint" },
  { id: 8, title: "บ้านหลังเล็กของฉัน", author: "สุดารัตน์ อบอุ่น", category: "นิยาย", stock: 2, emoji: "🏡", theme: "rose" }
];

// โหลด / บันทึกข้อมูล
function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

let books = loadData(STORAGE_BOOKS_KEY, DEFAULT_BOOKS);
let loans = loadData(STORAGE_LOANS_KEY, []);

// อ้างอิง DOM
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

// แจ้งเตือนสั้น ๆ
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2200);
}

// ตรวจสอบสถานะล็อกอิน
function checkAuth() {
  if (sessionStorage.getItem(AUTH_KEY) === "true") {
    loginOverlay.classList.add("hidden");
  } else {
    loginOverlay.classList.remove("hidden");
  }
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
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
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// อัปเดตตัวเลขสรุป
function renderStats() {
  const totalAvailable = books.reduce((sum, b) => sum + Number(b.stock || 0), 0);
  const totalBorrowed = loans
    .filter((l) => l.status === "กำลังยืม")
    .reduce((sum, l) => sum + Number(l.qty || 1), 0);

  document.getElementById("statTitles").textContent = books.length;
  document.getElementById("statAvailable").textContent = totalAvailable;
  document.getElementById("statBorrowed").textContent = totalBorrowed;
  document.getElementById("statLoans").textContent = loans.length;
}

// แสดงตารางหนังสือ
function renderBooks() {
  const keyword = searchBookInput.value.trim().toLowerCase();
  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(keyword) ||
      b.author.toLowerCase().includes(keyword) ||
      b.category.toLowerCase().includes(keyword)
  );

  if (filtered.length === 0) {
    booksTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#7e6c5a;">ไม่พบข้อมูลหนังสือ</td></tr>`;
    return;
  }

  booksTableBody.innerHTML = filtered
    .map(
      (b) => `
      <tr>
        <td>
          <div class="book-cell">
            <div class="book-thumb theme-${b.theme || "peach"}">${b.emoji || "📘"}</div>
            <div>
              <div class="book-title">${b.title}</div>
              <div class="book-author">${b.author}</div>
            </div>
          </div>
        </td>
        <td>${b.category}</td>
        <td>
          <span class="badge ${b.stock > 0 ? "ok" : "empty"}">
            ${b.stock > 0 ? `ว่าง ${b.stock} เล่ม` : "หมด"}
          </span>
        </td>
        <td>
          <button class="btn-sm" onclick="editBook(${b.id})">แก้ไข</button>
          <button class="btn-sm danger" onclick="deleteBook(${b.id})">ลบ</button>
        </td>
      </tr>`
    )
    .join("");
}

// แสดงตารางยืม-คืน
function renderLoans() {
  if (loans.length === 0) {
    loansTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#7e6c5a;">ยังไม่มีรายการยืม-คืน</td></tr>`;
    return;
  }

  loansTableBody.innerHTML = loans
    .map(
      (l) => `
      <tr>
        <td>${l.borrower}</td>
        <td>${l.bookTitle}</td>
        <td>${l.qty} เล่ม</td>
        <td>${l.date}</td>
        <td>
          <span class="badge ${l.status === "คืนแล้ว" ? "ok" : "borrowing"}">${l.status}</span>
        </td>
        <td>
          ${
            l.status === "กำลังยืม"
              ? `<button class="btn-sm return" onclick="markReturned(${l.id})">รับคืนแล้ว</button>`
              : ""
          }
          <button class="btn-sm danger" onclick="deleteLoan(${l.id})">ลบ</button>
        </td>
      </tr>`
    )
    .join("");
}

function refreshAll() {
  saveData(STORAGE_BOOKS_KEY, books);
  saveData(STORAGE_LOANS_KEY, loans);
  renderStats();
  renderBooks();
  renderLoans();
}

// บันทึกเพิ่ม/แก้ไขหนังสือ
bookForm.addEventListener("submit", (e) => {
  e.preventDefault();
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
    books = books.map((b) => (b.id === Number(id) ? { ...b, ...payload } : b));
    showToast("แก้ไขข้อมูลหนังสือเรียบร้อย");
  } else {
    books.unshift({ id: Date.now(), ...payload });
    showToast("เพิ่มหนังสือใหม่เรียบร้อย");
  }

  resetForm();
  refreshAll();
});

function editBook(id) {
  const book = books.find((b) => b.id === id);
  if (!book) return;

  formTitle.textContent = "แก้ไขหนังสือ";
  bookIdInput.value = book.id;
  bookTitleInput.value = book.title;
  bookAuthorInput.value = book.author;
  bookCategoryInput.value = book.category;
  bookStockInput.value = book.stock;
  bookEmojiInput.value = book.emoji || "📘";
  bookThemeInput.value = book.theme || "peach";
  cancelEditBtn.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteBook(id) {
  if (!confirm("ต้องการลบหนังสือเล่มนี้ใช่หรือไม่?")) return;
  books = books.filter((b) => b.id !== id);
  showToast("ลบหนังสือแล้ว");
  refreshAll();
}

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

// จัดการรายการยืม-คืน
function markReturned(loanId) {
  const loan = loans.find((l) => l.id === loanId);
  if (!loan || loan.status === "คืนแล้ว") return;

  loan.status = "คืนแล้ว";
  const book = books.find((b) => b.id === loan.bookId);
  if (book) book.stock += Number(loan.qty || 1);

  showToast("บันทึกการคืนและคืนสต็อกแล้ว");
  refreshAll();
}

function deleteLoan(loanId) {
  loans = loans.filter((l) => l.id !== loanId);
  showToast("ลบรายการแล้ว");
  refreshAll();
}

// ปุ่มเพิ่มรายการยืมจำลองสำหรับทดสอบหน้าแอดมิน
document.getElementById("addDemoLoanBtn").addEventListener("click", () => {
  const availableBook = books.find((b) => b.stock > 0);
  if (!availableBook) {
    showToast("ไม่มีหนังสือว่างให้ยืม");
    return;
  }
  availableBook.stock -= 1;
  loans.unshift({
    id: Date.now(),
    borrower: "ผู้ยืมทดสอบ",
    bookId: availableBook.id,
    bookTitle: availableBook.title,
    qty: 1,
    date: new Date().toLocaleDateString("th-TH"),
    status: "กำลังยืม"
  });
  showToast("เพิ่มรายการยืมทดสอบแล้ว");
  refreshAll();
});

// เริ่มต้นทำงาน
checkAuth();
refreshAll();