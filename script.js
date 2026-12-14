const productsContainer = document.getElementById("products");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const resultsCount = document.getElementById("results-count");
const cartCount = document.getElementById("cart-count");

const popup = document.getElementById("popup");
const popupImg = document.getElementById("popup-img");
const popupTitle = document.getElementById("popup-title");
const popupDesc = document.getElementById("popup-desc");
const popupCategory = document.getElementById("popup-category");
const popupRating = document.getElementById("popup-rating");
const popupPrice = document.getElementById("popup-price");
const popupAddButton = document.getElementById("popup-add");
const closeButton = document.querySelector(".close");

let allProducts = [];
let selectedProduct = null;
let cartItems = 0;

const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

// Load the products once. Search and category filters work on this list.
async function loadProducts() {
    productsContainer.innerHTML = '<p class="message">Loading products...</p>';

    try {
        const response = await fetch("https://dummyjson.com/products?limit=0");

        if (!response.ok) {
            throw new Error("Could not get products");
        }

        const data = await response.json();
        allProducts = data.products || [];

        if (allProducts.length === 0) {
            showMessage("No products are available right now.");
            return;
        }

        loadCategories();
        filterProducts();
    } catch (error) {
        showMessage("Sorry, products could not be loaded. Please check your internet connection and try again.");
        resultsCount.textContent = "Products unavailable";
        console.error(error);
    }
}

// Add category names from the API instead of maintaining a fixed list.
function loadCategories() {
    const categories = [...new Set(allProducts.map(product => product.category))]
        .filter(Boolean)
        .sort();

    categorySelect.innerHTML = '<option value="all">All categories</option>';

    categories.forEach(categoryName => {
        const option = document.createElement("option");
        option.value = categoryName;
        option.textContent = categoryName
            .split("-")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
        categorySelect.appendChild(option);
    });
}

function filterProducts() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedCategory = categorySelect.value;

    const filteredProducts = allProducts.filter(product => {
        const matchesSearch =
            product.title.toLowerCase().includes(searchText) ||
            (product.description || "").toLowerCase().includes(searchText) ||
            (product.brand || "").toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" || product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);
}

function displayProducts(products) {
    productsContainer.replaceChildren();
    resultsCount.textContent = `${products.length} product${products.length === 1 ? "" : "s"} found`;

    if (products.length === 0) {
        showMessage("No products found. Try another search.");
        return;
    }

    products.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.thumbnail || "";
        image.alt = product.title;
        image.loading = "lazy";
        image.addEventListener("error", () => {
            image.src = "https://placehold.co/600x450?text=No+Image";
        }, { once: true });

        const details = document.createElement("div");
        details.className = "card-content";

        const categoryText = document.createElement("p");
        categoryText.className = "product-category";
        categoryText.textContent = (product.category || "Product").replaceAll("-", " ");

        const title = document.createElement("h2");
        title.textContent = product.title;

        const description = document.createElement("p");
        description.className = "description";
        description.textContent = product.description || "No description available.";

        const bottomRow = document.createElement("div");
        bottomRow.className = "card-bottom";

        const price = document.createElement("span");
        price.className = "price";
        price.textContent = currency.format(product.price);

        const viewButton = document.createElement("button");
        viewButton.className = "view-button";
        viewButton.type = "button";
        viewButton.textContent = "View details";
        viewButton.addEventListener("click", () => openPopup(product));

        bottomRow.append(price, viewButton);
        details.append(categoryText, title, description, bottomRow);
        card.append(image, details);
        productsContainer.appendChild(card);
    });
}

function showMessage(message) {
    productsContainer.replaceChildren();
    const messageElement = document.createElement("p");
    messageElement.className = "message";
    messageElement.textContent = message;
    productsContainer.appendChild(messageElement);
}

function openPopup(product) {
    selectedProduct = product;
    popupImg.src = product.images && product.images.length
        ? product.images[0]
        : product.thumbnail;
    popupImg.alt = product.title;
    popupTitle.textContent = product.title;
    popupDesc.textContent = product.description || "No description available.";
    popupCategory.textContent = (product.category || "Product").replaceAll("-", " ");
    popupRating.textContent = `★ ${product.rating ?? "N/A"} · ${product.stock ?? 0} in stock`;
    popupPrice.textContent = currency.format(product.price);

    popup.classList.add("show");
    popup.setAttribute("aria-hidden", "false");
    closeButton.focus();
}

function closePopup() {
    popup.classList.remove("show");
    popup.setAttribute("aria-hidden", "true");
    selectedProduct = null;
}

function addToCart() {
    if (!selectedProduct) return;

    cartItems += 1;
    cartCount.textContent = cartItems;
    popupAddButton.textContent = "Added!";
    window.setTimeout(() => {
        popupAddButton.textContent = "Add to cart";
    }, 900);
}

searchInput.addEventListener("input", filterProducts);
categorySelect.addEventListener("change", filterProducts);
closeButton.addEventListener("click", closePopup);
popupAddButton.addEventListener("click", addToCart);

popup.addEventListener("click", event => {
    if (event.target === popup) {
        closePopup();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && popup.classList.contains("show")) {
        closePopup();
    }
});

loadProducts();
