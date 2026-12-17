/* ตั้งค่า Supabase ของโปรเจกต์เดิมก่อนใช้งาน
   ใช้ Project URL และ anon/public key จาก Supabase > Project Settings > API
   ห้ามใส่ service_role key ในเว็บไซต์หรือ GitHub Pages เด็ดขาด
*/
const SUPABASE_URL = "ใส่_PROJECT_URL_ของคุณ";
const SUPABASE_ANON_KEY = "ใส่_ANON_PUBLIC_KEY_ของคุณ";

if (
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_URL.includes("ใส่_") &&
  !SUPABASE_ANON_KEY.includes("ใส่_")
) {
  window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );
} else {
  console.warn("กรุณาตั้งค่า SUPABASE_URL และ SUPABASE_ANON_KEY ใน supabase-config.js");
}
