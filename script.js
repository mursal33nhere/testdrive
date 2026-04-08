// ========== CART STATE MANAGEMENT ==========
let cart = JSON.parse(localStorage.getItem('goDrinkeeCart')) || [];
let currentFlavor = 'green';
let currentPackage = 'single';
let currentQuantity = 1;
let currentPrice = 299;

// ========== DOM ELEMENTS ==========
const cartDrawer = document.querySelector('.cart-drawer');
const cartOverlay = document.querySelector('.cart-overlay');
const cartItems = document.querySelector('.cart-items');
const cartCount = document.querySelector('.cart-count');
const totalAmount = document.querySelector('.total-amount');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const pages = document.querySelectorAll('.page');
const checkoutTotal = document.querySelector('.checkout-total-amount');
const summaryItems = document.querySelector('.summary-items');

// ========== PAGE SWITCHING ==========
function switchPage(pageName) {
    pages.forEach(page => page.classList.remove('active'));
    
    if (pageName === 'home') {
        document.querySelector('.home-page').classList.add('active');
    } else if (pageName === 'product') {
        document.querySelector('.product-detail-page').classList.add('active');
    } else if (pageName === 'checkout') {
        document.querySelector('.checkout-page').classList.add('active');
        updateCheckoutSummary();
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
    mobileMenu.classList.remove('active');
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
    initFAQ();
    initTabs();
    initPackageSelector();
    initQuantitySelector();
    initNavigation();
    initMobileMenu();
    initCartEvents();
    initRevealAnimations();
});

// ========== NAVIGATION ==========
function initNavigation() {
    // Home navigation
    document.querySelectorAll('.nav-home, .mobile-home, .footer-home, .back-to-home').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            switchPage('home');
        });
    });
    
    // Products page navigation
    document.querySelectorAll('.go-to-products, .nav-products, .mobile-products, .footer-products').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            switchPage('home');
            setTimeout(() => {
                document.querySelector('.products-section').scrollIntoView({ behavior: 'smooth' });
            }, 100);
        });
    });
    
    // Checkout navigation
    document.querySelectorAll('.nav-checkout, .mobile-checkout, .footer-checkout, .go-to-checkout').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            if (cart.length === 0) {
                showNotification('Cart empty hai! Pehle kuch add karo 🧃', 'error');
                return;
            }
            switchPage('checkout');
        });
    });
    
    // View Product buttons
    document.querySelectorAll('.view-product').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const flavor = btn.dataset.flavor;
            currentFlavor = flavor;
            updateProductDetailPage(flavor);
            switchPage('product');
        });
    });
    
    // Product cards click
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', () => {
            const flavor = card.dataset.flavor;
            currentFlavor = flavor;
            updateProductDetailPage(flavor);
            switchPage('product');
        });
    });
    
    // Nav CTA button
    document.querySelector('.nav-cta').addEventListener('click', () => {
        switchPage('home');
        setTimeout(() => {
            document.querySelector('.products-section').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });
}

// ========== MOBILE MENU ==========
function initMobileMenu() {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
        mobileMenuBtn.innerHTML = mobileMenu.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    });
}

// ========== CART FUNCTIONS ==========
function initCartEvents() {
    document.querySelector('.cart-icon-btn').addEventListener('click', openCart);
    document.querySelector('.close-cart').addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    
    document.querySelector('.checkout-btn').addEventListener('click', () => {
        if (cart.length > 0) {
            closeCart();
            switchPage('checkout');
        } else {
            showNotification('Cart empty hai!', 'error');
        }
    });
    
    document.querySelector('.add-to-cart-btn').addEventListener('click', addToCartFromDetail);
}

function openCart() {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function addToCart(flavor, name, price, quantity) {
    const existingItem = cart.find(item => item.flavor === flavor && item.package === currentPackage);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: Date.now() + Math.random(),
            flavor,
            name,
            price,
            package: currentPackage,
            quantity
        });
    }
    
    localStorage.setItem('goDrinkeeCart', JSON.stringify(cart));
    updateCartUI();
    showNotification(`${name} added to cart! 🧃`);
}

function addToCartFromDetail() {
    const flavorNameElement = document.querySelector('.detail-flavor-name');
    const flavorName = flavorNameElement ? flavorNameElement.textContent.trim() : 'Tropical Breeze';
    const packageOption = document.querySelector('.package-option.active');
    const price = parseInt(packageOption.dataset.price);
    const quantity = parseInt(document.querySelector('.qty-input').value);
    
    addToCart(currentFlavor, flavorName, price, quantity);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('goDrinkeeCart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartItemQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity = Math.max(1, item.quantity + change);
        localStorage.setItem('goDrinkeeCart', JSON.stringify(cart));
        updateCartUI();
    }
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        cartDrawer.classList.add('empty');
        cartItems.innerHTML = '';
        totalAmount.textContent = 'Rs. 0';
        return;
    }
    
    cartDrawer.classList.remove('empty');
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">Rs. ${item.price}</div>
                <div class="cart-item-quantity">
                    <button class="cart-qty-btn" onclick="updateCartItemQuantity(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button class="cart-qty-btn" onclick="updateCartItemQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalAmount.textContent = `Rs. ${total}`;
}

// ========== CHECKOUT ==========
function updateCheckoutSummary() {
    if (!summaryItems) return;
    
    if (cart.length === 0) {
        summaryItems.innerHTML = '<p style="color: var(--text-secondary);">Cart empty hai</p>';
        if (checkoutTotal) checkoutTotal.textContent = 'Rs. 0';
        return;
    }
    
    summaryItems.innerHTML = cart.map(item => `
        <div class="summary-item">
            <span>${item.name} × ${item.quantity}</span>
            <span>Rs. ${item.price * item.quantity}</span>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (checkoutTotal) checkoutTotal.textContent = `Rs. ${total}`;
}

// Checkout form submission
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('fullName').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;
        
        if (!name || !phone || !address) {
            showNotification('Please fill all fields!', 'error');
            return;
        }
        
        if (cart.length === 0) {
            showNotification('Cart empty hai!', 'error');
            return;
        }
        
        let orderMsg = `*GO DRINKEE Order*\n\n`;
        orderMsg += `*Customer:* ${name}\n`;
        orderMsg += `*Phone:* ${phone}\n`;
        orderMsg += `*Address:* ${address}\n\n`;
        orderMsg += `*Order Details:*\n`;
        
        cart.forEach(item => {
            orderMsg += `- ${item.name} × ${item.quantity} = Rs. ${item.price * item.quantity}\n`;
        });
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        orderMsg += `\n*Total: Rs. ${total}*`;
        
        const whatsappNumber = '919876543210';
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderMsg)}`;
        
        showNotification('Order placed! Redirecting to WhatsApp...');
        
        setTimeout(() => {
            window.open(whatsappUrl, '_blank');
            cart = [];
            localStorage.setItem('goDrinkeeCart', JSON.stringify(cart));
            updateCartUI();
            switchPage('home');
        }, 1500);
    });
}

// WhatsApp order button
const whatsappBtn = document.getElementById('whatsappOrder');
if (whatsappBtn) {
    whatsappBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
            showNotification('Cart empty hai!', 'error');
            return;
        }
        
        let orderMsg = `*GO DRINKEE Order*\n\n`;
        cart.forEach(item => {
            orderMsg += `- ${item.name} × ${item.quantity} = Rs. ${item.price * item.quantity}\n`;
        });
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        orderMsg += `\n*Total: Rs. ${total}*`;
        
        const whatsappNumber = '919876543210';
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderMsg)}`;
        window.open(whatsappUrl, '_blank');
    });
}

// ========== PRODUCT DETAIL PAGE ==========
function updateProductDetailPage(flavor) {
    const flavorData = {
        green: {
            name: 'Tropical <span>Breeze</span>',
            desc: 'Escape to paradise with this refreshing tropical blend. Pineapple and coconut notes that\'ll make you feel like you\'re on vacation.',
            price: 299,
            badge: '🔥 Best Seller',
            canClass: 'green-detail-can'
        },
        red: {
            name: 'Berry <span>Blast</span>',
            desc: 'Bold mixed berry flavor with antioxidant boost. Perfect for active lifestyle and post-workout recovery.',
            price: 299,
            badge: '💪 Performance',
            canClass: 'red-detail-can'
        },
        yellow: {
            name: 'Citrus <span>Zing</span>',
            desc: 'Tangy lemon-lime punch packed with Vitamin C. Your daily hydration essential for that extra zing!',
            price: 299,
            badge: '☀️ Daily Boost',
            canClass: 'yellow-detail-can'
        }
    };
    
    const data = flavorData[flavor];
    if (!data) return;
    
    document.querySelector('.detail-flavor-name').innerHTML = data.name;
    document.querySelector('.detail-flavor-desc').textContent = data.desc;
    document.querySelector('.detail-flavor-badge').textContent = data.badge;
    
    const detailCan = document.querySelector('.detail-can');
    detailCan.className = `detail-can ${data.canClass} floating`;
    
    document.querySelector('.current-price').textContent = `Rs. ${data.price}`;
    currentPrice = data.price;
    
    document.querySelector('.add-to-cart-btn').dataset.flavor = flavor;
    document.querySelector('.add-to-cart-btn').dataset.name = data.name.replace(/<[^>]*>/g, '');
}

function initPackageSelector() {
    document.querySelectorAll('.package-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.package-option').forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            
            const price = parseInt(option.dataset.price);
            currentPackage = option.dataset.package;
            currentPrice = price;
            document.querySelector('.current-price').textContent = `Rs. ${price}`;
        });
    });
}

function initQuantitySelector() {
    const qtyInput = document.querySelector('.qty-input');
    const minusBtn = document.querySelector('.qty-btn.minus');
    const plusBtn = document.querySelector('.qty-btn.plus');
    
    if (minusBtn) {
        minusBtn.addEventListener('click', () => {
            let val = parseInt(qtyInput.value);
            if (val > 1) {
                qtyInput.value = val - 1;
                currentQuantity = val - 1;
            }
        });
    }
    
    if (plusBtn) {
        plusBtn.addEventListener('click', () => {
            let val = parseInt(qtyInput.value);
            if (val < 10) {
                qtyInput.value = val + 1;
                currentQuantity = val + 1;
            }
        });
    }
}

// ========== FAQ ACCORDION ==========
function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.closest('.faq-item');
            faqItem.classList.toggle('active');
        });
    });
}

// ========== TABS ==========
function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabContainer = btn.closest('.product-tabs');
            if (!tabContainer) return;
            
            const tabName = btn.dataset.tab;
            
            tabContainer.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            tabContainer.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(tabName).classList.add('active');
        });
    });
}

// ========== SCROLL REVEAL ANIMATIONS ==========
function initRevealAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    
    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });
}

// ========== NOTIFICATION ==========
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Make cart functions globally available
window.removeFromCart = removeFromCart;
window.updateCartItemQuantity = updateCartItemQuantity;