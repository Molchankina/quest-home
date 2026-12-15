(function () {
    "use strict";
    let quantity = 1;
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
    const cartButton = document.getElementById(
        "cart-button"
    );
    const cartContent = document.querySelector(
        ".cart-content"
    );
    // УМЕНЬШЕНИЕ КОЛИЧЕСТВА
    if (quantityMinus && quantityValue) {
        quantityMinus.addEventListener("click", function () {
            if (quantity > 1) {
                quantity--;
                quantityValue.textContent = quantity;
            }
        });
    }
    // УВЕЛИЧЕНИЕ КОЛИЧЕСТВА
    if (quantityPlus && quantityValue) {
        quantityPlus.addEventListener("click", function () {
            quantity++;
            quantityValue.textContent = quantity;
        });
    }
    // ДОБАВЛЕНИЕ В КОРЗИНУ
    if (addToCart && cartContent) {
        addToCart.addEventListener("click", function () {
            const productTitle = document.querySelector(
                ".gift-ticket-info h2"
            );
            const productPrice = document.querySelector(
                ".gift-price"
            );
            const productName = productTitle
                ? productTitle.textContent.trim()
                : "Подарочный квест";
            const productCost = productPrice
                ? productPrice.textContent.trim()
                : "990 ₽";
            // Создаём элемент товара
            const cartItem = document.createElement("div");
            cartItem.className = "gift-cart-item";
            const cartItemTitle = document.createElement("strong");
            cartItemTitle.textContent = productName;
            const cartItemPrice = document.createElement("p");
            cartItemPrice.textContent =
                "Стоимость: " + productCost;
            const cartItemQuantity = document.createElement("p");
            cartItemQuantity.textContent =
                "Количество экземпляров: " + quantity;
            cartItem.appendChild(cartItemTitle);
            cartItem.appendChild(cartItemPrice);
            cartItem.appendChild(cartItemQuantity);
            // Добавляем товар в корзину
            cartContent.replaceChildren(cartItem);
            // Сообщение под кнопкой
            if (purchaseMessage) {
                purchaseMessage.textContent =
                    "Квест добавлен в корзину. Количество: " +
                    quantity +
                    ".";
                purchaseMessage.classList.add("is-active");
            }
            // Открываем общую корзину
            if (cartButton) {
                cartButton.click();
            }
        });
    }
    console.log("Подарочный квест: страница загружена.");
})();
