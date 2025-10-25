
const cartContainer = document.getElementById('cart-container');
const emptyCartMessage = document.getElementById('empty-cart-message');
const cartSummary = document.getElementById('cart-summary');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');

document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    renderCart();
});

function renderCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        emptyCartMessage.style.display = 'block';
        cartSummary.style.display = 'none';
        return;
    }
    
    emptyCartMessage.style.display = 'none';
    cartSummary.style.display = 'block';
    
    cartContainer.innerHTML = '';
    
    let total = 0;
    
    cart.forEach(item => {
        const cartItem = createCartItem(item);
        cartContainer.appendChild(cartItem);
        total += item.price * item.quantity;
    });
    
    cartTotal.textContent = total.toFixed(2);
}

function createCartItem(item) {
    const cartItem = document.createElement('div');
    cartItem.className = 'card mb-3';
    cartItem.innerHTML = `
        <div class="card-body">
            <div class="row align-items-center">
                <div class="col-md-2">
                    <img src="${item.image}" class="cart-item-image" alt="${item.title}">
                </div>
                <div class="col-md-4 cart-item-details">
                    <h5 class="card-title">${item.title}</h5>
                </div>
                <div class="col-md-2">
                    <p class="card-text"><strong>$${item.price.toFixed(2)}</strong></p>
                </div>
                <div class="col-md-3 cart-item-controls">
                    <div class="quantity-controls">
                        <button class="btn btn-outline-secondary quantity-btn decrease-quantity" data-id="${item.id}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="btn btn-outline-secondary quantity-btn increase-quantity" data-id="${item.id}">+</button>
                    </div>
                </div>
                <div class="col-md-1">
                    <button class="btn btn-danger delete-item" data-id="${item.id}">
                        <i class="bi bi-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `;
    
    cartItem.querySelector('.decrease-quantity').addEventListener('click', () => updateQuantity(item.id, -1));
    cartItem.querySelector('.increase-quantity').addEventListener('click', () => updateQuantity(item.id, 1));
    cartItem.querySelector('.delete-item').addEventListener('click', () => removeFromCart(item.id));
    
    return cartItem;
}

function updateQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += change;
        
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        renderCart();
    }
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}
