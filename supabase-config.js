const SUPABASE_URL = "https://hotnqynkvyphczcutmrf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_xD_AliXaMN0D2sZPWyPj2Q_-CE0a2ss";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);