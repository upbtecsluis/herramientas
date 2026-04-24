// ==========================================
// CARRITO DE COMPRAS
// ==========================================
let carrito = [];

document.addEventListener('click', function(e) {
    const boton = e.target.closest('.btn-secondary');
    if (!boton) return;
    
    const productoCard = boton.closest('.producto-card');
    if (!productoCard) return;
    
    const nombre = productoCard.dataset.nombre;
    const precio = parseInt(productoCard.dataset.precio);
    const imagen = productoCard.dataset.imagen;
    const id = productoCard.dataset.id;

    const producto = {
        id: id,
        nombre: nombre,
        precio: precio,
        imagen: imagen,
        cantidad: 1
    };

    const productoExistente = carrito.find(item => item.nombre === nombre);
    
    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push(producto);
    }

    mostrarNotificacion(nombre + ' agregado al carrito!');
    actualizarCarritoUI();
    guardarCarrito();
});

// ==========================================
// MENÚ HAMBURGUESA
// ==========================================
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Cerrar menú al hacer click en un link
const navItems = document.querySelectorAll('.nav-links a');
navItems.forEach(item => {
    item.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// ==========================================
// SCROLL SUAVE (ya incluido en CSS con scroll-behavior: smooth)
// ==========================================

// ==========================================
// ANIMACIÓN AL HACER SCROLL
// ==========================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observar todas las tarjetas de productos
const productCards = document.querySelectorAll('.producto-card');
productCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// Observar tarjetas de categorías
const categoryCards = document.querySelectorAll('.categoria-card');
categoryCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// Observar tarjetas de envío
const shippingCards = document.querySelectorAll('.envio-card');
shippingCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// ==========================================
// CARRITO DE COMPRAS
// ==========================================

const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartBadge = document.getElementById('cartBadge');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const verFacturaBtn = document.getElementById('verFacturaBtn');

const invoiceOverlay = document.getElementById('invoiceOverlay');
const invoiceModal = document.getElementById('invoiceModal');
const invoiceClose = document.getElementById('invoiceClose');
const invoiceCerrar = document.getElementById('invoiceCerrar');
const invoicePdf = document.getElementById('invoicePdf');

function abrirCarrito() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
}

function cerrarCarrito() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
}

cartBtn.addEventListener('click', abrirCarrito);
cartClose.addEventListener('click', cerrarCarrito);
cartOverlay.addEventListener('click', cerrarCarrito);

function actualizarCarritoUI() {
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    cartBadge.textContent = totalItems;

    const totalPrecio = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    cartTotal.textContent = `Bs ${totalPrecio.toLocaleString('es-VE')}`;

    if (carrito.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Tu carrito está vacío</p>';
        checkoutBtn.disabled = true;
        checkoutBtn.style.opacity = '0.5';
        return;
    }

    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';

    cartItems.innerHTML = carrito.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.imagen}" alt="${item.nombre}">
            </div>
            <div class="cart-item-details">
                <h4>${item.nombre}</h4>
                <p class="cart-item-price">Bs ${item.precio.toLocaleString('es-VE')}</p>
                <div class="cart-item-quantity">
                    <button onclick="cambiarCantidad(${index}, -1)">-</button>
                    <span>${item.cantidad}</span>
                    <button onclick="cambiarCantidad(${index}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="eliminarProducto(${index})">🗑️</button>
        </div>
    `).join('');
}

window.cambiarCantidad = function(index, cambio) {
    carrito[index].cantidad += cambio;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }
    actualizarCarritoUI();
    guardarCarrito();
};

window.eliminarProducto = function(index) {
    carrito.splice(index, 1);
    actualizarCarritoUI();
    guardarCarrito();
};

function guardarCarrito() {
    localStorage.setItem('carritoBoutiqueLili', JSON.stringify(carrito));
}

function cargarCarrito() {
    const guardando = localStorage.getItem('carritoBoutiqueLili');
    if (guardando) {
        carrito = JSON.parse(guardando);
        actualizarCarritoUI();
    }
}

checkoutBtn.addEventListener('click', () => {
    if (carrito.length > 0) {
        generarFacturaPDF();
        cerrarCarrito();
    }
});

verFacturaBtn.addEventListener('click', () => {
    if (carrito.length > 0) {
        generarFactura();
    } else {
        alert('Tu carrito está vacío');
    }
});

let facturaActual = { items: [], subtotal: 0, iva: 0, total: 0 };

function generarFactura() {
    const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const iva = subtotal * 0.16;
    const total = subtotal + iva;
    const now = new Date();
    const numFactura = 'FAC-' + Date.now().toString().slice(-8);
    
    facturaActual = {
        numFactura: numFactura,
        fecha: now.toLocaleDateString('es-VE'),
        items: [...carrito],
        subtotal: subtotal,
        iva: iva,
        total: total
    };
    
    document.getElementById('invoiceFecha').textContent = facturaActual.fecha;
    document.getElementById('invoiceNum').textContent = numFactura;
    document.getElementById('invoiceSubtotal').textContent = 'Bs ' + subtotal.toLocaleString('es-VE');
    document.getElementById('invoiceIVA').textContent = 'Bs ' + iva.toLocaleString('es-VE');
    document.getElementById('invoiceTotal').textContent = 'Bs ' + total.toLocaleString('es-VE');
    
    document.getElementById('invoiceBody').innerHTML = carrito.map(item => `
        <tr>
            <td>${item.nombre}</td>
            <td>${item.cantidad}</td>
            <td>Bs ${item.precio.toLocaleString('es-VE')}</td>
            <td>Bs ${(item.precio * item.cantidad).toLocaleString('es-VE')}</td>
        </tr>
    `).join('');
    
    invoiceOverlay.classList.add('active');
}

function generarFacturaPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const f = {
        numFactura: 'FAC-' + Date.now().toString().slice(-8),
        fecha: new Date().toLocaleDateString('es-VE'),
        items: [...carrito],
        subtotal: 0,
        iva: 0,
        total: 0
    };
    f.subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    f.iva = f.subtotal * 0.16;
    f.total = f.subtotal + f.iva;
    
    doc.setFontSize(20);
    doc.setTextColor(30, 58, 138);
    doc.text('BOUTIQUE LILI', 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('RIF: J-12345678-9', 105, 27, { align: 'center' });
    doc.text('Fecha: ' + f.fecha, 105, 33, { align: 'center' });
    doc.text('N° Factura: ' + f.numFactura, 105, 39, { align: 'center' });
    
    doc.setDrawColor(30, 58, 138);
    doc.line(20, 45, 190, 45);
    
    let y = 55;
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.setFont(undefined, 'bold');
    doc.text('Producto', 20, y);
    doc.text('Cant.', 130, y);
    doc.text('Total', 170, y);
    
    y += 8;
    doc.setFont(undefined, 'normal');
    
    f.items.forEach((item) => {
        const nombreCorto = item.nombre.length > 30 ? item.nombre.substring(0, 30) + '...' : item.nombre;
        doc.text(nombreCorto, 20, y);
        doc.text(item.cantidad.toString(), 130, y);
        doc.text('Bs ' + (item.precio * item.cantidad).toLocaleString('es-VE'), 170, y);
        y += 10;
    });
    
    doc.line(20, y, 190, y);
    y += 10;
    
    doc.setFont(undefined, 'bold');
    doc.text('Subtotal:', 140, y);
    doc.text('Bs ' + f.subtotal.toLocaleString('es-VE'), 175, y);
    
    y += 7;
    doc.text('IVA (16%):', 140, y);
    doc.text('Bs ' + f.iva.toLocaleString('es-VE'), 175, y);
    
    y += 10;
    doc.setFontSize(13);
    doc.setTextColor(30, 58, 138);
    doc.text('TOTAL:', 140, y);
    doc.text('Bs ' + f.total.toLocaleString('es-VE'), 175, y);
    
    y += 20;
    doc.setFontSize(11);
    doc.text('¡Gracias por su compra!', 105, y, { align: 'center' });
    
    doc.save('factura-' + f.numFactura + '.pdf');
    
    alert('¡Gracias por su compra! Total: Bs ' + f.total.toLocaleString('es-VE'));
    
    carrito = [];
    actualizarCarritoUI();
    guardarCarrito();
}

invoiceClose.addEventListener('click', cerrarModalFactura);
invoiceCerrar.addEventListener('click', cerrarModalFactura);
invoiceOverlay.addEventListener('click', function(e) {
    if (e.target === invoiceOverlay) {
        cerrarModalFactura();
    }
});

function cerrarModalFactura() {
    invoiceOverlay.classList.remove('active');
}

invoicePdf.addEventListener('click', function() {
    const f = facturaActual;
    if (!f || !f.items || f.items.length === 0) {
        alert('No hay datos de factura');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.setTextColor(30, 58, 138);
    doc.text('BOUTIQUE LILI', 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('RIF: J-12345678-9', 105, 27, { align: 'center' });
    doc.text('Fecha: ' + f.fecha, 105, 33, { align: 'center' });
    doc.text('N° Factura: ' + f.numFactura, 105, 39, { align: 'center' });
    
    doc.setDrawColor(30, 58, 138);
    doc.line(20, 45, 190, 45);
    
    let y = 55;
    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.setFont(undefined, 'bold');
    doc.text('Producto', 20, y);
    doc.text('Cant.', 130, y);
    doc.text('Total', 170, y);
    
    y += 8;
    doc.setFont(undefined, 'normal');
    
    f.items.forEach(function(item) {
        const nombreCorto = item.nombre.length > 30 ? item.nombre.substring(0, 30) + '...' : item.nombre;
        doc.text(nombreCorto, 20, y);
        doc.text(item.cantidad.toString(), 130, y);
        doc.text('Bs ' + (item.precio * item.cantidad).toLocaleString('es-VE'), 170, y);
        y += 10;
    });
    
    doc.line(20, y, 190, y);
    y += 10;
    
    doc.setFont(undefined, 'bold');
    doc.text('Subtotal:', 140, y);
    doc.text('Bs ' + f.subtotal.toLocaleString('es-VE'), 175, y);
    
    y += 7;
    doc.text('IVA (16%):', 140, y);
    doc.text('Bs ' + f.iva.toLocaleString('es-VE'), 175, y);
    
    y += 10;
    doc.setFontSize(13);
    doc.setTextColor(30, 58, 138);
    doc.text('TOTAL:', 140, y);
    doc.text('Bs ' + f.total.toLocaleString('es-VE'), 175, y);
    
    y += 20;
    doc.setFontSize(11);
    doc.text('¡Gracias por su compra!', 105, y, { align: 'center' });
    
    doc.save('factura-' + f.numFactura + '.pdf');
    
    cerrarModalFactura();
});

// ==========================================
// NOTIFICACIONES
// ==========================================
function mostrarNotificacion(mensaje) {
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
        z-index: 2000;
        animation: slideInNotif 0.3s ease-out;
        font-weight: 500;
    `;
    
    notif.textContent = mensaje;
    document.body.appendChild(notif);

    // Agregar estilos de animación
    if (!document.querySelector('style[data-notif]')) {
        const style = document.createElement('style');
        style.setAttribute('data-notif', 'true');
        style.textContent = `
            @keyframes slideInNotif {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        notif.style.animation = 'slideInNotif 0.3s ease-out reverse';
        setTimeout(() => {
            notif.remove();
        }, 300);
    }, 2000);
}

// ==========================================
// CONTADOR DE ITEMS EN NAVEGACIÓN (Opcional)
// ==========================================
function actualizarContadorCarrito() {
    let contador = carrito.reduce((total, item) => total + item.cantidad, 0);
    console.log(`Total de items en carrito: ${contador}`);
    return contador;
}

// ==========================================
// CERRAR MENÚ AL HACER SCROLL
// ==========================================
window.addEventListener('scroll', () => {
    if (navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
    }
});

cargarCarrito();

console.log('✅ Script de Boutique Lili cargado correctamente');
