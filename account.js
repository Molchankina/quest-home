const accountSupabase = window.supabaseClient;
const userName = document.getElementById("account-user-name");
const userEmail = document.getElementById("account-user-email");
const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profilePhone = document.getElementById("profile-phone");
const logoutButton = document.getElementById("account-logout");
const profileNote = document.querySelector(".account-note");
function showProfileError(message) {
    if (profileNote) {
        profileNote.textContent = message;
    }
}
async function loadAccount() {
    if (!accountSupabase) {
        showProfileError("Не удалось подключиться к Supabase.");
        return;
    }
    const { data: sessionData, error: sessionError } =
        await accountSupabase.auth.getSession();
    if (sessionError) {
        showProfileError("Не удалось проверить авторизацию.");
        return;
    }
    const session = sessionData.session;
    if (!session) {
        window.location.replace("index.html");
        return;
    }
    const user = session.user;
    const email = user.email || "Не указан";
    const metadataName = user.user_metadata?.full_name || "Покупатель";
    userName.textContent = metadataName;
    userEmail.textContent = email;
    profileName.textContent = metadataName;
    profileEmail.textContent = email;
    const { data: profile, error: profileError } = await accountSupabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .maybeSingle();
    if (profileError) {
        console.error("Ошибка загрузки профиля:", profileError);
        showProfileError(
            "Не удалось загрузить дополнительные данные профиля."
        );
        return;
    }
    if (profile) {
        const fullName = profile.full_name || metadataName;
        const phone = profile.phone || "Не указан";
        userName.textContent = fullName;
        profileName.textContent = fullName;
        profilePhone.textContent = phone;
    }
    if (profileNote) {
        profileNote.textContent =
            "Данные загружены из вашего личного профиля.";
    }
}
if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;
        logoutButton.textContent = "ВЫХОД...";
        const { error } = await accountSupabase.auth.signOut();
        if (error) {
            console.error("Ошибка выхода:", error);
            logoutButton.disabled = false;
            logoutButton.textContent = "ВЫЙТИ ИЗ АККАУНТА";
            alert("Не удалось выйти из аккаунта: " + error.message);
            return;
        }
        window.location.replace("index.html");
    });
}
loadAccount();