// ใช้ Project URL และ Publishable/anon key จาก Supabase เท่านั้น
// ห้ามใส่ service_role key หรือรหัสผ่านฐานข้อมูลในไฟล์นี้
const SUPABASE_URL = "https://eepexumnyxrqsklmhkey.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HfXvjHKR_Htd5P_V016W7g_GiBdz4Yv";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const supabaseClient = window.supabaseClient;