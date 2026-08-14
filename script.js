// ===== PRODUCT DATA =====
const products = [
    { id: 1, name: "Studio Pro Headphones", category: "electronics", price: 299.99, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format", badge: "New" },
    { id: 2, name: "Horizon Smart Watch", category: "electronics", price: 449.99, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format", badge: "Bestseller" },
    { id: 3, name: "Apex Backpack", category: "fashion", price: 89.99, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format" },
    { id: 4, name: "Velocity Running Shoes", category: "fashion", price: 159.99, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format" },
    { id: 5, name: "Barista Pro Coffee Maker", category: "home", price: 249.99, image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&auto=format", badge: "Eco" },
    { id: 6, name: "Aviator Sunglasses", category: "fashion", price: 129.99, image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&auto=format" },
    { id: 7, name: "Capsule Mini Speaker", category: "electronics", price: 79.99, image: "https://images.unsplash.com/photo-1589003077984-894e133dabab?w=400&auto=format" },
    { id: 8, name: "Zen Desk Lamp", category: "home", price: 69.99, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&auto=format" }
];

// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('luxura_cart')) || [];
let currentFilter = 'all';

// ===== DOM REFS =====
const productGrid = document.getElementById('productGrid');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.querySelector('.cart-overlay');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');

// ===== CURSOR GLOW =====
const cursor = document.querySelector('.cursor-glow');
document.addEventListener('mousemove', (e) => {
    if (cursor) {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    }
});

// ===== SCROLL HEADER =====
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (header) {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
});

// ===== STATS ANIMATION =====
const stats = document.querySelectorAll('.stat-number');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = parseFloat(entry.target.dataset.target);
            animateNumber(entry.target, target);
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });
stats.forEach(stat => observer.observe(stat));

function animateNumber(el, target) {
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            el.textContent = target + (target === 4.9 ? '' : '+');
            clearInterval(timer);
        } else {
            el.textContent = target === 4.9 ? current.toFixed(1) : Math.floor(current);
        }
    }, 20);
}

// ===== RENDER PRODUCTS =====
function renderProducts(filter = 'all') {
    if (!productGrid) return;
    
    const filtered = filter === 'all' 
        ? products 
        : products.filter(p => p.category === filter);
    
    productGrid.innerHTML = filtered.map(p => `
        <div class="product-card" data-id="${p.id}" onclick="quickAdd(${p.id})">
            <div class="image-wrapper">
                <img src="${p.image}" alt="${p.name}" loading="lazy" />
                ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
                <button class="quick-add" onclick="event.stopPropagation(); quickAdd(${p.id})" aria-label="Add to Bag">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
            <div class="product-info">
                <span class="product-category">${p.category}</span>
                <h3>${p.name}</h3>
                <span class="product-price">$${p.price.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

// ===== FILTER BUTTONS =====
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderProducts(currentFilter);
    });
});

// ===== CART FUNCTIONS =====
function quickAdd(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    addToCart(product);
    
    const card = document.querySelector(`.product-card[data-id="${productId}"] .quick-add`);
    if (card) {
        card.innerHTML = '<i class="fas fa-check"></i>';
        card.style.background = '#10B981';
        setTimeout(() => {
            card.innerHTML = '<i class="fas fa-plus"></i>';
            card.style.background = '';
        }, 1200);
    }
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
    saveCart();
    showToast(`${product.name} added to bag ✨`);
}

function removeFromCart(productId) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    if (item.quantity > 1) {
        item.quantity -= 1;
    } else {
        cart = cart.filter(i => i.id !== productId);
    }
    updateCartUI();
    saveCart();
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
    if (cartCount) cartCount.textContent = totalItems;

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <p>Your bag is empty</p>
                <span>Start exploring our collection</span>
            </div>
        `;
        if (cartTotal) cartTotal.textContent = '$0.00';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" />
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span class="item-price">$${item.price.toFixed(2)}</span>
            </div>
            <div class="cart-item-controls">
                <button onclick="removeFromCart(${item.id})" aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>
                <span>${item.quantity}</span>
                <button onclick="quickAdd(${item.id})" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)}`;
}

function saveCart() {
    localStorage.setItem('luxura_cart', JSON.stringify(cart));
}

// ===== TOGGLE CART =====
function toggleCart() {
    if (cartSidebar && cartOverlay) {
        cartSidebar.classList.toggle('open');
        cartOverlay.classList.toggle('active');
        document.body.style.overflow = cartSidebar.classList.contains('open') ? 'hidden' : '';
    }
}

// ===== CHECKOUT MODAL CONTROLS =====
function toggleCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) {
        modal.classList.toggle('active');
        if (modal.classList.contains('active')) {
            modal.style.display = 'flex';
        } else {
            modal.style.display = 'none';
        }
    }
}

function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) {
        modal.classList.remove('active');
        modal.style.display = 'none';
    }
}

function checkout() {
    if (cart.length === 0) {
        showToast('Your bag is empty!');
        return;
    }

    // Compute Total Amount para sa Modal
    const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    const checkoutTotalEl = document.getElementById('checkoutTotalAmount');
    if (checkoutTotalEl) {
        checkoutTotalEl.textContent = `$${total.toFixed(2)}`;
    }

    // Isira ang Cart Sidebar
    if (cartSidebar && cartSidebar.classList.contains('open')) {
        toggleCart();
    }

    // Ablihan ang Checkout Modal
    toggleCheckoutModal();
}

function handlePlaceOrder(e) {
    e.preventDefault();

    const name = document.getElementById('checkoutName').value;

    // Isira ang Modal
    closeCheckoutModal();

    // Clear Cart ug Form
    cart = [];
    saveCart();
    updateCartUI();
    document.getElementById('checkoutForm').reset();

    // Notification Toast
    showToast(`Thank you, ${name}! Your order has been placed successfully 🎉`);
}

// ===== SEARCH MODAL CONTROLS =====
function toggleSearch() {
    const modal = document.getElementById('searchModal');
    if (modal) {
        modal.classList.toggle('active');
        if(modal.classList.contains('active')) {
            const input = document.getElementById('searchInput');
            if(input) {
                input.value = '';
                input.focus();
                handleSearch('');
            }
        }
    }
}

function handleSearch(query) {
    const resultsContainer = document.getElementById('searchResults');
    if (!resultsContainer) return;
    
    if (!query.trim()) {
        resultsContainer.innerHTML = '<p class="search-hint">Start typing to find products...</p>';
        return;
    }
    
    const match = products.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) || 
        p.category.toLowerCase().includes(query.toLowerCase())
    );
    
    if (match.length === 0) {
        resultsContainer.innerHTML = '<p class="search-hint">No products found matching your search.</p>';
        return;
    }
    
    resultsContainer.innerHTML = match.map(p => `
        <div class="search-result-item" onclick="quickAdd(${p.id}); toggleSearch();">
            <img src="${p.image}" alt="${p.name}" />
            <div>
                <h4>${p.name}</h4>
                <span>$${p.price.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

// ===== ACCOUNT MODAL CONTROLS =====
function toggleAccount() {
    const accountModal = document.getElementById('accountModal');
    if (accountModal) accountModal.classList.toggle('active');
}

function handleAuth(e) {
    e.preventDefault();
    const email = document.getElementById('authEmail').value;
    showToast(`Welcome back, ${email.split('@')[0]}! ✨`);
    toggleAccount();
    document.getElementById('authForm').reset();
}

// ===== MISC BUTTON ACTIONS =====
function playStoryVideo(e) {
    e.preventDefault();
    showToast('Playing LUXURA brand cinematic overview... 🎬');
}

function handleSocialClick(e, platform) {
    e.preventDefault();
    showToast(`Opening LUXURA official ${platform} page 🔗`);
}

// ===== TOAST NOTIFICATION =====
function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;background:#1A1A24;padding:16px 24px;border-radius:16px;border:1px solid rgba(139,92,246,0.2);box-shadow:0 20px 60px rgba(0,0,0,0.6);backdrop-filter:blur(20px);">
            <i class="fas fa-check-circle" style="color:#10B981;font-size:1.2rem;"></i>
            <span style="color:#E8E8F0;">${message}</span>
        </div>
    `;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        z-index: 99999;
        opacity: 0;
        transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    `;
    document.body.appendChild(toast);
    
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// ===== NEWSLETTER =====
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('newsletterInput');
        if (input && input.value) {
            showToast(`Welcome to the LUXURA circle! 🎉`);
            input.value = '';
        }
    });
}

// ===== HAMBURGER =====
function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    if (navLinks) navLinks.classList.toggle('open');
}

// ===== INIT =====
renderProducts();
updateCartUI();

// Close menu on link click (mobile)
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        const navLinks = document.getElementById('navLinks');
        if (navLinks) navLinks.classList.remove('open');
    });
});

// Close modals / drawer with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (cartSidebar && cartSidebar.classList.contains('open')) toggleCart();
        const searchModal = document.getElementById('searchModal');
        if (searchModal && searchModal.classList.contains('active')) toggleSearch();
        const accountModal = document.getElementById('accountModal');
        if (accountModal && accountModal.classList.contains('active')) toggleAccount();
        const checkoutModal = document.getElementById('checkoutModal');
        if (checkoutModal && checkoutModal.classList.contains('active')) closeCheckoutModal();
    }
});

// ===== SMOOTH SCROLL FOR NAV LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if(href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});