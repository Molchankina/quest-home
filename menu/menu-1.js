(function(){
    let quantity = 1;
    const quantityValue = document.getElementById("quantity-value");
    const quantityMinus = document.getElementById("quantity-minus");
    const quantityPlus = document.getElementById("quantity-plus");

    const addToCart = document.getElementById("add-to-cart");
    const purchaseMessage = document.getElementById("purchase-message");

    const cartButton = document.getElementById("cart-button");
    const cartContent = document.querySelector(".cart-content");

    // УМЕНЬШЕНИЕ КОЛИЧЕСТВА

    if (quantityMinus && quantityValue) {
        quantityMinus.addEventListener("click", () => {
            if (quantity > 1) {
                quantity--;

                quantityValue.textContent = quantity;
            }
        });
    }

    // УВЕЛИЧЕНИЕ КОЛИЧЕСТВА

    if (quantityPlus && quantityValue) {
        quantityPlus.addEventListener("click", () => {
            quantity++;

            quantityValue.textContent = quantity;
        });
    }

    // ДОБАВЛЕНИЕ В КОРЗИНУ

    if (addToCart && cartContent) {
        addToCart.addEventListener("click", () => {

            const productTitle = document.querySelector(
                ".brig-ticket-info h2"
            );

            const productName = productTitle
                ? productTitle.textContent.trim()
                : "Квест «Бригантина»";

            // Создаём содержимое корзины

            cartContent.replaceChildren();

            const cartItem = document.createElement("div");
            cartItem.className = "brig-cart-item";

            const cartItemTitle = document.createElement("strong");
            cartItemTitle.textContent = productName;

            const cartItemQuantity = document.createElement("p");
            cartItemQuantity.textContent =
                "Количество экземпляров: " + quantity;

            cartItem.appendChild(cartItemTitle);
            cartItem.appendChild(cartItemQuantity);

            cartContent.appendChild(cartItem);

            // Сообщение под кнопкой

            purchaseMessage.textContent =
                "Квест добавлен в корзину. Количество: " + quantity + ".";

            purchaseMessage.classList.add("is-active");

            // Открываем общую корзину сайта

            if (cartButton) {
                cartButton.click();
            }

        });
    }

    /* РАСКРЫТИЕ ЭТАПОВ ИГРЫ */

    const gameList = document.querySelector(".brig-game-list");
    if (gameList) {
        gameList.addEventListener("click", (event) => {
            const trigger = event.target.closest(".brig-game-trigger");
            if (!trigger || !gameList.contains(trigger)) return;
            const item = trigger.closest(".brig-game-item");
            const description = item.querySelector(".brig-game-description");
            if (!description) return;
            const isOpen = trigger.getAttribute("aria-expanded") !== "true";
            item.classList.toggle("is-open", isOpen);
            description.hidden = !isOpen;
            trigger.setAttribute("aria-expanded", String(isOpen));
        });
    }
    console.log("Квест «Бригантина»: страница загружена.");
})();