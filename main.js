// ===== دالة مساعدة للتحقق من الأرقام (0 - 100) =====
function validateScore(value, label) {
  // الحقل الفارغ يتحول لـ 0 إذا استخدمنا Number مباشرة، لذلك نفحصه أولاً
  if (value === "" || value === null || value === undefined || String(value).trim() === "") {
    throw new Error(`حقل ${label} فارغ، من فضلك أدخل قيمة.`);
  }
  const num = Number(value);
  if (Number.isNaN(num)) {
    throw new Error(`حقل ${label} يجب أن يكون رقماً.`);
  }
  if (num < 0 || num > 100) {
    throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
  }
  return num;
}

// ===== كلاس الطالب مع الحقول الخاصة والتغليف =====
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب مطلوب ولا يمكن تركه فارغاً.");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = validateScore(value, "درجة المادة 1"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = validateScore(value, "درجة المادة 2"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = validateScore(value, "درجة المادة 3"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = validateScore(value, "نسبة الحضور"); }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ===== الإمساك بعناصر الشاشة =====
const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// منع حقن HTML من الأسماء المكتوبة
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function renderStudents() {
  const items = studentsList
    .map((s, i) => `<li>${i + 1}. ${escapeHtml(s.name)} — المتوسط: ${s.average.toFixed(2)}</li>`)
    .join("");
  studentsBox.innerHTML = `<ul>${items}</ul>`;
}

// ===== زر إضافة طالب =====
addBtn.onclick = function () {
  try {
    clearError();

    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    renderStudents();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    showError(error.message);
  }
};

// ===== زر لجنة الرأفة =====
mercyBtn.onclick = function () {
  // 1) Filter: المتوسط بين 40 و 49
  const struggling = studentsList.filter(s => s.average >= 40 && s.average <= 49);

  // 2) Map: إضافة 5 درجات رأفة
  const afterMercy = struggling.map(s => ({
    name: s.name,
    oldAverage: s.average,
    newAverage: s.average + 5
  }));

  // 3) Reduce: مجموع المتوسطات الجديدة ثم القسمة (مع منع القسمة على صفر)
  const total = afterMercy.reduce((sum, s) => sum + s.newAverage, 0);
  const overall = afterMercy.length > 0 ? total / afterMercy.length : 0;

  // 4) الطباعة باستخدام Template Literals
  if (afterMercy.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49).</div>
    `;
    return;
  }

  const namesHtml = afterMercy
    .map(s => `
      <div class="report-item">
        ${escapeHtml(s.name)}: ${s.oldAverage.toFixed(2)} ← <strong>${s.newAverage.toFixed(2)}</strong>
      </div>`)
    .join("");

  reportBox.innerHTML = `
    <p><strong>عدد الطلاب المتعثرين:</strong> ${afterMercy.length}</p>
    ${namesHtml}
    <p class="mt-3 mb-0"><strong>المتوسط العام بعد الرأفة:</strong> ${overall.toFixed(2)}</p>
  `;
};
