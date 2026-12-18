"use strict";
(function () {
    const quantityValue = document.getElementById("quantity-value");
    const quantityMinus = document.getElementById("quantity-minus");
    const quantityPlus = document.getElementById("quantity-plus");
    const addToCart = document.getElementById("add-to-cart");
    const purchaseMessage = document.getElementById("purchase-message");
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
                ".brig-ticket-info h2"
            );
            const priceElement = document.querySelector(".brig-price");
            const title = titleElement?.textContent.trim() || "";
            const priceText = priceElement?.textContent || "";
            const price = Number(
                priceText.replace(/\s/g, "").replace(",", ".").replace(/[^\d.]/g, "")
            );
            if (
                !title ||
                !Number.isFinite(price) ||
                price <= 0 ||
                /\[.*\]/.test(priceText)
            ) {
                if (purchaseMessage) {
                    purchaseMessage.textContent =
                        "Покупка пока недоступна: необходимо указать действительную стоимость квеста.";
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
                id: "brigantina-1989",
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
    const gameList = document.querySelector(".brig-game-list");
    if (gameList) {
        gameList.addEventListener("click", event => {
            const trigger = event.target.closest(".brig-game-trigger");
            if (!trigger || !gameList.contains(trigger)) return;
            const item = trigger.closest(".brig-game-item");
            const description = item?.querySelector(
                ".brig-game-description"
            );
            if (!description) return;
            const isOpen =
                trigger.getAttribute("aria-expanded") !== "true";
            item.classList.toggle("is-open", isOpen);
            description.hidden = !isOpen;
            trigger.setAttribute("aria-expanded", String(isOpen));
        });
    }
    updateQuantity();
    console.log("Квест «Бригантина»: страница загружена.");
})();