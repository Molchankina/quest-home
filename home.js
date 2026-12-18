const CART_STORAGE_KEY = "questHomeCart_v1";
function getAccountUrl() {
    const path = window.location.pathname;
    if (/\/(menu|gifts)\//i.test(path)) {
        return "../account.html";
    }
    return "account.html";
}
function readCart() {
    try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(parsed)) return [];

        return parsed.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.title === "string" &&
            Number.isFinite(Number(item.price)) &&
            Number(item.price) >= 0 &&
            Number.isFinite(Number(item.quantity)) &&
            Number(item.quantity) > 0
        );
    } catch (error) {
        console.error("Не удалось прочитать корзину:", error);
        return [];
    }
}
function saveCart(cart) {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        return true;
    } catch (error) {
        console.error("Не удалось сохранить корзину:", error);
        return false;
    }
}
function formatPrice(value) {
    return new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);
}
function parsePrice(value) {
    const normalized = String(value || "")
        .replace(/\s/g, "")
        .replace(",", ".")
        .replace(/[^\d.]/g, "");
    if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) {
        return null;
    }
    const price = Number(normalized);
    return Number.isFinite(price) && price > 0
        ? price
        : null;
}
const menuButton = document.getElementById("mobile-menu-button");
const navigation = document.getElementById("navigation");
function closeMobileMenu() {
    if (!menuButton || !navigation) return;
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Открыть меню");
    menuButton.textContent = "☰";
}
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
        link.addEventListener("click", closeMobileMenu);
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
    if (accountButtonLabel) {
        accountButtonLabel.textContent = session
            ? "Личный кабинет"
            : "Войти / Регистрация";
    }
}
function openAuthModal() {
    if (!authModal) return;
    authModal.classList.add("is-open");
    authModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const firstInput = authModal.querySelector("input:not([hidden])");
    if (firstInput) {
        window.setTimeout(() => firstInput.focus(), 50);
    }
}
function closeAuthModal() {
    if (!authModal) return;
    authModal.classList.remove("is-open");
    authModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}
document.querySelectorAll('[data-modal="auth-modal"]').forEach(button => {
    button.addEventListener("click", () => {
        if (currentSession) {
            window.location.href = getAccountUrl();
            return;
        }
        openAuthModal();
    });
});
if (accountButton) {
    accountButton.addEventListener("click", event => {
        if (currentSession) {
            event.preventDefault();
            window.location.href = getAccountUrl();
        }
    });
}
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
if (registrationSwitch && authForm) {
    registrationSwitch.addEventListener("click", () => {
        const heading = authModal?.querySelector(".modal-content h2");
        const submitButton = authForm.querySelector(
            'button[type="submit"]'
        );
        if (!heading || !submitButton) return;
        if (!authNameField || !authNameInput) {
            showFormMessage(
                authForm,
                "Форма регистрации на этой странице не настроена."
            );
            return;
        }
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
        const email = authEmailInput?.value.trim() || "";
        const password = authPasswordInput?.value || "";
        const supabase = window.supabaseClient;
        if (!supabase) {
            showFormMessage(
                authForm,
                "Нет подключения к Supabase. Проверьте подключение и настройки."
            );
            return;
        }
        if (!email || !password) {
            showFormMessage(authForm, "Заполните электронную почту и пароль.");
            return;
        }
        submitButton.disabled = true;
        removeFormMessage(authForm);
        try {
            if (authMode === "register") {
                const fullName = authNameInput?.value.trim() || "";
                if (fullName.length < 2) {
                    throw new Error(
                        "Введите имя длиной не менее двух символов."
                    );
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
                    window.location.replace(getAccountUrl());
                } else {
                    showFormMessage(
                        authForm,
                        "Регистрация выполнена. Проверьте почту и подтвердите электронный адрес."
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
                window.location.replace(getAccountUrl());
            }
        } catch (error) {
            showFormMessage(
                authForm,
                error.message || "Не удалось выполнить операцию. Попробуйте ещё раз."
            );
        } finally {
            submitButton.disabled = false;
        }
    });
}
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
        showFormMessage(
            searchForm,
            "Поиск по каталогу пока не подключён. Запрос «" +
            searchQuery +
            "» не отправлялся на сервер."
        );
    });
}
const cartButton = document.getElementById("cart-button");
const cartPanel = document.getElementById("cart-panel");
const cartClose = document.getElementById("cart-close");
const cartContent = document.querySelector(".cart-content");
let cart = readCart();
function openCart() {
    if (!cartPanel) return;
    renderCart();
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
function addQuestToCart(product) {
    if (
        !product ||
        typeof product.id !== "string" ||
        typeof product.title !== "string" ||
        !Number.isFinite(Number(product.price)) ||
        Number(product.price) <= 0
    ) {
        return {
            success: false,
            message: "Не удалось добавить товар: проверьте название и стоимость."
        };
    }
    const quantity = Math.max(
        1,
        Math.floor(Number(product.quantity) || 1)
    );
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            title: product.title.trim(),
            price: Number(product.price),
            quantity
        });
    }
    if (!saveCart(cart)) {
        cart = readCart();
        return {
            success: false,
            message: "Браузер не позволил сохранить корзину."
        };
    }
    renderCart();
    return {
        success: true,
        message: "Квест добавлен в корзину."
    };
}
window.addQuestToCart = addQuestToCart;
function updateCartItem(productId, change) {
    const item = cart.find(entry => entry.id === productId);
    if (!item) return;
    item.quantity += change;
    if (item.quantity <= 0) {
        cart = cart.filter(entry => entry.id !== productId);
    }
    saveCart(cart);
    renderCart();
}
function removeCartItem(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    renderCart();
}
function renderCart() {
    if (!cartContent) return;
    cartContent.replaceChildren();
    if (!cart.length) {
        const empty = document.createElement("p");
        empty.className = "cart-empty";
        empty.textContent = "Пока здесь ничего нет.";
        cartContent.appendChild(empty);
        return;
    }
    let total = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        const card = document.createElement("article");
        card.className = "cart-item";
        const title = document.createElement("strong");
        title.className = "cart-item-title";
        title.textContent = item.title;
        const price = document.createElement("p");
        price.className = "cart-item-price";
        price.textContent =
            formatPrice(item.price) + " × " + item.quantity;
        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        const minus = document.createElement("button");
        minus.type = "button";
        minus.textContent = "−";
        minus.setAttribute("aria-label", "Уменьшить количество");
        minus.dataset.cartAction = "minus";
        minus.dataset.productId = item.id;
        const count = document.createElement("span");
        count.textContent = String(item.quantity);
        const plus = document.createElement("button");
        plus.type = "button";
        plus.textContent = "+";
        plus.setAttribute("aria-label", "Увеличить количество");
        plus.dataset.cartAction = "plus";
        plus.dataset.productId = item.id;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "cart-item-remove";
        remove.textContent = "УДАЛИТЬ";
        remove.dataset.cartAction = "remove";
        remove.dataset.productId = item.id;
        controls.append(minus, count, plus, remove);
        card.append(title, price, controls);
        cartContent.appendChild(card);
    });
    const summary = document.createElement("div");
    summary.className = "cart-summary";
    const totalLabel = document.createElement("strong");
    totalLabel.textContent = "ИТОГО: " + formatPrice(total);
    const note = document.createElement("p");
    note.textContent =
        "Корзина сохраняется в этом браузере. Оформление и оплата заказа пока не подключены.";
    summary.append(totalLabel, note);
    cartContent.appendChild(summary);
}
if (cartContent) {
    cartContent.addEventListener("click", event => {
        const button = event.target.closest("[data-cart-action]");
        if (!button) return;
        const productId = button.dataset.productId;
        const action = button.dataset.cartAction;
        if (!productId) return;
        if (action === "minus") {
            updateCartItem(productId, -1);
        } else if (action === "plus") {
            updateCartItem(productId, 1);
        } else if (action === "remove") {
            removeCartItem(productId);
        }
    });
}
if (cartButton) {
    cartButton.addEventListener("click", openCart);
}
if (cartClose) {
    cartClose.addEventListener("click", closeCart);
}
renderCart();
function showFormMessage(form, message) {
    if (!form) return;
    removeFormMessage(form);
    const messageElement = document.createElement("div");
    messageElement.className =
        form.id === "search-form"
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
    if (!form) return;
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
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeAuthModal();
        closeCart();
        closeMobileMenu();
    }
});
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
console.log("Квест Хоум: общая логика загружена.");