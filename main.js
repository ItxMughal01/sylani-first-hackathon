let allProducts = [];
let filteredProducts = [];
let categories = [];

const productsContainer = document.getElementById('products-container');
const categoryFilter = document.getElementById('category-filter');
const priceRange = document.getElementById('price-range');
const priceValue = document.getElementById('price-value');
const applyFiltersBtn = document.getElementById('apply-filters');
const loadingSpinner = document.getElementById('loading-spinner');
const cartCount = document.getElementById('cart-count');

document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    fetchProducts();
    
    priceRange.addEventListener('input', updatePriceValue);
    applyFiltersBtn.addEventListener('click', applyFilters);
});

async function fetchProducts() {
    try {
        loadingSpinner.style.display = 'block';
        const response = await fetch('https://fakestoreapi.com/products');
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        
        categories = [...new Set(allProducts.map(product => product.category))];
        populateCategoryFilter();
        
        renderProducts();
        loadingSpinner.style.display = 'none';
    } catch (error) {
        console.error('Error fetching products:', error);
        loadingSpinner.style.display = 'none';
        productsContainer.innerHTML = '<div class="col-12 text-center"><p>Failed to load products. Please try again later.</p></div>';
    }
}

function populateCategoryFilter() {
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categoryFilter.appendChild(option);
    });
}

function updatePriceValue() {
    const maxPrice = priceRange.value;
    priceValue.textContent = `0 - ${maxPrice}`;
}

function applyFilters() {
    const selectedCategory = categoryFilter.value;
    const maxPrice = parseFloat(priceRange.value);
    
    filteredProducts = allProducts.filter(product => {
        const categoryMatch = selectedCategory === 'all' || product.category === selectedCategory;
        const priceMatch = product.price <= maxPrice;
        return categoryMatch && priceMatch;
    });
    
    renderProducts();
}

function renderProducts() {
    productsContainer.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        productsContainer.innerHTML = '<div class="col-12 text-center"><p>No products found matching your criteria.</p></div>';
        return;
    }
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsContainer.appendChild(productCard);
    });
}

function createProductCard(product) {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4 mb-4';
    
    col.innerHTML = `
        <div class="card product-card h-100">
            <img src="${product.image}" class="card-img-top product-image" alt="${product.title}">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${product.title.length > 50 ? product.title.substring(0, 50) + '...' : product.title}</h5>
                <p class="card-text flex-grow-1">${product.description.length > 100 ? product.description.substring(0, 100) + '...' : product.description}</p>
                <div class="mt-auto">
                    <p class="card-text"><strong>$${product.price.toFixed(2)}</strong></p>
                    <div class="d-grid gap-2">
                        <button class="btn btn-primary add-to-cart" data-id="${product.id}">Add to Cart</button>
                        <button class="btn btn-outline-secondary view-details" data-id="${product.id}">View Details</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    col.querySelector('.add-to-cart').addEventListener('click', () => addToCart(product));
    col.querySelector('.view-details').addEventListener('click', () => showProductDetails(product));
    
    return col;
}

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();

    showToast(`${product.title} added to cart!`);
}

function showProductDetails(product) {
    const modalTitle = document.getElementById('productModalTitle');
    const modalBody = document.getElementById('productModalBody');
    
    modalTitle.textContent = product.title;
    modalBody.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <img src="${product.image}" class="img-fluid" alt="${product.title}">
            </div>
            <div class="col-md-6">
                <h4>$${product.price.toFixed(2)}</h4>
                <p>${product.description}</p>
                <p><strong>Category:</strong> ${product.category}</p>
                <p><strong>Rating:</strong> ${product.rating.rate} (${product.rating.count} reviews)</p>
                <button class="btn btn-primary add-to-cart-modal" data-id="${product.id}">Add to Cart</button>
            </div>
        </div>
    `;
    
    modalBody.querySelector('.add-to-cart-modal').addEventListener('click', () => {
        addToCart(product);
        const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
        modal.hide();
    });

    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}

function showToast(message) {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = 'toast align-items-center text-bg-success border-0';
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}
