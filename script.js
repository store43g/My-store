const SELLER_PHONE = "201014883574";

// المؤثر الصوتي (WAV)
const _cartClickSound = new Audio('sounds/click.wav');
function playPopSound() {
    try {
        _cartClickSound.currentTime = 0;
        _cartClickSound.play();
    } catch(e) {}
}

// --- نظام سلة المشتريات (Cart System) ---
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        countEl.innerText = totalQty;
    }
}

window.toggleCart = function() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
    if (sidebar.classList.contains('open')) {
        renderCart();
    }
}

window.addToCart = function(id, productName, price, sizeElementId, qtyElementId, btnElement) {
    const sizeSelect = document.getElementById(sizeElementId);
    const selectedSize = sizeSelect ? sizeSelect.options[sizeSelect.selectedIndex].value : 'Free Size';
    
    const qtyInput = document.getElementById(qtyElementId);
    const quantity = Math.max(1, qtyInput ? parseInt(qtyInput.value) : 1);
    
    const card = btnElement.closest('.product-card');
    const firstImage = card.querySelector('.image-slider img');
    const imageUrl = firstImage ? firstImage.src : '';

    const item = {
        id: id + '-' + selectedSize,
        name: productName,
        price: price,
        size: selectedSize,
        qty: quantity,
        image: imageUrl
    };

    // Check if item already in cart
    const existingIndex = cart.findIndex(i => i.id === item.id);
    if (existingIndex > -1) {
        cart[existingIndex].qty += quantity;
    } else {
        cart.push(item);
    }

    saveCart();
    playPopSound();
    
    // اهتزاز أيقونة السلة
    const cartIcon = document.querySelector('.floating-cart');
    if(cartIcon) {
        cartIcon.classList.add('shake');
        setTimeout(() => cartIcon.classList.remove('shake'), 500);
    }

    // تأثير علامة الصح على الزر
    const btn = button;
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="checkmark-anim">✔</span>`;
    btn.classList.add('btn-success-anim');
    setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.disabled = false;
        btn.classList.remove('btn-success-anim');
    }, 1800);
}

window.removeFromCart = function(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

function renderCart() {
    const itemsContainer = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total-price');
    
    itemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        itemsContainer.innerHTML = '<p style="text-align:center; color:#888; margin-top:20px;">السلة فارغة حالياً</p>';
        totalEl.innerText = '0 ج.م';
        return;
    }

    cart.forEach((item, index) => {
        total += item.price * item.qty;
        itemsContainer.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div style="font-size: 0.8rem; color:#888; margin-bottom:5px;">المقاس: ${item.size} | الكمية: ${item.qty}</div>
                    <div class="cart-item-price">${item.price * item.qty} ج.م</div>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${index})">🗑️</button>
            </div>
        `;
    });

    totalEl.innerText = total + ' ج.م';
}

window.checkoutWhatsApp = function() {
    if (cart.length === 0) {
        if (typeof Swal !== 'undefined') Swal.fire('السلة فارغة', 'الرجاء إضافة منتجات أولاً', 'info');
        return;
    }

    let message = `أهلاً بك، أريد تأكيد هذا الطلب:\n\n`;
    let total = 0;
    let firstImage = '';

    cart.forEach((item, index) => {
        message += `${index + 1}. ${item.name}\n`;
        message += `   المقاس: ${item.size}\n`;
        message += `   الكمية: ${item.qty}\n`;
        message += `   السعر: ${item.price * item.qty} ج.م\n\n`;
        total += item.price * item.qty;
        
        if (index === 0 && item.image) {
            firstImage = item.image; // Use first item's image for preview
        }
    });

    message += `الإجمالي الكلي: ${total} ج.م\n\n`;
    message += `شكراً لكم.\n\n`;
    
    // وضع الرابط في النهاية تماماً لتفعيل معاينة الصورة في الواتساب
    if (firstImage) {
        message += `رابط صورة المنتج:\n${firstImage}`;
    }

    const whatsappUrl = `https://wa.me/${SELLER_PHONE}?text=${encodeURIComponent(message)}`;
    
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: 'جاري تحويلك للواتساب...',
            text: 'سيتم فتح المحادثة لإرسال الطلب المجمع',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false
        }).then(() => {
            window.open(whatsappUrl, '_blank');
            cart = []; // Empty cart after sending
            saveCart();
            toggleCart();
        });
    } else {
        window.open(whatsappUrl, '_blank');
        cart = [];
        saveCart();
    }
}

// --- نظام المفضلة (Wishlist) ---
window.toggleWishlist = function(btn, id) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(itemId => itemId !== id);
        btn.classList.remove('active');
        btn.innerText = '🤍';
    } else {
        wishlist.push(id);
        btn.classList.add('active');
        btn.innerText = '❤️';
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

// --- وظائف الواجهة (UI) ---
window.changeQty = function(inputId, change, maxStock, priceId) {
    const input = document.getElementById(inputId);
    let qty = parseInt(input.value);
    qty += change;

    if (qty < 1) qty = 1;
    if (qty > maxStock) {
        qty = maxStock;
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'تنبيه 💡',
                text: 'الكمية المطلوبة أكبر من المتوفر في المخزن!',
                icon: 'info',
                confirmButtonColor: '#d8a7b1'
            });
        }
    }
    
    input.value = qty;

    const priceEl = document.getElementById(priceId);
    const basePrice = parseInt(priceEl.getAttribute('data-base-price'));
    priceEl.innerText = (basePrice * qty) + " ج.م";
}

window.filterProducts = function(category, btnElement) {
    const cards = document.querySelectorAll('.product-card');
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');

    cards.forEach(card => {
        if (category === 'الكل' || card.getAttribute('data-category') === category) {
            card.classList.remove('hidden');
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) scale(1)';
            }, 50);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.8)';
            setTimeout(() => card.classList.add('hidden'), 400);
        }
    });
}

window.toggleTheme = function() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

window.openLightbox = function(src) {
    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    img.src = src;
    lightbox.style.display = 'flex';
}

window.closeLightbox = function() {
    const lightbox = document.getElementById('lightbox');
    lightbox.style.display = 'none';
}

window.slideImage = function(btn, direction) {
    const slider = btn.parentElement.querySelector('.image-slider');
    const scrollAmount = slider.clientWidth;
    slider.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
}

// Initialization
window.onload = () => {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
    updateCartUI();
}