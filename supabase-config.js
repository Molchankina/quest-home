"use strict";
(function () {
    const SUPABASE_URL =
        "https://hotnqynkvyphczcutmrf.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY =
        "sb_publishable_xD_AliXaMN0D2sZPWyPj2Q_-CE0a2ss";
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        console.error(
            "Supabase SDK не загрузился. Проверьте подключение CDN."
        );
        window.supabaseClient = null;
        return;
    }
    if (window.supabaseClient) {
        return;
    }
    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );
})();