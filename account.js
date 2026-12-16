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
function escapeAccountHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}
function formatAccountDate(value) {
    if (!value) return "Дата не указана";
    return new Date(value).toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}
function formatAccountPrice(value, currency = "RUB") {
    return new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: currency || "RUB",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}
const orderStatusNames = {
    pending: "Ожидает оплаты",
    paid: "Оплачен",
    processing: "В обработке",
    completed: "Завершён",
    cancelled: "Отменён",
    refunded: "Возврат средств"
};
const requestStatusNames = {
    new: "Новая заявка",
    in_progress: "В работе",
    waiting_payment: "Ожидает оплаты",
    paid: "Оплачена",
    completed: "Выполнена",
    cancelled: "Отменена"
};
async function loadPurchases() {
    const container = document.getElementById("purchases-list");
    const { data, error } = await accountSupabase
        .from("orders")
        .select(`
            id,
            order_number,
            status,
            currency,
            created_at,
            order_items (
                id,
                quest_title,
                unit_price,
                quantity,
                line_total
            )
        `)
        .eq("user_id", currentUser.id)
        .in("status", ["paid", "processing", "completed"])
        .order("created_at", { ascending: false });
    if (error) {
        console.error("Ошибка загрузки покупок:", error);
        container.innerHTML =
            '<p class="account-loading">НЕ УДАЛОСЬ ЗАГРУЗИТЬ ПОКУПКИ.</p>';
        return;
    }
    const purchases = (data || []).flatMap(order =>
        (order.order_items || []).map(item => ({
            ...item,
            orderNumber: order.order_number,
            orderDate: order.created_at,
            currency: order.currency
        }))
    );
    if (!purchases.length) {
        container.innerHTML = `
            <div class="account-empty">
                <span class="account-empty-mark">№</span>
                <h3>ПОКА НЕТ ПОКУПОК</h3>
                <p>Оплаченные квесты появятся здесь.</p>
                <a href="index.html#gifts" class="account-action-link">
                    ПЕРЕЙТИ К КВЕСТАМ →
                </a>
            </div>
        `;
        return;
    }
    container.innerHTML = purchases.map(item => `
        <article class="account-data-card">
            <div class="account-data-card-top">
                <span>ЗАКАЗ № ${escapeAccountHTML(item.orderNumber)}</span>
                <span>${formatAccountDate(item.orderDate)}</span>
            </div>
            <h3>${escapeAccountHTML(item.quest_title)}</h3>
            <div class="account-data-card-bottom">
                <span>
                    ${item.quantity} шт. ×
                    ${formatAccountPrice(item.unit_price, item.currency)}
                </span>
                <strong>
                    ${formatAccountPrice(item.line_total, item.currency)}
                </strong>
            </div>
        </article>
    `).join("");
}
async function loadCustomRequests() {
    const container = document.getElementById("custom-orders-list");
    const { data, error } = await accountSupabase
        .from("custom_requests")
        .select(`
            id,
            occasion,
            theme,
            description,
            participants,
            budget,
            status,
            agreed_price,
            admin_comment,
            created_at,
            updated_at
        `)
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });
    if (error) {
        console.error("Ошибка загрузки индивидуальных заявок:", error);
        container.innerHTML =
            '<p class="account-loading">НЕ УДАЛОСЬ ЗАГРУЗИТЬ ЗАЯВКИ.</p>';
        return;
    }
    if (!data || !data.length) {
        container.innerHTML = `
            <div class="account-empty">
                <span class="account-empty-mark">★</span>
                <h3>ПОКА НЕТ ЗАЯВОК</h3>
                <p>Здесь появятся ваши индивидуальные заказы.</p>
                <a href="index.html#custom-quest" class="account-action-link">
                    ЗАКАЗАТЬ КВЕСТ →
                </a>
            </div>
        `;
        return;
    }
    container.innerHTML = data.map(request => `
        <article class="account-data-card">
            <div class="account-data-card-top">
                <span>ЗАЯВКА № ${escapeAccountHTML(request.id.slice(0, 8))}</span>
                <span>${formatAccountDate(request.created_at)}</span>
            </div>
            <h3>${escapeAccountHTML(request.theme || "Индивидуальный квест")}</h3>
            <p class="account-data-description">
                ${escapeAccountHTML(request.description || "Описание не указано")}
            </p>
            <div class="account-data-details">
                ${request.occasion ? `<p><strong>Повод:</strong> ${escapeAccountHTML(request.occasion)}</p>` : ""}
                ${request.participants ? `<p><strong>Участники:</strong> ${escapeAccountHTML(request.participants)}</p>` : ""}
                ${request.budget ? `<p><strong>Ваш бюджет:</strong> ${escapeAccountHTML(request.budget)}</p>` : ""}
                ${request.agreed_price !== null ? `<p><strong>Согласованная стоимость:</strong> ${formatAccountPrice(request.agreed_price)}</p>` : ""}
            </div>
            <div class="account-data-status">
                ${escapeAccountHTML(requestStatusNames[request.status] || request.status)}
            </div>
            ${request.admin_comment ? `
                <div class="account-admin-comment">
                    <strong>Комментарий магазина:</strong>
                    <p>${escapeAccountHTML(request.admin_comment)}</p>
                </div>
            ` : ""}
        </article>
    `).join("");
}
async function loadOrderHistory() {
    const container = document.getElementById("order-history-list");
    const { data, error } = await accountSupabase
        .from("orders")
        .select(`
            id,
            order_number,
            status,
            subtotal,
            discount,
            total,
            currency,
            created_at,
            paid_at,
            order_items (
                quest_title,
                quantity,
                line_total
            )
        `)
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });
    if (error) {
        console.error("Ошибка загрузки истории заказов:", error);
        container.innerHTML =
            '<p class="account-loading">НЕ УДАЛОСЬ ЗАГРУЗИТЬ ИСТОРИЮ.</p>';
        return;
    }
    if (!data || !data.length) {
        container.innerHTML = `
            <div class="account-empty">
                <span class="account-empty-mark">№</span>
                <h3>ИСТОРИЯ ПОКА ПУСТА</h3>
                <p>Здесь будут отображаться все ваши заказы.</p>
            </div>
        `;
        return;
    }
    container.innerHTML = data.map(order => `
        <article class="account-data-card">
            <div class="account-data-card-top">
                <span>ЗАКАЗ № ${escapeAccountHTML(order.order_number)}</span>
                <span>${formatAccountDate(order.created_at)}</span>
            </div>
            <div class="account-order-items">
                ${(order.order_items || []).map(item => `
                    <p>
                        ${escapeAccountHTML(item.quest_title)}
                        × ${item.quantity}
                    </p>
                `).join("")}
            </div>
            <div class="account-data-card-bottom">
                <span class="account-data-status">
                    ${escapeAccountHTML(orderStatusNames[order.status] || order.status)}
                </span>
                <strong>
                    ${formatAccountPrice(order.total, order.currency)}
                </strong>
            </div>
            ${order.paid_at ? `
                <p class="account-data-date">
                    Оплачен: ${formatAccountDate(order.paid_at)}
                </p>
            ` : ""}
        </article>
    `).join("");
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
    await Promise.all([
        loadPurchases(),
        loadCustomRequests(),
        loadOrderHistory()
    ]);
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