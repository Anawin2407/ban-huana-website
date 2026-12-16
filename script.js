// ระบบเว็บไซต์บ้านหัวนา: เมนู, สมาชิก, แบบบันทึกภาคสนาม และแผนที่
const pageNames = {
  home: "ภาพรวม", community: "ข้อมูลชุมชน", economy: "เศรษฐกิจและอาชีพ",
  population: "ข้อมูลประชากร", social: "ทุนทางสังคมและภูมิปัญญา",
  disaster: "ภัยพิบัติและความพร้อม", map: "แผนที่ชุมชน",
  analysis: "ผลการวิเคราะห์ GIS", gallery: "คลังข้อมูล", about: "เกี่ยวกับโครงการ"
};
const menuItems = document.querySelectorAll(".menu-item");
const pages = document.querySelectorAll(".page");
const authPanel = document.getElementById("auth-panel");
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const fieldTools = document.getElementById("field-tools");
const recordForm = document.getElementById("record-form");
const recordMessage = document.getElementById("record-message");
const logoutButton = document.getElementById("logout-button");
let currentUser = null;
let communityMap = null;
let mapMarkers = null;
let recordsCache = [];

function showPage(id) {
  pages.forEach(p => p.classList.toggle("active", p.id === id));
  menuItems.forEach(b => b.classList.toggle("active", b.dataset.page === id));
  document.getElementById("page-heading").textContent =
    id === "home" ? "ยินดีต้อนรับสู่บ้านหัวนา" : pageNames[id];
  document.getElementById("breadcrumb").textContent = pageNames[id] || "ภาพรวม";
  if (id === "map") setTimeout(() => { initMap(); if (communityMap) communityMap.invalidateSize(); }, 100);
  renderRecords();
}
menuItems.forEach(b => b.addEventListener("click", () => showPage(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => showPage(b.dataset.goto)));

document.getElementById("open-login")?.addEventListener("click", () => {
  authPanel.hidden = false;
  loginMessage.textContent = "";
});
authPanel?.addEventListener("click", e => { if (e.target === authPanel) authPanel.hidden = true; });

function setSignedIn(user) {
  currentUser = user || null;
  fieldTools.hidden = !currentUser;
  logoutButton.hidden = !currentUser;
  document.getElementById("session-status").textContent =
    currentUser ? `เข้าสู่ระบบ: ${currentUser.email}` : "โหมดผู้เข้าชม";
  document.getElementById("open-login").textContent =
    currentUser ? "สมาชิกเข้าสู่ระบบแล้ว" : "🔐 เข้าสู่ระบบสมาชิก";
  if (currentUser) loadRecords();
}
async function loadRecords() {
  if (!window.supabaseClient) return;
  const { data, error } = await supabaseClient
    .from("field_records").select("*").order("survey_date", { ascending: false }).order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    showLoadError(error.message);
    return;
  }
  recordsCache = data || [];
  renderRecords();
  renderMapMarkers();
}
function showLoadError(message) {
  document.querySelectorAll(".records-list").forEach(el => {
    el.innerHTML = `<p class="empty-state">โหลดข้อมูลไม่สำเร็จ: ${escapeHtml(message)}</p>`;
  });
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderRecords() {
  const visible = currentUser ? recordsCache : recordsCache.filter(r => r.is_published);
  document.querySelectorAll("[data-record-list]").forEach(container => {
    const category = container.dataset.recordList;
    const items = visible.filter(r => r.category === category);
    container.replaceChildren();
    if (!items.length) {
      const p = document.createElement("p"); p.className = "empty-state";
      p.textContent = currentUser ? "ยังไม่มีข้อมูลในหมวดนี้ — เพิ่มข้อมูลได้จากแบบบันทึกด้านบน" : "ยังไม่มีข้อมูลที่เผยแพร่ในหมวดนี้";
      container.append(p); return;
    }
    items.forEach(r => {
      const card = document.createElement("article"); card.className = "community-info-card";
      const badge = document.createElement("span"); badge.className = "community-category";
      badge.textContent = (r.survey_date ? `สำรวจ ${r.survey_date}` : "ไม่ระบุวันที่") + (r.is_published ? " · เผยแพร่" : " · ฉบับร่าง");
      const h = document.createElement("h3"); h.textContent = r.title;
      const desc = document.createElement("p"); desc.textContent = r.description || "ไม่มีรายละเอียด";
      card.append(badge, h, desc);
      if (r.location_name) { const loc = document.createElement("p"); loc.className = "record-location"; loc.textContent = `📍 ${r.location_name}`; card.append(loc); }
      if (currentUser && r.latitude != null && r.longitude != null) {
        const coords = document.createElement("small"); coords.textContent = `พิกัด ${r.latitude}, ${r.longitude}`; card.append(coords);
      }
      container.append(card);
    });
  });
  const mapList = document.getElementById("map-record-list");
  if (mapList) {
    mapList.replaceChildren();
    visible.filter(r => r.latitude != null && r.longitude != null).forEach(r => {
      const p = document.createElement("p"); p.className = "map-record-item";
      p.textContent = `📍 ${r.title}${r.location_name ? " — " + r.location_name : ""}`;
      p.addEventListener("click", () => { showPage("map"); if (communityMap) communityMap.setView([r.latitude, r.longitude], 16); });
      mapList.append(p);
    });
  }
}
function initMap() {
  const el = document.getElementById("community-map");
  if (!el || communityMap || !window.L) return;
  communityMap = L.map(el).setView([19.9, 99.2], 11);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: "&copy; OpenStreetMap"
  }).addTo(communityMap);
  mapMarkers = L.layerGroup().addTo(communityMap);
  renderMapMarkers();
}
function renderMapMarkers() {
  if (!communityMap || !mapMarkers) return;
  mapMarkers.clearLayers();
  const visible = currentUser ? recordsCache : recordsCache.filter(r => r.is_published);
  visible.filter(r => r.latitude != null && r.longitude != null).forEach(r => {
    L.marker([r.latitude, r.longitude]).addTo(mapMarkers)
      .bindPopup(`<strong>${escapeHtml(r.title)}</strong><br>${escapeHtml(r.location_name || "")}<br>${escapeHtml(r.description || "")}`);
  });
  const pts = visible.filter(r => r.latitude != null && r.longitude != null);
  if (pts.length) communityMap.fitBounds(pts.map(r => [r.latitude, r.longitude]), { padding: [25, 25], maxZoom: 15 });
}

loginForm?.addEventListener("submit", async e => {
  e.preventDefault();

  if (!window.supabaseClient) {
    loginMessage.textContent = "ยังไม่ได้ตั้งค่าการเชื่อมต่อฐานข้อมูล";
    return;
  }

  const email = document.getElementById("login-email").value.trim();

  if (!email) {
    loginMessage.textContent = "กรุณากรอกอีเมล";
    return;
  }

  const submitButton = loginForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  loginMessage.textContent = "กำลังส่งลิงก์ไปยังอีเมล...";

  try {
    const { error } = await supabaseClient.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin + window.location.pathname
      }
    });

    if (error) {
      loginMessage.textContent = "ส่งลิงก์ไม่สำเร็จ: " + error.message;
      return;
    }

    loginMessage.textContent =
      "ส่งลิงก์เข้าสู่ระบบแล้ว กรุณาตรวจสอบอีเมลของคุณ";

  } catch (error) {
    loginMessage.textContent = "เกิดข้อผิดพลาด: " + error.message;
  } finally {
    submitButton.disabled = false;
  }
});

logoutButton?.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) { alert("ออกจากระบบไม่สำเร็จ: " + error.message); return; }
  setSignedIn(null); await loadRecords(); showPage("home");
});
recordForm?.addEventListener("submit", async e => {
  e.preventDefault();
  if (!currentUser) { recordMessage.textContent = "กรุณาเข้าสู่ระบบก่อนบันทึกข้อมูล"; return; }
  const lat = document.getElementById("record-lat").value;
  const lng = document.getElementById("record-lng").value;
  const payload = {
    category: document.getElementById("record-category").value,
    title: document.getElementById("record-title").value.trim(),
    description: document.getElementById("record-description").value.trim() || null,
    location_name: document.getElementById("record-location").value.trim() || null,
    survey_date: document.getElementById("record-date").value || null,
    latitude: lat === "" ? null : Number(lat),
    longitude: lng === "" ? null : Number(lng),
    is_published: document.getElementById("record-published").checked,
    created_by: currentUser.id
  };
  if ((payload.latitude === null) !== (payload.longitude === null)) { recordMessage.textContent = "กรุณากรอกพิกัดละติจูดและลองจิจูดให้ครบทั้งคู่"; return; }
  if (payload.latitude !== null && (payload.latitude < -90 || payload.latitude > 90 || payload.longitude < -180 || payload.longitude > 180)) { recordMessage.textContent = "ค่าพิกัดไม่ถูกต้อง"; return; }
  const saveButton = recordForm.querySelector('button[type="submit"]');
  saveButton.disabled = true; recordMessage.textContent = "กำลังบันทึก...";
  const { error } = await supabaseClient.from("field_records").insert(payload);
  saveButton.disabled = false;
  if (error) { recordMessage.textContent = "บันทึกไม่สำเร็จ: " + error.message; return; }
  recordMessage.textContent = "บันทึกข้อมูลเรียบร้อยแล้ว";
  const keepCategory = payload.category;
  recordForm.reset(); document.getElementById("record-category").value = keepCategory;
  await loadRecords();
});
if (window.supabaseClient) {
  supabaseClient.auth.getSession().then(({ data }) => { setSignedIn(data.session?.user || null); loadRecords(); });
  supabaseClient.auth.onAuthStateChange((_event, session) => setSignedIn(session?.user || null));
}
console.log("Ban Huana field collection app ready");
