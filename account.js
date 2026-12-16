const accountSupabase = window.supabaseClient;
const userName = document.getElementById("account-user-name");
const userEmail = document.getElementById("account-user-email");
const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profilePhone = document.getElementById("profile-phone");
const profileForm = document.getElementById("profile-form");
const editButton = document.getElementById("profile-edit");
const saveButton = document.getElementById("profile-save");
const cancelButton = document.getElementById("profile-cancel");
const logoutButton = document.getElementById("account-logout");
const profileNote = document.querySelector(".account-note");
let currentUser = null;
let originalProfile = {};
function showProfileMessage(message) {
    if (profileNote) {
        profileNote.textContent = message;
    }
}
function setEditing(enabled) {
    profileName.disabled = !enabled;
    profilePhone.disabled = !enabled;
    editButton.hidden = enabled;
    saveButton.hidden = !enabled;
    cancelButton.hidden = !enabled;
}
function rememberProfile() {
    originalProfile = {
        fullName: profileName.value,
        phone: profilePhone.value
    };
}
function restoreProfile() {
    profileName.value = originalProfile.fullName;
    profilePhone.value = originalProfile.phone;
}
async function loadAccount() {
    if (!accountSupabase) {
        showProfileMessage("Не удалось подключиться к Supabase.");
        return;
    }
    const { data: sessionData, error: sessionError } =
        await accountSupabase.auth.getSession();
    if (sessionError) {
        showProfileMessage("Не удалось проверить авторизацию.");
        return;
    }
    const session = sessionData.session;
    if (!session) {
        window.location.replace("index.html");
        return;
    }
    currentUser = session.user;
    const email = currentUser.email || "";
    const metadataName =
        currentUser.user_metadata?.full_name || "Покупатель";
    userName.textContent = metadataName;
    userEmail.textContent = email;
    profileEmail.value = email;
    profileName.value = metadataName;
    profilePhone.value = "";
    const { data: profile, error: profileError } =
        await accountSupabase
            .from("profiles")
            .select("full_name, phone")
            .eq("id", currentUser.id)
            .maybeSingle();
    if (profileError) {
        console.error("Ошибка загрузки профиля:", profileError);
        showProfileMessage(
            "Не удалось загрузить данные профиля."
        );
        return;
    }
    if (profile) {
        profileName.value = profile.full_name || metadataName;
        profilePhone.value = profile.phone || "";
    }
    rememberProfile();
    userName.textContent = profileName.value;
    showProfileMessage(
        "Данные загружены из вашего личного профиля."
    );
}
if (editButton) {
    editButton.addEventListener("click", () => {
        rememberProfile();
        setEditing(true);
        showProfileMessage("Измените данные и нажмите «Сохранить».");
    });
}
if (cancelButton) {
    cancelButton.addEventListener("click", () => {
        restoreProfile();
        setEditing(false);
        showProfileMessage("Изменения отменены.");
    });
}
if (profileForm) {
    profileForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!currentUser) {
            showProfileMessage("Не удалось определить пользователя.");
            return;
        }
        const fullName = profileName.value.trim();
        const phone = profilePhone.value.trim();
        if (!fullName) {
            showProfileMessage("Введите ваше имя.");
            profileName.focus();
            return;
        }
        saveButton.disabled = true;
        cancelButton.disabled = true;
        saveButton.textContent = "СОХРАНЕНИЕ...";
        const { error } = await accountSupabase
            .from("profiles")
            .update({
                full_name: fullName,
                phone: phone || null,
                updated_at: new Date().toISOString()
            })
            .eq("id", currentUser.id);
        saveButton.disabled = false;
        cancelButton.disabled = false;
        saveButton.textContent = "СОХРАНИТЬ ИЗМЕНЕНИЯ";
        if (error) {
            console.error("Ошибка сохранения профиля:", error);
            showProfileMessage(
                "Не удалось сохранить данные. " + error.message
            );
            return;
        }
        userName.textContent = fullName;
        rememberProfile();
        setEditing(false);
        showProfileMessage("Изменения успешно сохранены.");
    });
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