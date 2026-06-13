const GOOGLE_SCRIPT_URL = ""; // ใส่ Web App URL จาก Google Apps Script หลัง deploy
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "123456"; // เปลี่ยนรหัสผ่านก่อนใช้งานจริง

const SHEET_ID = "1zxzBANeGSYnvmKdbrKaAu0yRMYZGyRx1Ii-H3Pks3Pg";
const VILLAGES = [
  { id: 1, name: "หมู่ 1 บ้านหัวสนาม", zone: "นอกเขตเทศบาล" },
  { id: 2, name: "หมู่ 2 บ้านคำเจริญ", zone: "เขตเทศบาล" },
  { id: 3, name: "หมู่ 3 บ้านชัยศรี", zone: "เขตเทศบาล" },
  { id: 4, name: "หมู่ 4 บ้านนาดี", zone: "นอกเขตเทศบาล" },
  { id: 5, name: "หมู่ 5 บ้านห้วยยาง", zone: "นอกเขตเทศบาล" },
  { id: 6, name: "หมู่ 6 บ้านห้วยม่วง", zone: "นอกเขตเทศบาล" },
  { id: 7, name: "หมู่ 7 บ้านคำใหญ่", zone: "เขตเทศบาล" },
  { id: 8, name: "หมู่ 8 บ้านคำถาวร", zone: "เขตเทศบาล" },
  { id: 9, name: "หมู่ 9 บ้านโพธิ์ทอง", zone: "เขตเทศบาล" },
  { id: 10, name: "หมู่ 10 บ้านโคกป่ากุง", zone: "เขตเทศบาล" },
  { id: 11, name: "หมู่ 11 บ้านคำใหญ่", zone: "เขตเทศบาล" },
  { id: 12, name: "หมู่ 12 บ้านคำเจริญ", zone: "เขตเทศบาล" }
];
const state = {
  service: "สถานีสุขภาพชุมชน",
  ratings: {
    staffCare: 5,
    waitingTime: 4,
    explanation: 4,
    guidance: 4,
    equipmentReady: 4
  }
};

const ratingQuestions = [
  ["staffCare", "เจ้าหน้าที่ให้บริการด้วยความสุภาพ"],
  ["waitingTime", "ระยะเวลารอรับบริการเหมาะสม"],
  ["explanation", "คำอธิบายสุขภาพเข้าใจง่าย"],
  ["guidance", "อสม.ให้คำแนะนำที่เป็นประโยชน์"],
  ["equipmentReady", "กระเป๋าสุขภาพมีอุปกรณ์พร้อมใช้งาน"]
];

const screens = [...document.querySelectorAll(".screen")];
const profileForm = document.querySelector("#profileForm");
const ratingList = document.querySelector("#ratingList");
const npsList = document.querySelector("#npsList");
const submitState = document.querySelector("#submitState");
const adminLoginPanel = document.querySelector("#adminLoginPanel");
const adminDashboard = document.querySelector("#adminDashboard");
const adminLoginForm = document.querySelector("#adminLoginForm");
const adminLoginMessage = document.querySelector("#adminLoginMessage");
const adminViewTitle = document.querySelector("#adminViewTitle");
const adminViewTitles = {
  overview: "แดชบอร์ดผู้บริหาร",
  results: "ผลประเมิน",
  analytics: "การวิเคราะห์",
  feedback: "ข้อเสนอแนะ",
  settings: "ตั้งค่า"
};

function showScreen(name) {
  screens.forEach((screen) => screen.classList.toggle("active", screen.dataset.screen === name));
}

function showAdminLogin() {
  document.body.classList.remove("admin-mode");
  adminDashboard.hidden = true;
  adminLoginPanel.hidden = false;
}

function hideAdminLogin() {
  adminLoginPanel.hidden = true;
  adminLoginForm.reset();
  adminLoginMessage.textContent = "";
}

function showDashboard() {
  hideAdminLogin();
  document.body.classList.add("admin-mode");
  adminDashboard.hidden = false;
  sessionStorage.setItem("kumyai-admin", "1");
  updateDashboard();
  showAdminView("overview");
}

function logoutAdmin() {
  sessionStorage.removeItem("kumyai-admin");
  document.body.classList.remove("admin-mode");
  adminDashboard.hidden = true;
  showScreen("home");
}

function showAdminView(viewName) {
  document.querySelectorAll("[data-admin-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.adminView === viewName);
  });
  document.querySelectorAll(".admin-view").forEach((view) => {
    view.classList.toggle("active", view.dataset.view === viewName);
  });
  adminViewTitle.innerHTML = `${adminViewTitles[viewName] || "แดชบอร์ดผู้บริหาร"} <span>(ข้อมูลแบบ Real-time)</span>`;
  updateDashboard();
}

function getChecked(name) {
  return document.querySelector(`input[name="${name}"]:checked`)?.value || "";
}

function profileIsValid() {
  return profileForm.reportValidity();
}

function outcomesAreValid() {
  const required = ["healthFeeling", "selfCare", "nps"];
  const missing = required.find((name) => !getChecked(name));
  if (missing) {
    document.querySelector(`input[name="${missing}"]`)?.focus();
    alert("กรุณาตอบคำถามให้ครบก่อนดำเนินการต่อ");
    return false;
  }
  return true;
}

function createRatingRows() {
  ratingList.innerHTML = ratingQuestions.map(([key, label]) => `
    <div class="panel rating-row">
      <strong>${label}</strong>
      <div class="stars" data-rating="${key}">
        ${[1, 2, 3, 4, 5].map((score) => `<button type="button" aria-label="${score} คะแนน" data-score="${score}">★</button>`).join("")}
      </div>
    </div>
  `).join("");

  ratingList.querySelectorAll(".stars").forEach((group) => {
    const key = group.dataset.rating;
    group.addEventListener("click", (event) => {
      const score = event.target.dataset.score;
      if (!score) return;
      state.ratings[key] = Number(score);
      paintStars(group, state.ratings[key]);
    });
    paintStars(group, state.ratings[key]);
  });
}

function paintStars(group, score) {
  group.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("on", Number(button.dataset.score) <= score);
  });
}

function createNps() {
  npsList.innerHTML = Array.from({ length: 11 }, (_, score) => `
    <label>
      <input type="radio" name="nps" value="${score}" ${score === 9 ? "checked" : ""} />
      <span>${score}</span>
    </label>
  `).join("");
}

function collectPayload() {
  const formData = new FormData(profileForm);
  const average = Object.values(state.ratings).reduce((sum, score) => sum + score, 0) / ratingQuestions.length;
  return {
    sheetId: SHEET_ID,
    timestamp: new Date().toISOString(),
    service: state.service,
    gender: formData.get("gender"),
    age: formData.get("age"),
    village: formData.get("village"),
    visitorType: formData.get("visitorType"),
    ratings: state.ratings,
    averageScore: Number(average.toFixed(2)),
    healthFeeling: getChecked("healthFeeling"),
    selfCare: getChecked("selfCare"),
    nps: Number(getChecked("nps")),
    impressive: document.querySelector('textarea[name="impressive"]').value.trim(),
    improvement: document.querySelector('textarea[name="improvement"]').value.trim(),
    source: "mobile-web"
  };
}

async function submitSurvey() {
  if (!profileIsValid() || !outcomesAreValid()) return;
  const payload = collectPayload();
  submitState.textContent = "กำลังบันทึกข้อมูล...";

  try {
    if (GOOGLE_SCRIPT_URL) {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
    }
    saveLocal(payload);
    updateDashboard();
    submitState.textContent = "บันทึกข้อมูลเรียบร้อย";
    showScreen("thanks");
  } catch (error) {
    submitState.textContent = "บันทึกไม่สำเร็จ กรุณาลองใหม่";
    console.error(error);
  }
}

function saveLocal(payload) {
  const items = JSON.parse(localStorage.getItem("kumyai-surveys") || "[]");
  items.push(payload);
  localStorage.setItem("kumyai-surveys", JSON.stringify(items));
}

function getSurveyData() {
  const localItems = JSON.parse(localStorage.getItem("kumyai-surveys") || "[]");
  if (localItems.length) return localItems;
  return [
    { service: "สถานีสุขภาพชุมชน", averageScore: 4.93, nps: 10, village: "หมู่ 7 บ้านคำใหญ่", improvement: "เพิ่มอุปกรณ์ในกระเป๋าสุขภาพ" },
    { service: "กระเป๋าสุขภาพ อสม.", averageScore: 4.85, nps: 9, village: "หมู่ 2 บ้านคำเจริญ", improvement: "ลดระยะเวลารอรับบริการ" },
    { service: "สถานีสุขภาพชุมชน", averageScore: 4.81, nps: 9, village: "หมู่ 1 บ้านหัวสนาม", improvement: "เพิ่มการออกเยี่ยมบ้าน" },
    { service: "กระเป๋าสุขภาพ อสม.", averageScore: 4.78, nps: 8, village: "หมู่ 4 บ้านนาดี", improvement: "ปรับปรุงสถานที่และความสะอาด" },
    { service: "สถานีสุขภาพชุมชน", averageScore: 4.76, nps: 9, village: "หมู่ 11 บ้านคำใหญ่", improvement: "เพิ่มจุดนั่งรอสำหรับผู้สูงอายุ" }
  ];
}

function updateDashboard() {
  const data = getSurveyData();
  const total = data.length;
  const avg = data.reduce((sum, item) => sum + Number(item.averageScore || 0), 0) / total;
  const promoters = data.filter((item) => Number(item.nps) >= 9).length;
  const villageScores = data.reduce((acc, item) => {
    acc[item.village] = acc[item.village] || [];
    acc[item.village].push(Number(item.averageScore || 0));
    return acc;
  }, {});
  const villages = Object.entries(villageScores)
    .map(([village, scores]) => ({ village, score: scores.reduce((a, b) => a + b, 0) / scores.length }))
    .sort((a, b) => b.score - a.score);

  document.querySelector("#avgScore").textContent = `${avg.toFixed(2)} / 5`;
  document.querySelector("#npsScore").textContent = `${((promoters / total) * 100).toFixed(1)}%`;
  document.querySelector("#totalResponses").textContent = `${total.toLocaleString("th-TH")} คน`;
  document.querySelector("#topVillage").textContent = villages[0]?.village || "-";
  document.querySelector("#donutTotal").innerHTML = `${total.toLocaleString("th-TH")}<br />ทั้งหมด`;
  document.querySelector("#barChart").innerHTML = villages.slice(0, 5).map((item) => `
    <div class="bar"><span>${item.village}</span><span style="width:${Math.max(8, item.score * 20)}%"></span><span>${item.score.toFixed(2)}</span></div>
  `).join("");

  const improvements = data.map((item) => item.improvement).filter(Boolean);
  document.querySelector("#improvementList").innerHTML = (improvements.length ? improvements : [
    "เพิ่มอุปกรณ์ในกระเป๋าสุขภาพ",
    "ลดระยะเวลารอรับบริการ",
    "เพิ่มการออกเยี่ยมบ้าน",
    "ปรับปรุงสถานที่และความสะอาด"
  ]).slice(0, 5).map((text) => `<li>${text}</li>`).join("");

  document.querySelector("#analyticsVillageChart").innerHTML = villages.map((item) => `
    <div class="bar"><span>${item.village}</span><span style="width:${Math.max(8, item.score * 20)}%"></span><span>${item.score.toFixed(2)}</span></div>
  `).join("");
  renderResultsTable(data);
  renderServiceBreakdown(data);
  renderNpsBreakdown(data);
  renderFeedbackLists(data);
}

function renderResultsTable(data) {
  document.querySelector("#resultsTable").innerHTML = data.slice().reverse().map((item) => `
    <tr>
      <td>${formatDate(item.timestamp)}</td>
      <td>${item.service || "-"}</td>
      <td>${item.village || "-"}</td>
      <td>${item.visitorType || "-"}</td>
      <td>${Number(item.averageScore || 0).toFixed(2)}</td>
      <td>${item.nps ?? "-"}</td>
    </tr>
  `).join("");
}

function renderServiceBreakdown(data) {
  const counts = data.reduce((acc, item) => {
    const key = item.service || "ไม่ระบุ";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  document.querySelector("#serviceBreakdown").innerHTML = Object.entries(counts).map(([label, count]) => `
    <div class="breakdown-row"><span>${label}</span><span style="width:${Math.max(8, (count / data.length) * 100)}%"></span><strong>${count}</strong></div>
  `).join("");
}

function renderNpsBreakdown(data) {
  const groups = {
    "ผู้แนะนำบริการ (9-10)": data.filter((item) => Number(item.nps) >= 9).length,
    "พอใจปานกลาง (7-8)": data.filter((item) => Number(item.nps) >= 7 && Number(item.nps) <= 8).length,
    "ควรติดตาม (0-6)": data.filter((item) => Number(item.nps) <= 6).length
  };
  document.querySelector("#npsBreakdown").innerHTML = Object.entries(groups).map(([label, count]) => `
    <div class="breakdown-row"><span>${label}</span><span style="width:${Math.max(8, (count / data.length) * 100)}%"></span><strong>${count}</strong></div>
  `).join("");
}

function renderFeedbackLists(data) {
  const impressive = data.map((item) => item.impressive).filter(Boolean);
  const improvements = data.map((item) => item.improvement).filter(Boolean);
  document.querySelector("#impressiveList").innerHTML = (impressive.length ? impressive : [
    "เจ้าหน้าที่สุภาพและให้คำแนะนำดี",
    "บริการรวดเร็ว",
    "อสม.ดูแลใกล้ชิด"
  ]).slice(0, 12).map((text) => `<li>${text}</li>`).join("");
  document.querySelector("#improvementList").innerHTML = (improvements.length ? improvements : [
    "เพิ่มอุปกรณ์ในกระเป๋าสุขภาพ",
    "ลดระยะเวลารอรับบริการ",
    "เพิ่มการออกเยี่ยมบ้าน",
    "ปรับปรุงสถานที่และความสะอาด"
  ]).slice(0, 12).map((text) => `<li>${text}</li>`).join("");
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" });
}

function exportCsv() {
  const data = getSurveyData();
  const headers = ["timestamp", "service", "gender", "age", "village", "visitorType", "averageScore", "healthFeeling", "selfCare", "nps", "impressive", "improvement"];
  const rows = data.map((item) => headers.map((key) => `"${String(item[key] ?? "").replaceAll('"', '""')}"`).join(","));
  const csv = "\ufeff" + [headers.join(","), ...rows].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "kumyai-satisfaction.csv";
  link.click();
  URL.revokeObjectURL(url);
}

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => {
    const next = button.dataset.next;
    if (next === "satisfaction" && !profileIsValid()) return;
    if (next === "feedback" && !outcomesAreValid()) return;
    showScreen(next);
  });
});

document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => showScreen(button.dataset.back));
});

document.querySelectorAll(".service-card").forEach((button) => {
  button.addEventListener("click", () => {
    state.service = button.dataset.service;
    document.querySelectorAll(".service-card").forEach((card) => card.classList.toggle("active", card === button));
  });
});

document.querySelectorAll("textarea").forEach((textarea) => {
  textarea.addEventListener("input", () => {
    const target = textarea.name === "impressive" ? "#countImpressive" : "#countImprovement";
    document.querySelector(target).textContent = textarea.value.length;
  });
});

document.querySelector("#submitSurvey").addEventListener("click", submitSurvey);
document.querySelector("#refreshDashboard").addEventListener("click", updateDashboard);
document.querySelector("#exportCsv").addEventListener("click", exportCsv);
document.querySelector("#openAdminLogin").addEventListener("click", showAdminLogin);
document.querySelector("#closeAdminLogin").addEventListener("click", hideAdminLogin);
document.querySelector("#logoutAdmin").addEventListener("click", logoutAdmin);
document.querySelectorAll("[data-admin-view]").forEach((button) => {
  button.addEventListener("click", () => showAdminView(button.dataset.adminView));
});
adminLoginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(adminLoginForm);
  if (formData.get("username") === ADMIN_USERNAME && formData.get("password") === ADMIN_PASSWORD) {
    showDashboard();
    return;
  }
  adminLoginMessage.textContent = "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
});

createRatingRows();
createNps();
updateDashboard();
if (sessionStorage.getItem("kumyai-admin") === "1") showDashboard();
