// ระบบเว็บไซต์บ้านหัวนา: ระบบจัดการข้อมูล ออกแบบเนื้อหา รูปภาพ และแผนที่
// หมายเหตุ: การตรวจรหัสผ่านแบบนี้เป็นเพียงการควบคุมหน้าเว็บฝั่งผู้ใช้
// ไม่ใช่ระบบยืนยันตัวตนที่ปลอดภัยสำหรับข้อมูลสำคัญ

const SHARED_EDIT_PASSWORD = "banhuana";
const STORAGE_BUCKET = "community-media";

const pageNames = {
  home: "ภาพรวม",
  community: "ประชากรและกลุ่มประชากรเฉพาะ",
  economy: "เศรษฐกิจและอาชีพ",
  population: "สังคมและวิถีชีวิต",
  social: "วัฒนธรรมและชาติพันธุ์",
  disaster: "ทรัพยากรธรรมชาติและสิ่งแวดล้อม",
  map: "แผนที่ชุมชน",
  analysis: "ผลการวิเคราะห์ GIS",
  gallery: "คลังข้อมูล",
  about: "เกี่ยวกับโครงการ"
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
const imageInput = document.getElementById("record-images");
const imagePreview = document.getElementById("record-image-preview");
const designStage = document.getElementById("design-stage");

let editMode = false;
let editingRecordId = null;
let communityMap = null;
let mapMarkers = null;
let recordsCache = [];
let selectedDesignItem = null;
let selectedImages = [];
let existingImages = [];


/* -------------------------------------------------------
   นำเข้าข้อมูลพื้นฐานจาก E-book แบบไม่สร้างรายการซ้ำ
------------------------------------------------------- */
const importCommunityButton = document.getElementById("import-community-data");
const bulkImportMessage = document.getElementById("bulk-import-message");

const COMMUNITY_BASE_RECORDS = [
  {
    category: "about",
    title: "ความเป็นมาและประวัติชุมชนบ้านหัวนา",
    description: "ชุมชนบ้านหัวนา หมู่ที่ 6 ตำบลม่อนปิ่น อำเภอฝาง จังหวัดเชียงใหม่ มีพัฒนาการของการตั้งถิ่นฐานจากการเคลื่อนย้ายเข้ามาอยู่อาศัยของประชาชนในพื้นที่อำเภอฝาง โดยมีกลุ่มชาติพันธุ์ดาราอั้งและไทใหญ่เข้ามาตั้งถิ่นฐานในช่วงสงครามโลกครั้งที่ 2 ชุมชนมีพื้นที่รวมประมาณ 1,400 ไร่ แบ่งเป็นพื้นที่ป่าชุมชนประมาณ 1,000 ไร่ และพื้นที่ชุมชนและบ้านประมาณ 400 ไร่ โดยมีผู้นำชุมชนมีบทบาทในการดูแลรักษาป่าของชุมชน ปัจจุบันชุมชนดำรงวิถีชีวิตด้านเกษตรกรรม ควบคู่กับการดูแลทรัพยากรธรรมชาติและการสืบทอดประเพณีวัฒนธรรมท้องถิ่น",
    location_name: "บ้านหัวนา หมู่ที่ 6 ตำบลม่อนปิ่น อำเภอฝาง จังหวัดเชียงใหม่",
    latitude: 19.9218, longitude: 99.1371, is_published: true
  },
  {
    category: "community",
    title: "ข้อมูลประชากรและครัวเรือน",
    description: "บ้านหัวนามีประชากรตามทะเบียนราษฎรทั้งหมด 1,162 คน แบ่งเป็นเพศชาย 586 คน และเพศหญิง 576 คน จำแนกตามสัญชาติเป็นประชากรสัญชาติไทย 593 คน และประชากรที่ไม่ใช่สัญชาติไทย 569 คน มีจำนวน 424 ครัวเรือน ข้อมูลอ้างอิงจากระบบสถิติทางการทะเบียน กรมการปกครอง พ.ศ. 2569",
    location_name: "บ้านหัวนา หมู่ที่ 6 ตำบลม่อนปิ่น อำเภอฝาง จังหวัดเชียงใหม่",
    latitude: 19.9218, longitude: 99.1371, is_published: true
  },
  {
    category: "economy",
    title: "อาชีพและการประกอบอาชีพของชุมชน",
    description: "ประชาชนบ้านหัวนาส่วนใหญ่ประกอบอาชีพเกษตรกรรมเป็นอาชีพหลัก มีการเพาะปลูกพืชเศรษฐกิจและผลไม้ตามฤดูกาล นอกจากนี้ยังมีประชาชนบางส่วนประกอบอาชีพรับจ้างทั่วไป ทำงานในเขตเมือง และประกอบอาชีพช่างฝีมือ อีกทั้งบางครัวเรือนมีการเลี้ยงผึ้งเพื่อเก็บน้ำผึ้งไว้บริโภคและจำหน่ายเป็นรายได้เสริม",
    is_published: true
  },
  {
    category: "economy",
    title: "พืชเศรษฐกิจและการเกษตร",
    description: "พืชเศรษฐกิจที่ปลูกในชุมชน ได้แก่ ลิ้นจี่ เงาะ หอมหัวใหญ่ ส้ม กาแฟ ทุเรียน มะนาว ข้าวโพด และอะโวคาโด โดยลิ้นจี่เป็นพืชเศรษฐกิจสำคัญ สวนส้มส่วนใหญ่ตั้งอยู่บริเวณเชิงเขาและห่างจากหมู่บ้าน เนื่องจากมีการใช้สารเคมีในการดูแลรักษา และมีข้อตกลงของหมู่บ้านให้สวนส้มแห่งใหม่อยู่ห่างจากชุมชนอย่างน้อย 500 เมตร มีการปลูกกาแฟร่วมกับสวนลิ้นจี่ และชาวบ้านบางส่วนสนใจปลูกกาแฟอาราบิก้าและอะโวคาโดเพิ่มเติม",
    is_published: true
  },
  {
    category: "economy",
    title: "วิสาหกิจชุมชนอุ้มฮุ่มและการเพิ่มมูลค่าผลผลิต",
    description: "วิสาหกิจชุมชนอุ้มฮุ่มมีบทบาทในการส่งเสริมเกษตรอินทรีย์ การทำนาแบบดั้งเดิม การเลี้ยงผึ้ง และการแปรรูปผลผลิตท้องถิ่นเพื่อเพิ่มมูลค่า ตัวอย่างผลิตภัณฑ์ ได้แก่ น้ำส้มสายชูลิ้นจี่ สุรากลั่น ลำไยอบแห้ง ข้าวกล้องอินทรีย์ พริกไทยดำอินทรีย์ และขนมปังอินทรีย์ ผลผลิตบางส่วนจำหน่ายผ่านช่องทางออนไลน์และแอปพลิเคชันไลน์",
    is_published: true
  },
  {
    category: "population",
    title: "วิถีชีวิตและความร่วมมือในชุมชน",
    description: "วิถีชีวิตของประชาชนสัมพันธ์กับการประกอบอาชีพเกษตรกรรมและการช่วยเหลือกันภายในชุมชน ชาวบ้านมีการรวมกลุ่มจัดซื้อปุ๋ยและสารกำจัดศัตรูพืชเพื่อลดต้นทุนการผลิต มีการเลี้ยงผึ้งเพื่อบริโภคและจำหน่ายเป็นรายได้เสริม รวมถึงมีกองทุนและกลุ่มออมทรัพย์ที่ช่วยสนับสนุนการดำเนินชีวิตและกิจกรรมทางเศรษฐกิจของชุมชน",
    is_published: true
  },
  {
    category: "social",
    title: "ชาติพันธุ์ ศาสนา และประเพณีท้องถิ่น",
    description: "ชุมชนบ้านหัวนามีความหลากหลายทางชาติพันธุ์ โดยมีชาวดาราอั้งและไทใหญ่เป็นส่วนหนึ่งของประวัติการตั้งถิ่นฐาน ประชาชนให้ความสำคัญกับกิจกรรมทางศาสนาและประเพณีท้องถิ่น เช่น ประเพณีเข้าพรรษา ออกพรรษา ตานก๋วยสลาก ทอดกฐิน และการรดน้ำดำหัวผู้สูงอายุในช่วงเทศกาลสงกรานต์ ซึ่งช่วยส่งเสริมความสัมพันธ์และความสามัคคีของคนในชุมชน",
    is_published: true
  },
  {
    category: "disaster",
    title: "ลักษณะภูมิประเทศและทรัพยากรธรรมชาติ",
    description: "พื้นที่บ้านหัวนาโดยทั่วไปเป็นที่ราบสลับเนินเขา มีพื้นที่เกษตรกรรมและพื้นที่อยู่อาศัย โดยรอบมีภูเขาและป่าไม้ แหล่งน้ำสำคัญประกอบด้วยแม่น้ำมาว ลำน้ำแม่เผอะ อ่างเก็บน้ำโป่งฟราน และฝายโป่งฟราน ส่วนพื้นที่สูงบริเวณห้วยหมากเหลี่ยมมีความสูงประมาณ 450 เมตรจากระดับน้ำทะเล ลักษณะดินส่วนใหญ่เป็นดินดำ เหมาะแก่การเพาะปลูกหอมหัวใหญ่และส้ม แต่พื้นที่ลาดชันอาจเกิดการชะล้างหน้าดินในช่วงฤดูฝน",
    is_published: true
  },
  {
    category: "disaster",
    title: "แหล่งน้ำและการใช้ประโยชน์",
    description: "แหล่งน้ำมีความสำคัญต่อการดำรงชีวิตและการเกษตรของชุมชน โดยแม่น้ำมาวเป็นลำน้ำสายหลักที่ไหลผ่านพื้นที่ตำบลม่อนปิ่นและเชื่อมต่อกับแม่น้ำฝาง ส่วนลำน้ำแม่เผอะเป็นลำน้ำสาขาที่ไหลผ่านบริเวณชุมชนและมีบทบาทในการระบายน้ำจากพื้นที่โดยรอบ นอกจากนี้ยังมีอ่างเก็บน้ำโป่งฟรานและฝายโป่งฟรานเป็นแหล่งน้ำสำคัญในพื้นที่",
    is_published: true
  },
  {
    category: "disaster",
    title: "ข้อจำกัดในการดำรงชีพและอุปสรรคของชุมชน",
    description: "ข้อจำกัดที่พบจากการศึกษา ได้แก่ ปริมาณน้ำจากลำน้ำแม่เผอะไม่สม่ำเสมอในช่วงฤดูแล้งและอาจไม่เพียงพอต่อการเกษตร ถนนบางส่วนได้รับความเสียหายจากฝนและดินสไลด์ ทำให้การเดินทางไม่สะดวกในช่วงฤดูฝน นอกจากนี้ยังมีข้อจำกัดด้านโครงสร้างพื้นฐานในบางพื้นที่ ต้นทุนปุ๋ยและสารเคมีสูง ราคาผลผลิตผันผวน และช่องทางการตลาดรวมถึงการแปรรูปผลผลิตยังมีข้อจำกัด",
    is_published: true
  },
  {
    category: "about",
    title: "วัตถุประสงค์ของการจัดทำฐานข้อมูลชุมชน",
    description: "โครงการมีวัตถุประสงค์ 1) เพื่อศึกษารวบรวมข้อมูลพื้นฐานของชุมชน ทั้งด้านกายภาพ สังคม เศรษฐกิจ อาชีพ และวิถีชีวิตของประชาชน 2) เพื่อนำเสนอข้อมูลเชิงพื้นที่ของชุมชนในรูปแบบแผนที่ และ 3) เพื่อเผยแพร่ข้อมูลและองค์ความรู้เกี่ยวกับชุมชนสำหรับการเรียนรู้และนำไปใช้ประโยชน์ในการวางแผนพัฒนาชุมชนและเตรียมความพร้อมรับมือกับสถานการณ์ต่าง ๆ",
    is_published: true
  }
];

importCommunityButton?.addEventListener("click", async () => {
  if (!editMode || !window.supabaseClient) {
    bulkImportMessage.textContent = "กรุณาเข้าสู่โหมดจัดการข้อมูลก่อน";
    return;
  }

  const confirmed = window.confirm(
    "ระบบจะเพิ่มข้อมูลพื้นฐานจาก E-book ที่ยังไม่มีในฐานข้อมูล โดยไม่แก้ไขหรือลบรายการเดิม ต้องการดำเนินการหรือไม่?"
  );
  if (!confirmed) return;

  importCommunityButton.disabled = true;
  bulkImportMessage.textContent = "กำลังตรวจสอบข้อมูลเดิมและนำเข้ารายการใหม่...";

  try {
    const { data: existing, error: readError } = await window.supabaseClient
      .from("field_records")
      .select("category,title");
    if (readError) throw readError;

    const existingKeys = new Set((existing || []).map(row =>
      `${row.category}::${String(row.title || "").trim().toLocaleLowerCase()}`
    ));

    const newRecords = COMMUNITY_BASE_RECORDS.filter(record =>
      !existingKeys.has(`${record.category}::${record.title.trim().toLocaleLowerCase()}`)
    );

    if (!newRecords.length) {
      bulkImportMessage.textContent = "ข้อมูลพื้นฐานชุดนี้มีอยู่ในฐานข้อมูลแล้ว ไม่มีการเพิ่มซ้ำ";
      return;
    }

    const { error: insertError } = await window.supabaseClient
      .from("field_records")
      .insert(newRecords);
    if (insertError) throw insertError;

    bulkImportMessage.textContent = `นำเข้าข้อมูลสำเร็จ ${newRecords.length} รายการ (ข้ามรายการเดิม ${COMMUNITY_BASE_RECORDS.length - newRecords.length} รายการ)`;
    await loadRecords();
  } catch (error) {
    console.error(error);
    bulkImportMessage.textContent = "นำเข้าไม่สำเร็จ: " + error.message;
  } finally {
    importCommunityButton.disabled = false;
  }
});

/* -------------------------------------------------------
   การเปลี่ยนหน้า
------------------------------------------------------- */

function showPage(id) {
  pages.forEach(page => {
    page.classList.toggle("active", page.id === id);
  });

  menuItems.forEach(button => {
    button.classList.toggle("active", button.dataset.page === id);
  });

  const heading = document.getElementById("page-heading");
  const breadcrumb = document.getElementById("breadcrumb");

  if (heading) {
    heading.textContent = id === "home"
      ? "ยินดีต้อนรับสู่บ้านหัวนา"
      : (pageNames[id] || "ภาพรวม");
  }

  if (breadcrumb) {
    breadcrumb.textContent = pageNames[id] || "ภาพรวม";
  }

  if (id === "map") {
    setTimeout(() => {
      initMap();

      if (communityMap) {
        communityMap.invalidateSize();
      }
    }, 100);
  }

  renderRecords();
}

menuItems.forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-goto]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.goto);
  });
});

/* -------------------------------------------------------
   หน้าต่างเข้าสู่ระบบ
------------------------------------------------------- */

document.getElementById("open-login")?.addEventListener("click", () => {
  authPanel.hidden = false;
  loginMessage.textContent = "";

  document.getElementById("login-password")?.focus();
});

authPanel?.addEventListener("click", event => {
  if (event.target === authPanel) {
    authPanel.hidden = true;
  }
});

function setEditMode(enabled) {
  editMode = Boolean(enabled);

  if (fieldTools) {
    fieldTools.hidden = !editMode;
  }

  if (logoutButton) {
    logoutButton.hidden = !editMode;
  }

  const loginButton = document.getElementById("open-login");

  if (loginButton) {
    loginButton.textContent = editMode
      ? "เปิดโหมดจัดการข้อมูลแล้ว"
      : "🔐 เข้าสู่ระบบจัดการข้อมูล";
  }

  const status = document.getElementById("session-status");

  if (status) {
    status.textContent = editMode
      ? "โหมดจัดการข้อมูล"
      : "โหมดผู้เข้าชม";
  }

  renderRecords();
  renderMapMarkers();
}

/* -------------------------------------------------------
   ฟังก์ชันความปลอดภัยและจัดการ HTML
------------------------------------------------------- */

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function sanitizeHtml(value = "") {
  if (window.DOMPurify) {
    return DOMPurify.sanitize(value, {
      USE_PROFILES: { html: true }
    });
  }

  return escapeHtml(value);
}

/* -------------------------------------------------------
   ระบบออกแบบเนื้อหาแบบอิสระ
------------------------------------------------------- */

let designItemCount = 0;

function makeDesignItem(type, options = {}) {
  const item = document.createElement("div");

  item.className = `design-item ${type}-item`;
  item.dataset.kind = type;

  // ขยับตำแหน่งอัตโนมัติ ไม่ให้กล่องใหม่ซ้อนกล่องเดิม
  const offset = (designItemCount++ % 8) * 3;

  item.style.left = options.left || `${8 + offset}%`;
  item.style.top = options.top || `${10 + offset}%`;
  item.style.width = options.width || (type === "text" ? "42%" : "30%");
  item.style.height = options.height || (type === "text" ? "18%" : "28%");

  if (type === "text") {
    const text = document.createElement("div");

    text.className = "design-text";
    text.contentEditable = "true";
    text.spellcheck = false;
    text.textContent = options.text || "ดับเบิลคลิกเพื่อแก้ไขข้อความ";

    text.style.fontSize = options.fontSize || "30px";
    text.style.color = options.color || "#26352c";
    text.style.fontWeight = options.fontWeight || "500";

    item.append(text);
  }

  if (type === "shape") {
    item.style.background = options.background || "#dcebdc";
    item.style.borderRadius = options.radius || "10px";
  }

  if (type === "image") {
    const img = document.createElement("img");

    img.src = options.src || "";
    img.alt = options.alt || "ภาพประกอบ";
    img.className = "design-image";

    item.append(img);
  }

  const hint = document.createElement("span");
  hint.className = "move-hint";
  hint.textContent = "ลากเพื่อย้าย";

  const handle = document.createElement("span");
  handle.className = "resize-handle";

  item.append(hint, handle);

  item.addEventListener("pointerdown", event => {
    if (event.target === handle) return;

    selectDesignItem(item);

    // คลิกพื้นที่ข้อความเพื่อพิมพ์ได้ตามปกติ
    if (event.target.isContentEditable) return;

    // คลิกขอบหรือป้ายลากเพื่อย้ายกล่อง
    dragDesignItem(event, item);
  });

  handle.addEventListener("pointerdown", event => {
    event.preventDefault();
    event.stopPropagation();

    selectDesignItem(item);
    resizeDesignItem(event, item);
  });

  designStage.append(item);
  selectDesignItem(item);

  return item;
}

function selectDesignItem(item) {
  document.querySelectorAll(".design-item.selected").forEach(element => {
    element.classList.remove("selected");
  });

  selectedDesignItem = item;
  item.classList.add("selected");

  const text = item.querySelector(".design-text");

  if (text) {
    document.getElementById("design-font-size").value =
      parseInt(getComputedStyle(text).fontSize) || 30;

    document.getElementById("design-color").value =
      toHex(getComputedStyle(text).color) || "#26352c";
  }
}

function toHex(rgb) {
  const matches = rgb.match(/\d+/g);

  if (!matches || matches.length < 3) {
    return null;
  }

  return "#" + matches.slice(0, 3)
    .map(value => Number(value).toString(16).padStart(2, "0"))
    .join("");
}

/* -------------------------------------------------------
   ลากองค์ประกอบเพื่อย้ายตำแหน่ง
------------------------------------------------------- */

function dragDesignItem(event, item) {
  const rect = designStage.getBoundingClientRect();

  const startX = event.clientX;
  const startY = event.clientY;

  const left = parseFloat(item.style.left) / 100 * rect.width;
  const top = parseFloat(item.style.top) / 100 * rect.height;

  const move = moveEvent => {
    const newLeft = (left + moveEvent.clientX - startX) / rect.width * 100;
    const newTop = (top + moveEvent.clientY - startY) / rect.height * 100;

    item.style.left = Math.max(0, Math.min(95, newLeft)) + "%";
    item.style.top = Math.max(0, Math.min(95, newTop)) + "%";
  };

  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };

  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

/* -------------------------------------------------------
   ปรับขนาดองค์ประกอบ
------------------------------------------------------- */

function resizeDesignItem(event, item) {
  const rect = designStage.getBoundingClientRect();

  const startX = event.clientX;
  const startY = event.clientY;

  const width = parseFloat(item.style.width) / 100 * rect.width;
  const height = parseFloat(item.style.height) / 100 * rect.height;

  const move = moveEvent => {
    const newWidth = (width + moveEvent.clientX - startX) / rect.width * 100;
    const newHeight = (height + moveEvent.clientY - startY) / rect.height * 100;

    item.style.width = Math.max(5, Math.min(100, newWidth)) + "%";
    item.style.height = Math.max(5, Math.min(100, newHeight)) + "%";
  };

  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };

  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

/* -------------------------------------------------------
   เพิ่มองค์ประกอบ
------------------------------------------------------- */

function addText() {
  makeDesignItem("text");
}

function addShape() {
  makeDesignItem("shape");
}

function clearDesign() {
  designStage.replaceChildren();
  selectedDesignItem = null;
  designStage.style.background = "#ffffff";
}

document.getElementById("add-text")?.addEventListener("click", function (event) {
  event.preventDefault();
  event.stopPropagation();
  makeDesignItem("text");
});

document.getElementById("add-shape")?.addEventListener("click", function (event) {
  event.preventDefault();
  event.stopPropagation();
  makeDesignItem("shape");
});

document.getElementById("design-font-size")?.addEventListener("input", event => {
  const text = selectedDesignItem?.querySelector(".design-text");

  if (text) {
    text.style.fontSize = event.target.value + "px";
  }
});

document.getElementById("design-color")?.addEventListener("input", event => {
  const text = selectedDesignItem?.querySelector(".design-text");

  if (text) {
    text.style.color = event.target.value;
  }
});

document.getElementById("design-background")?.addEventListener("input", event => {
  designStage.style.background = event.target.value;
});

document.getElementById("delete-design-item")?.addEventListener("click", () => {
  if (selectedDesignItem) {
    selectedDesignItem.remove();
    selectedDesignItem = null;
  }
});

/* -------------------------------------------------------
   เพิ่มรูปภาพลงในพื้นที่ออกแบบ
------------------------------------------------------- */

document.getElementById("add-design-image")?.addEventListener("click", () => {
  if (!editMode) {
    recordMessage.textContent = "กรุณาเข้าสู่โหมดจัดการข้อมูลก่อน";
    return;
  }

  const picker = document.createElement("input");

  picker.type = "file";
  picker.accept = "image/*";

  picker.onchange = async () => {
    const file = picker.files?.[0];

    if (!file) return;

    try {
      recordMessage.textContent = "กำลังอัปโหลดภาพ...";

      const uploaded = await uploadImageFile(file);

      makeDesignItem("image", {
        src: uploaded.url,
        alt: file.name
      });

      recordMessage.textContent = "เพิ่มภาพลงพื้นที่ออกแบบแล้ว";
    } catch (error) {
      recordMessage.textContent = "อัปโหลดภาพไม่สำเร็จ: " + error.message;
    }
  };

  picker.click();
});

/* -------------------------------------------------------
   โหลดและบันทึกงานออกแบบ
------------------------------------------------------- */

function loadDesign(html) {
  clearDesign();

  if (!html) return;

  const holder = document.createElement("div");
  holder.innerHTML = sanitizeHtml(html);

  const saved = holder.querySelector(".design-stage");

  if (!saved) {
    const text = holder.textContent.trim();

    if (text) {
      makeDesignItem("text", {
        text: text,
        left: "8%",
        top: "10%",
        width: "80%",
        height: "30%"
      });
    }

    return;
  }

  designStage.style.background =
    saved.style.background || "#ffffff";

  saved.querySelectorAll(".design-item").forEach(old => {
    const kind = old.dataset.kind ||
      (old.querySelector("img") ? "image" :
        old.classList.contains("shape-item") ? "shape" : "text");

    const textElement = old.querySelector(".design-text") || old;

    const options = {
      left: old.style.left || "8%",
      top: old.style.top || "10%",
      width: old.style.width || "42%",
      height: old.style.height || "18%",
      text: textElement.innerText
        .replace(/ลากเพื่อย้าย/g, "")
        .trim(),
      fontSize: textElement.style.fontSize || "30px",
      color: textElement.style.color || "#26352c",
      background: old.style.background,
      src: old.querySelector("img")?.getAttribute("src"),
      radius: old.style.borderRadius
    };

    makeDesignItem(kind, options);
  });

  document.querySelectorAll(".design-item.selected").forEach(el => {
    el.classList.remove("selected");
  });

  selectedDesignItem = null;
}

function serializeDesign() {
  const clone = designStage.cloneNode(true);

  clone.querySelectorAll(".resize-handle, .move-hint").forEach(element => {
    element.remove();
  });

  clone.querySelectorAll(".design-item").forEach(element => {
    element.removeAttribute("contenteditable");
    element.classList.remove("selected");
  });

  clone.style.width = "100%";
  clone.style.maxWidth = "1000px";

  return clone.outerHTML;
}

/* -------------------------------------------------------
   อัปโหลดรูปภาพไป Supabase Storage
------------------------------------------------------- */

async function uploadImageFile(file) {
  if (!window.supabaseClient) {
    throw new Error("ไม่พบการเชื่อมต่อ Supabase");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("กรุณาเลือกไฟล์รูปภาพ");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("รูปภาพต้องมีขนาดไม่เกิน 10 MB");
  }

  const extension = (file.name.split(".").pop() || "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  const uniqueName = typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const path = `public/${Date.now()}-${uniqueName}.${extension}`;

  const { error } = await window.supabaseClient.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type
    });

  if (error) throw error;

  const { data } = window.supabaseClient.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(path);

  return {
    path,
    url: data.publicUrl
  };
}

/* -------------------------------------------------------
   แสดงตัวอย่างรูปภาพก่อนบันทึก
------------------------------------------------------- */

function renderImagePreview() {
  if (!imagePreview) return;

  imagePreview.replaceChildren();

  selectedImages.forEach((file, index) => {
    const card = document.createElement("div");
    card.className = "record-image-thumb";

    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.alt = file.name;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "นำภาพออก";

    remove.addEventListener("click", () => {
      selectedImages.splice(index, 1);
      renderImagePreview();
    });

    card.append(img, remove);
    imagePreview.append(card);
  });

  existingImages.forEach(image => {
    const card = document.createElement("div");
    card.className = "record-image-thumb";

    const img = document.createElement("img");
    img.src = image.public_url;
    img.alt = image.caption || "ภาพประกอบเดิม";

    const label = document.createElement("small");
    label.textContent = "ภาพที่บันทึกแล้ว";

    card.append(img, label);
    imagePreview.append(card);
  });
}

imageInput?.addEventListener("change", () => {
  const incoming = Array.from(imageInput.files || []);

  selectedImages = selectedImages.concat(incoming);
  imageInput.value = "";

  renderImagePreview();
});

/* -------------------------------------------------------
   โหลดรูปภาพจากตาราง field_record_images
------------------------------------------------------- */

async function loadRecordImages(recordIds) {
  if (!recordIds.length) return {};

  const { data, error } = await window.supabaseClient
    .from("field_record_images")
    .select("*")
    .in("record_id", recordIds)
    .order("sort_order", { ascending: true });

  if (error) {
    console.warn("โหลดภาพประกอบไม่สำเร็จ:", error.message);
    return {};
  }

  return (data || []).reduce((grouped, image) => {
    if (!grouped[image.record_id]) {
      grouped[image.record_id] = [];
    }

    grouped[image.record_id].push(image);

    return grouped;
  }, {});
}

/* -------------------------------------------------------
   โหลดข้อมูลจาก Supabase
------------------------------------------------------- */

async function loadRecords() {
  if (!window.supabaseClient) return;

  const { data, error } = await window.supabaseClient
    .from("field_records")
    .select("*")
    .order("survey_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);

    document.querySelectorAll(".records-list").forEach(element => {
      element.textContent = "โหลดข้อมูลไม่สำเร็จ: " + error.message;
    });

    return;
  }

  recordsCache = data || [];

  const imageMap = await loadRecordImages(recordsCache.map(record => record.id));

  recordsCache.forEach(record => {
    record.images = imageMap[record.id] || [];
  });

  renderRecords();
  renderMapMarkers();
}

/* -------------------------------------------------------
   แสดงรายการข้อมูลตามหมวดหมู่
------------------------------------------------------- */

function renderRecords() {
  const visible = editMode
    ? recordsCache
    : recordsCache.filter(record => record.is_published);

  document.querySelectorAll("[data-record-list]").forEach(container => {
    const items = visible.filter(record => {
      return record.category === container.dataset.recordList;
    });

    container.replaceChildren();

    if (!items.length) {
      const paragraph = document.createElement("p");

      paragraph.className = "empty-state";
      paragraph.textContent = editMode
        ? "ยังไม่มีข้อมูลในหมวดนี้ — เพิ่มข้อมูลได้จากแบบบันทึกด้านบน"
        : "ยังไม่มีข้อมูลที่เผยแพร่ในหมวดนี้";

      container.append(paragraph);
      return;
    }

    items.forEach(record => {
      const card = document.createElement("article");
      card.className = "record-card";

      const badge = document.createElement("span");
      badge.className = "record-meta";

      badge.textContent =
        (record.survey_date ? `สำรวจ ${record.survey_date}` : "ไม่ระบุวันที่") +
        (record.is_published ? " · เผยแพร่" : " · ฉบับร่าง");

      const heading = document.createElement("h3");
      heading.textContent = record.title || "";

      card.append(badge, heading);

      if (record.content_html) {
        const content = document.createElement("div");

        content.className = "record-description";
        content.innerHTML = sanitizeHtml(record.content_html);

        card.append(content);
      } else {
        const description = document.createElement("p");

        description.className = "record-description";
        description.textContent = record.description || "ไม่มีรายละเอียด";

        card.append(description);
      }

      if (record.location_name) {
        const location = document.createElement("p");

        location.className = "record-location";
        location.textContent = `📍 ${record.location_name}`;

        card.append(location);
      }

      if (record.images?.length) {
        const gallery = document.createElement("div");

        gallery.className = "record-images-grid";

        record.images.forEach(image => {
          const img = document.createElement("img");

          img.src = image.public_url;
          img.alt = image.caption || record.title || "ภาพประกอบ";
          img.loading = "lazy";

          gallery.append(img);
        });

        card.append(gallery);
      }

      if (editMode) {
        const actions = document.createElement("div");
        actions.className = "record-actions";

        const edit = document.createElement("button");
        edit.type = "button";
        edit.textContent = "แก้ไข";
        edit.addEventListener("click", () => editRecord(record));

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete-record";
        remove.textContent = "ลบ";
        remove.addEventListener("click", () => deleteRecord(record.id));

        actions.append(edit, remove);
        card.append(actions);
      }

      container.append(card);
    });
  });

  renderMapRecordList(visible);
}

function renderMapRecordList(visible) {
  const mapList = document.getElementById("map-record-list");

  if (!mapList) return;

  mapList.replaceChildren();

  visible
    .filter(record => record.latitude != null && record.longitude != null)
    .forEach(record => {
      const paragraph = document.createElement("p");

      paragraph.className = "map-record-item";
      paragraph.textContent =
        `📍 ${record.title}${record.location_name ? " — " + record.location_name : ""}`;

      paragraph.addEventListener("click", () => {
        showPage("map");

        if (communityMap) {
          communityMap.setView([record.latitude, record.longitude], 16);
        }
      });

      mapList.append(paragraph);
    });
}

/* -------------------------------------------------------
   แก้ไขข้อมูลเดิม
------------------------------------------------------- */

async function editRecord(record) {
  if (!editMode) return;

  editingRecordId = record.id;

  document.getElementById("record-category").value = record.category || "community";
  document.getElementById("record-title").value = record.title || "";
  document.getElementById("record-description").value = record.description || "";
  document.getElementById("record-location").value = record.location_name || "";
  document.getElementById("record-date").value = record.survey_date || "";
  document.getElementById("record-lat").value = record.latitude ?? "";
  document.getElementById("record-lng").value = record.longitude ?? "";
  document.getElementById("record-published").checked = Boolean(record.is_published);

  loadDesign(
    record.content_html ||
    (record.description ? `<p>${escapeHtml(record.description)}</p>` : "")
  );

  existingImages = record.images || [];
  selectedImages = [];

  renderImagePreview();

  recordMessage.textContent = "กำลังแก้ไขข้อมูลรายการเดิม";

  const submit = recordForm.querySelector('button[type="submit"]');

  if (submit) {
    submit.textContent = "บันทึกการแก้ไข";
  }

  recordForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

/* -------------------------------------------------------
   ลบข้อมูล
------------------------------------------------------- */

async function deleteRecord(id) {
  if (!editMode) return;

  if (!confirm("ยืนยันลบข้อมูลรายการนี้หรือไม่?")) {
    return;
  }

  const { error } = await window.supabaseClient
    .from("field_records")
    .delete()
    .eq("id", id);

  if (error) {
    alert("ลบไม่สำเร็จ: " + error.message);
    return;
  }

  await loadRecords();
}

/* -------------------------------------------------------
   แผนที่ Leaflet
------------------------------------------------------- */

function initMap() {
  const element = document.getElementById("community-map");

  if (!element || communityMap || !window.L) return;

  communityMap = L.map(element).setView([19.9218, 99.1371], 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(communityMap);

  mapMarkers = L.layerGroup().addTo(communityMap);

  renderMapMarkers();
}

function renderMapMarkers() {
  if (!communityMap || !mapMarkers) return;

  mapMarkers.clearLayers();

  const visible = editMode
    ? recordsCache
    : recordsCache.filter(record => record.is_published);

  visible
    .filter(record => record.latitude != null && record.longitude != null)
    .forEach(record => {
      const popup = `
                <strong>${escapeHtml(record.title)}</strong><br>
                ${escapeHtml(record.location_name || "")}<br>
                ${escapeHtml(record.description || "")}
            `;

      L.marker([record.latitude, record.longitude])
        .addTo(mapMarkers)
        .bindPopup(popup);
    });

  const points = visible.filter(record => {
    return record.latitude != null && record.longitude != null;
  });

  if (points.length) {
    communityMap.fitBounds(
      points.map(record => [record.latitude, record.longitude]),
      {
        padding: [25, 25],
        maxZoom: 15
      }
    );
  }
}

/* -------------------------------------------------------
   ดูตัวอย่างก่อนบันทึก
------------------------------------------------------- */

function openPreview() {
  const title = document.getElementById("record-title").value.trim() || "ไม่มีชื่อเรื่อง";
  const html = serializeDesign();

  document.getElementById("preview-title").textContent = title;

  document.getElementById("preview-content").innerHTML = sanitizeHtml(html);

  const gallery = document.getElementById("preview-gallery");

  gallery.replaceChildren();

  existingImages.forEach(image => {
    const img = document.createElement("img");

    img.src = image.public_url;
    gallery.append(img);
  });

  selectedImages.forEach(file => {
    const img = document.createElement("img");

    img.src = URL.createObjectURL(file);
    gallery.append(img);
  });

  document.getElementById("record-preview-panel").hidden = false;
}

document.getElementById("preview-record-button")?.addEventListener("click", openPreview);

document.getElementById("close-record-preview")?.addEventListener("click", () => {
  document.getElementById("record-preview-panel").hidden = true;
});

document.getElementById("record-preview-panel")?.addEventListener("click", event => {
  if (event.target.id === "record-preview-panel") {
    event.currentTarget.hidden = true;
  }
});

/* -------------------------------------------------------
   ตรวจสอบรหัสผ่าน
------------------------------------------------------- */

loginForm?.addEventListener("submit", event => {
  event.preventDefault();

  const password = document.getElementById("login-password").value;

  if (!window.supabaseClient) {
    loginMessage.textContent = "ยังไม่ได้เชื่อมต่อฐานข้อมูล กรุณาตั้งค่า supabase-config.js ก่อนใช้งานระบบจัดการข้อมูล";
    return;
  }

  if (password !== SHARED_EDIT_PASSWORD) {
    loginMessage.textContent = "รหัสผ่านไม่ถูกต้อง";
    return;
  }

  setEditMode(true);

  authPanel.hidden = true;
  loginForm.reset();
  loginMessage.textContent = "";
});

logoutButton?.addEventListener("click", () => {
  setEditMode(false);

  editingRecordId = null;

  recordForm?.reset();
  clearDesign();

  selectedImages = [];
  existingImages = [];

  renderImagePreview();

  const submit = recordForm?.querySelector('button[type="submit"]');

  if (submit) {
    submit.textContent = "บันทึกข้อมูล";
  }

  showPage("home");
});

/* -------------------------------------------------------
   ล้างแบบฟอร์ม
------------------------------------------------------- */

recordForm?.addEventListener("reset", () => {
  editingRecordId = null;

  setTimeout(() => {
    clearDesign();

    selectedImages = [];
    existingImages = [];

    renderImagePreview();

    const submit = recordForm.querySelector('button[type="submit"]');

    if (submit) {
      submit.textContent = "บันทึกข้อมูล";
    }

    recordMessage.textContent = "";
  }, 0);
});

/* -------------------------------------------------------
   บันทึกข้อมูลลง Supabase
------------------------------------------------------- */

recordForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!editMode) {
    recordMessage.textContent = "กรุณาเข้าสู่โหมดจัดการข้อมูลก่อน";
    return;
  }

  const latitudeValue = document.getElementById("record-lat").value;
  const longitudeValue = document.getElementById("record-lng").value;

  const htmlContent = serializeDesign();
  const plainText = Array.from(
    designStage.querySelectorAll(".design-text")
  ).map(element => element.innerText.trim()).join("\n");

  const payload = {
    category: document.getElementById("record-category").value,

    title: document.getElementById("record-title").value.trim(),

    description: plainText || null,

    content_html: designStage.children.length
      ? htmlContent
      : null,

    location_name: document.getElementById("record-location").value.trim() || null,

    survey_date: document.getElementById("record-date").value || null,

    latitude: latitudeValue === ""
      ? null
      : Number(latitudeValue),

    longitude: longitudeValue === ""
      ? null
      : Number(longitudeValue),

    is_published: document.getElementById("record-published").checked,

    updated_at: new Date().toISOString()
  };

  if (!payload.title) {
    recordMessage.textContent = "กรุณากรอกชื่อข้อมูล";
    return;
  }

  if ((payload.latitude === null) !== (payload.longitude === null)) {
    recordMessage.textContent = "กรุณากรอกพิกัดละติจูดและลองจิจูดให้ครบทั้งคู่";
    return;
  }

  if (
    payload.latitude !== null &&
    (
      payload.latitude < -90 ||
      payload.latitude > 90 ||
      payload.longitude < -180 ||
      payload.longitude > 180
    )
  ) {
    recordMessage.textContent = "ค่าพิกัดไม่ถูกต้อง";
    return;
  }

  const submit = recordForm.querySelector('button[type="submit"]');

  submit.disabled = true;
  recordMessage.textContent = "กำลังบันทึกข้อมูล...";

  try {
    let recordId = editingRecordId;

    if (editingRecordId !== null) {
      const { error } = await window.supabaseClient
        .from("field_records")
        .update(payload)
        .eq("id", editingRecordId);

      if (error) throw error;
    } else {
      const { data, error } = await window.supabaseClient
        .from("field_records")
        .insert(payload)
        .select("id")
        .single();

      if (error) throw error;

      recordId = data.id;
    }

    // อัปโหลดภาพประกอบเพิ่มเติม
    for (let index = 0; index < selectedImages.length; index++) {
      const uploaded = await uploadImageFile(selectedImages[index]);

      const { error } = await window.supabaseClient
        .from("field_record_images")
        .insert({
          record_id: recordId,
          storage_path: uploaded.path,
          public_url: uploaded.url,
          caption: selectedImages[index].name,
          sort_order: existingImages.length + index
        });

      if (error) throw error;
    }

    recordMessage.textContent = "บันทึกข้อมูลเรียบร้อยแล้ว";

    const keepCategory = payload.category;

    editingRecordId = null;

    recordForm.reset();

    document.getElementById("record-category").value = keepCategory;

    clearDesign();

    submit.textContent = "บันทึกข้อมูล";

    await loadRecords();

  } catch (error) {
    console.error(error);
    recordMessage.textContent = "บันทึกไม่สำเร็จ: " + error.message;

  } finally {
    submit.disabled = false;
  }
});

/* -------------------------------------------------------
   เริ่มต้นเว็บไซต์
------------------------------------------------------- */

clearDesign();

if (window.supabaseClient) {
  loadRecords();
} else {
  console.error("ไม่พบ supabaseClient กรุณาตรวจสอบ supabase-config.js");
}

console.log("Ban Huana design editor ready");
// เปิดหน้าต่างเข้าสู่ระบบ
window.openLogin = function () {
  const panel = document.getElementById("auth-panel");
  const message = document.getElementById("login-message");
  const password = document.getElementById("login-password");

  if (!panel) {
    alert("ไม่พบหน้าต่างเข้าสู่ระบบ กรุณาตรวจสอบ index.html");
    return;
  }

  panel.hidden = false;

  if (message) message.textContent = "";

  if (password) {
    password.value = "";
    setTimeout(() => password.focus(), 100);
  }
};

// ปิดหน้าต่างเมื่อคลิกพื้นที่ด้านนอก
document.getElementById("auth-panel")?.addEventListener("click", function (event) {
  if (event.target === this) {
    this.hidden = true;
  }
});
document.getElementById("clear-design")?.addEventListener("click", () => {
  if (!confirm("ต้องการลบองค์ประกอบทั้งหมดใช่หรือไม่?")) return;

  clearDesign();
});

designStage.addEventListener("click", function (event) {
  // คลิกพื้นที่ว่าง ไม่สร้างข้อความ
  if (event.target === designStage) {
    if (selectedDesignItem) {
      selectedDesignItem.classList.remove("selected");
      selectedDesignItem = null;
    }
    return;
  }

  // คลิกกล่องข้อความ เลือกกล่องนั้น
  const item = event.target.closest(".design-item");

  if (item) {
    selectDesignItem(item);
  }
});

/* เปิดภาพประกอบและภาพในคลังภาพแบบขยาย โดยไม่รบกวนระบบแสดงภาพเดิม */
document.addEventListener("click", (event) => {
  const image = event.target.closest(".editorial-card img, .static-gallery img, .village-photo img, .analysis-map-card img, .map-context-grid img");
  if (!image) return;
  const overlay = document.createElement("div");
  overlay.className = "lightbox";
  const close = document.createElement("button");
  close.type = "button"; close.setAttribute("aria-label", "ปิดภาพ"); close.textContent = "×";
  const enlarged = document.createElement("img");
  enlarged.src = image.src; enlarged.alt = image.alt || "ภาพประกอบชุมชนบ้านหัวนา";
  overlay.append(close, enlarged);
  overlay.addEventListener("click", () => overlay.remove());
  document.body.appendChild(overlay);
});


/* เมนูสำหรับหน้าจอมือถือ */
const mobileMenuButton = document.getElementById("menuToggle");
const sidebarElement = document.querySelector(".sidebar");
mobileMenuButton?.addEventListener("click", () => {
  sidebarElement?.classList.toggle("open");
});
document.addEventListener("click", event => {
  if (!sidebarElement || !mobileMenuButton) return;
  if (window.innerWidth <= 760 && sidebarElement.classList.contains("open") &&
      !sidebarElement.contains(event.target) && !mobileMenuButton.contains(event.target)) {
    sidebarElement.classList.remove("open");
  }
});
