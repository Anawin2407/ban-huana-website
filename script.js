const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-link')];
const labels={home:'ภาพรวมชุมชน',community:'ประชากร',economy:'เศรษฐกิจและอาชีพ',life:'สังคมและวิถีชีวิต',culture:'วัฒนธรรมและชาติพันธุ์',nature:'ทรัพยากรธรรมชาติ',map:'แผนที่ชุมชน',gis:'การวิเคราะห์เชิงพื้นที่',gallery:'คลังภาพ',about:'เกี่ยวกับโครงการ'};
let mapInstance;
function showPage(id){
  if(!labels[id]) return;
  pages.forEach(p=>p.classList.toggle('active',p.id===id));
  nav.forEach(n=>n.classList.toggle('active',n.dataset.page===id));
  document.getElementById('crumbText').textContent=labels[id];
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='map') setTimeout(initMap,120);
}
document.querySelectorAll('[data-page]').forEach(el=>el.addEventListener('click',()=>showPage(el.dataset.page)));
document.querySelectorAll('[data-goto]').forEach(el=>el.addEventListener('click',()=>showPage(el.dataset.goto)));
document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
function initMap(){
  if(!window.L)return;
  const center=[19.9218,99.1371];
  if(!mapInstance){
    mapInstance=L.map('community-map',{scrollWheelZoom:false}).setView(center,14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(mapInstance);
    L.marker(center).addTo(mapInstance).bindPopup('<b>บ้านหัวนา หมู่ที่ 6</b><br>ตำบลม่อนปิ่น อำเภอฝาง จังหวัดเชียงใหม่').openPopup();
  }else mapInstance.invalidateSize();
}
document.querySelectorAll('.gallery-grid img').forEach(img=>img.addEventListener('click',()=>{
  const overlay=document.createElement('div');overlay.className='lightbox';
  overlay.innerHTML=`<button aria-label="ปิด">×</button><img src="${img.src}" alt="${img.alt}">`;
  overlay.addEventListener('click',()=>overlay.remove());document.body.appendChild(overlay);
}));
