"use strict";
(function () {
    const quantityValue = document.getElementById(
        "gift-quantity-value"
    );
    const quantityMinus = document.getElementById(
        "gift-quantity-minus"
    );
    const quantityPlus = document.getElementById(
        "gift-quantity-plus"
    );
    const addToCart = document.getElementById(
        "gift-add-to-cart"
    );
    const purchaseMessage = document.getElementById(
        "gift-purchase-message"
    );
    let quantity = 1;
    function updateQuantity() {
        if (quantityValue) {
            quantityValue.textContent = String(quantity);
        }
    }
    if (quantityMinus) {
        quantityMinus.addEventListener("click", () => {
            quantity = Math.max(1, quantity - 1);
            updateQuantity();
        });
    }
    if (quantityPlus) {
        quantityPlus.addEventListener("click", () => {
            quantity = Math.min(99, quantity + 1);
            updateQuantity();
        });
    }
    if (addToCart) {
        addToCart.addEventListener("click", () => {
            const titleElement = document.querySelector(
                ".gift-ticket-info h2"
            );
            const priceElement = document.querySelector(".gift-price");
            const title = titleElement?.textContent.trim() || "";
            const priceText = priceElement?.textContent || "";
            const price = Number(
                priceText
                    .replace(/\s/g, "")
                    .replace(",", ".")
                    .replace(/[^\d.]/g, "")
            );
            if (
                !title ||
                !Number.isFinite(price) ||
                price <= 0 ||
                /НАЗВАНИЕ КВЕСТА/i.test(title) ||
                /\[.*\]/.test(priceText)
            ) {
                if (purchaseMessage) {
                    purchaseMessage.textContent =
                        "Покупка пока недоступна: заполните название и стоимость квеста.";
                    purchaseMessage.classList.add("is-active");
                }
                return;
            }
            if (typeof window.addQuestToCart !== "function") {
                if (purchaseMessage) {
                    purchaseMessage.textContent =
                        "Не удалось загрузить корзину. Обновите страницу.";
                }
                return;
            }
            const result = window.addQuestToCart({
                id: "gift-quest-001",
                title,
                price,
                quantity
            });
            if (purchaseMessage) {
                purchaseMessage.textContent = result.message;
                purchaseMessage.classList.toggle("is-active", result.success);
            }
            if (result.success) {
                document.getElementById("cart-button")?.click();
            }
        });
    }
    updateQuantity();
    console.log("Подарочный квест: страница загружена.");
})();