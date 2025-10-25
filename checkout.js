
const checkoutItems = document.getElementById('checkout-items');
const checkoutTotal = document.getElementById('checkout-total');
const checkoutForm = document.getElementById('checkout-form');
const cartCount = document.getElementById('cart-count');
const successModal = new bootstrap.Modal(document.getElementById('successModal'));

document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    renderCheckoutItems();
    
    checkoutForm.addEventListener('submit', handleCheckout);
});

function renderCheckoutItems() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    checkoutItems.innerHTML = '';
    
    let total = 0;
    
    cart.forEach(item => {
        const checkoutItem = createCheckoutItem(item);
        checkoutItems.appendChild(checkoutItem);
        total += item.price * item.quantity;
    });
    
    checkoutTotal.textContent = total.toFixed(2);
}

function createCheckoutItem(item) {
    const checkoutItem = document.createElement('div');
    checkoutItem.className = 'd-flex justify-content-between align-items-center mb-3';
    checkoutItem.innerHTML = `
        <div class="d-flex align-items-center">
            <img src="${item.image}" class="cart-item-image me-3" alt="${item.title}">
            <div>
                <h6 class="mb-0">${item.title}</h6>
                <small class="text-muted">Quantity: ${item.quantity}</small>
            </div>
        </div>
        <div>
            <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        </div>
    `;
    
    return checkoutItem;
}

function handleCheckout(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        payment: document.getElementById('payment').value
    };
    
    console.log('Order submitted:', formData);
    
    successModal.show();
    
    setTimeout(() => {
        localStorage.removeItem('cart');
        window.location.href = 'index.html';
    }, 3000);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}
