const menuButton = document.getElementById("mobile-menu-button");
const navigation = document.getElementById("navigation");
if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("is-open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Закрыть меню" : "Открыть меню"
        );
        menuButton.textContent = isOpen ? "×" : "☰";
    });
    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navigation.classList.remove("is-open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Открыть меню");
            menuButton.textContent = "☰";
        });
    });
}
const authModal = document.getElementById("auth-modal");
const authForm = document.getElementById("auth-form");
const modalClose = document.querySelector(".modal-close");
const registrationSwitch = document.getElementById("registration-switch");
const authNameField = document.getElementById("auth-name-field");
const authNameInput = document.getElementById("auth-name");
const authEmailInput = document.getElementById("auth-email");
const authPasswordInput = document.getElementById("auth-password");
const accountButton = document.getElementById("account-button");
const accountButtonLabel = document.getElementById("account-button-label");
let authMode = "login";
let currentSession = null;
function updateAccountButton(session) {
    currentSession = session;
    if (!accountButtonLabel) return;
    accountButtonLabel.textContent = session
        ? "Выйти"
        : "Войти / Регистрация";
}
function openAuthModal() {
    if (!authModal) return;
    authModal.classList.add("is-open");
    authModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}
function closeAuthModal() {
    if (!authModal) return;
    authModal.classList.remove("is-open");
    authModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}
document.querySelectorAll("[data-modal]").forEach(button => {
    button.addEventListener("click", async () => {
        const modalId = button.dataset.modal;
        if (modalId === "auth-modal" && currentSession) {
            const { error } =
                await window.supabaseClient.auth.signOut();
            if (error) {
                alert("Не удалось выйти из аккаунта: " + error.message);
            }
            return;
        }
        const modal = document.getElementById(modalId);
        if (modal) {
            openAuthModal();
        }
    });
});
if (modalClose) {
    modalClose.addEventListener("click", closeAuthModal);
}
if (authModal) {
    authModal.addEventListener("click", event => {
        if (event.target === authModal) {
            closeAuthModal();
        }
    });
}
if (registrationSwitch) {
    registrationSwitch.addEventListener("click", () => {
        const heading = authModal.querySelector(".modal-content h2");
        const submitButton = authForm.querySelector(
            'button[type="submit"]'
        );
        authMode = authMode === "login" ? "register" : "login";
        if (authMode === "register") {
            heading.textContent = "РЕГИСТРАЦИЯ";
            submitButton.textContent = "Зарегистрироваться";
            registrationSwitch.textContent = "Уже есть аккаунт? Войти";
            authNameField.hidden = false;
            authNameInput.required = true;
            authPasswordInput.autocomplete = "new-password";
        } else {
            heading.textContent = "ВХОД";
            submitButton.textContent = "Войти";
            registrationSwitch.textContent = "Регистрация";
            authNameField.hidden = true;
            authNameInput.required = false;
            authPasswordInput.autocomplete = "current-password";
        }
        removeFormMessage(authForm);
    });
}
if (authForm) {
    authForm.addEventListener("submit", async event => {
        event.preventDefault();
        const submitButton = authForm.querySelector(
            'button[type="submit"]'
        );
        const email = authEmailInput.value.trim();
        const password = authPasswordInput.value;
        const supabase = window.supabaseClient;
        if (!supabase) {
            showFormMessage(
                authForm,
                "Не удалось подключиться к Supabase. Проверьте настройки подключения."
            );
            return;
        }
        submitButton.disabled = true;
        removeFormMessage(authForm);
        try {
            if (authMode === "register") {
                const fullName = authNameInput.value.trim();
                if (fullName.length < 2) {
                    throw new Error("Введите имя длиной не менее двух символов.");
                }
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName
                        }
                    }
                });
                if (error) throw error;
                if (data.session) {
                    updateAccountButton(data.session);
                    showFormMessage(
                        authForm,
                        "Регистрация прошла успешно. Вы вошли в аккаунт."
                    );
                } else {
                    showFormMessage(
                        authForm,
                        "Регистрация выполнена. Проверьте электронную почту для подтверждения аккаунта."
                    );
                }
            } else {
                const { data, error } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password
                    });
                if (error) throw error;
                updateAccountButton(data.session);
                showFormMessage(
                    authForm,
                    "Вы успешно вошли в аккаунт."
                );
            }
        } catch (error) {
            showFormMessage(
                authForm,
                error.message || "Произошла ошибка. Попробуйте ещё раз."
            );
        } finally {
            submitButton.disabled = false;
        }
    });
}
// Восстанавливаем сохранённую сессию
async function initializeAuth() {
    const supabase = window.supabaseClient;
    if (!supabase) {
        console.error("Supabase не подключён.");
        return;
    }
    const { data, error } = await supabase.auth.getSession();
    if (error) {
        console.error("Ошибка получения сессии:", error.message);
        return;
    }
    updateAccountButton(data.session);
    supabase.auth.onAuthStateChange((event, session) => {
        updateAccountButton(session);
    });
}
initializeAuth();
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("gift-search-input");
if (searchForm && searchInput) {
    searchForm.addEventListener("submit", event => {
        event.preventDefault();
        const searchQuery = searchInput.value.trim();
        if (!searchQuery) {
            showFormMessage(
                searchForm,
                "Введите название или повод для подарка."
            );
            searchInput.focus();
            return;
        }
        /*
           Сейчас серверного каталога ещё нет.
        */
        showFormMessage(
            searchForm,
            "Поисковый запрос принят: «" +
            searchQuery +
            "». Каталог будет подключён на следующем этапе."
        );
    });
}
const cartButton = document.getElementById("cart-button");
const cartPanel = document.getElementById("cart-panel");
const cartClose = document.getElementById("cart-close");
function openCart() {
    if (!cartPanel) return;
    cartPanel.classList.add("is-open");
    cartPanel.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}
function closeCart() {
    if (!cartPanel) return;
    cartPanel.classList.remove("is-open");
    cartPanel.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}
if (cartButton) {
    cartButton.addEventListener("click", openCart);
}
if (cartClose) {
    cartClose.addEventListener("click", closeCart);
}
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeAuthModal();
        closeCart();
        if (navigation && menuButton) {
            navigation.classList.remove("is-open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.textContent = "☰";
        }
    }
});
function showFormMessage(form, message) {
    removeFormMessage(form);
    const messageElement = document.createElement("div");
    messageElement.className = form.id === "search-form"
        ? "form-message search-message"
        : "form-message";
    messageElement.textContent = message;
    messageElement.setAttribute("role", "status");
    if (form.id === "search-form") {
        form.insertAdjacentElement("afterend", messageElement);
    } else {
        form.appendChild(messageElement);
    }
}
function removeFormMessage(form) {
    const existingMessage = form.id === "search-form"
        ? form.nextElementSibling
        : form.querySelector(".form-message");
    if (
        existingMessage &&
        existingMessage.classList.contains("form-message")
    ) {
        existingMessage.remove();
    }
}
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const targetId = link.getAttribute("href");
        if (!targetId || targetId === "#") {
            event.preventDefault();
            return;
        }
        const target = document.querySelector(targetId);
        if (!target) {
            event.preventDefault();
        }
    });
});
console.log("Квест Хоум: интерфейс загружен.");