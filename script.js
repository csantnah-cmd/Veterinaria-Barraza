document.addEventListener('DOMContentLoaded', () => {
    
    // Inicializar iconos de Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // ================= NAVBAR STICKY & SCROLL EFFECT =================
    const navbar = document.querySelector('.navbar-container');
    const navLinksList = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        // Sticky Header effect
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active Link on Scroll (Scrollspy)
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinksList.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === currentSection) {
                link.classList.add('active');
            }
        });
    });

    // ================= MOBILE NAVIGATION MENU =================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        // Cambiar icono de menu a X
        const icon = mobileMenuBtn.querySelector('i');
        if (navLinks.classList.contains('open')) {
            icon.setAttribute('data-lucide', 'x');
        } else {
            icon.setAttribute('data-lucide', 'menu');
        }
        lucide.createIcons();
    });

    // Close mobile menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            const icon = mobileMenuBtn.querySelector('i');
            icon.setAttribute('data-lucide', 'menu');
            lucide.createIcons();
        });
    });


    // ================= E-COMMERCE: CAR RITO DE COMPRAS =================
    let cart = [];
    const cartOverlay = document.getElementById('cartOverlay');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartTrigger = document.getElementById('cartTrigger');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCountBadge = document.getElementById('cartCount');
    const cartSubtotalEl = document.getElementById('cartSubtotal');
    const cartTotalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const deliveryRadioGroup = document.getElementsByName('deliveryMethod');
    const closeCartActionBtn = document.querySelector('.close-cart-btn-action');

    // Toggle Cart Sidebar
    function openCart() {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('active');
    }

    function closeCart() {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('active');
    }

    cartTrigger.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    if (closeCartActionBtn) {
        closeCartActionBtn.addEventListener('click', closeCart);
    }

    // Add item to cart
    const addCartButtons = document.querySelectorAll('.btn-add-cart');
    addCartButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            
            addItemToCart(id, name, price);
            openCart();
        });
    });

    function addItemToCart(id, name, price) {
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({ id, name, price, qty: 1 });
        }
        
        updateCartUI();
    }

    function updateCartUI() {
        // Count total items
        const totalItemsCount = cart.reduce((total, item) => total + item.qty, 0);
        cartCountBadge.textContent = totalItemsCount;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="cart-empty-message">
                    <i data-lucide="shopping-bag" class="empty-cart-icon"></i>
                    <p>Tu carrito está vacío.</p>
                    <a href="#tienda" class="btn btn-primary close-cart-btn-action">Ver productos</a>
                </div>
            `;
            const newCloseAction = cartItemsContainer.querySelector('.close-cart-btn-action');
            if (newCloseAction) {
                newCloseAction.addEventListener('click', closeCart);
            }
            
            document.getElementById('cartFooter').style.display = 'none';
        } else {
            document.getElementById('cartFooter').style.display = 'block';
            cartItemsContainer.innerHTML = '';
            
            cart.forEach(item => {
                const itemHTML = `
                    <div class="cart-item">
                        <div class="cart-item-info">
                            <h4>${item.name}</h4>
                            <span class="cart-item-price">$${formatNumber(item.price)}</span>
                            <div class="cart-item-qty">
                                <button class="qty-btn dec-btn" data-id="${item.id}">-</button>
                                <span class="qty-val">${item.qty}</span>
                                <button class="qty-btn inc-btn" data-id="${item.id}">+</button>
                            </div>
                        </div>
                        <button class="btn-remove-item" data-id="${item.id}">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                `;
                cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
            });

            // Listeners for quantity adjust & remove
            cartItemsContainer.querySelectorAll('.dec-btn').forEach(btn => {
                btn.addEventListener('click', () => adjustQty(btn.getAttribute('data-id'), -1));
            });
            cartItemsContainer.querySelectorAll('.inc-btn').forEach(btn => {
                btn.addEventListener('click', () => adjustQty(btn.getAttribute('data-id'), 1));
            });
            cartItemsContainer.querySelectorAll('.btn-remove-item').forEach(btn => {
                btn.addEventListener('click', () => removeItem(btn.getAttribute('data-id')));
            });
        }
        
        calculateTotals();
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    function adjustQty(id, change) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.qty += change;
            if (item.qty <= 0) {
                removeItem(id);
            } else {
                updateCartUI();
            }
        }
    }

    function removeItem(id) {
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
    }

    const deliveryDetailsForm = document.getElementById('deliveryDetailsForm');

    function calculateTotals() {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        
        let deliveryCost = 0;
        const selectedDelivery = Array.from(deliveryRadioGroup).find(radio => radio.checked).value;
        if (selectedDelivery === 'envio') {
            deliveryCost = 3000;
            if (deliveryDetailsForm) deliveryDetailsForm.style.display = 'flex';
        } else {
            if (deliveryDetailsForm) deliveryDetailsForm.style.display = 'none';
        }

        const total = subtotal + deliveryCost;

        cartSubtotalEl.textContent = `$${formatNumber(subtotal)}`;
        cartTotalEl.textContent = `$${formatNumber(total)}`;
    }

    // Delivery selection changes total
    Array.from(deliveryRadioGroup).forEach(radio => {
        radio.addEventListener('change', calculateTotals);
    });

    // Checkout Sim
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return;
        
        const selectedDelivery = Array.from(deliveryRadioGroup).find(radio => radio.checked).value;
        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0) + (selectedDelivery === 'envio' ? 3000 : 0);
        
        let alertMessage = `🛒 ¡Proceso de compra simulado con éxito!\n\nDetalle:\n- Cantidad de productos: ${cart.reduce((sum, item) => sum + item.qty, 0)}\n- Total: $${formatNumber(total)}\n- Método: `;
        
        if (selectedDelivery === 'retiro') {
            alertMessage += `Retiro en Clínica (Gratis)\n\nEl retiro se realiza de lunes a sábado en Antofagasta 457, Ovalle.`;
        } else {
            // Validar campos de envío
            const address = document.getElementById('shippingAddress').value.trim();
            const recipient = document.getElementById('shippingRecipient').value.trim();
            const phone = document.getElementById('shippingPhone').value.trim();
            
            if (!address || !recipient || !phone) {
                alert('⚠️ Por favor, completa todos los campos de despacho (dirección, destinatario y teléfono) para continuar.');
                return;
            }
            
            alertMessage += `Despacho a Domicilio (+$3.000)\n\nDatos de Envío:\n📍 Dirección: ${address}\n👤 Destinatario: ${recipient}\n📞 Teléfono: ${phone}\n\nEl despacho se programará dentro del radio urbano de Ovalle.`;
        }
        
        alertMessage += `\n\nEn un entorno real, aquí se abriría la pasarela de pago Transbank/Webpay.`;
        
        alert(alertMessage);
        
        // Limpiar carrito y campos
        cart = [];
        const addressInput = document.getElementById('shippingAddress');
        const recipientInput = document.getElementById('shippingRecipient');
        const phoneInput = document.getElementById('shippingPhone');
        if (addressInput) addressInput.value = '';
        if (recipientInput) recipientInput.value = '';
        if (phoneInput) phoneInput.value = '';
        
        updateCartUI();
        closeCart();
    });

    // Formatting numbers
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }


    // ================= PRODUCT FILTERING =================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Toggle active class on buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const category = button.getAttribute('data-category');

            productCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                if (category === 'todos' || cardCat === category) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });


    // ================= MULTI-STEP BOOKING FORM =================
    const bookingForm = document.getElementById('bookingForm');
    const bookingDateInput = document.getElementById('bookingDate');
    const timeSlotsContainer = document.getElementById('timeSlotsContainer');
    const selectedTimeInput = document.getElementById('selectedTime');
    const toStep3Btn = document.getElementById('toStep3Btn');
    
    // Set minimum date to today (booking only for today or future dates)
    const today = new Date();
    const formattedToday = today.toISOString().split('T')[0];
    bookingDateInput.setAttribute('min', formattedToday);

    // Dynamic Time Slots Generator
    bookingDateInput.addEventListener('change', () => {
        const dateValue = bookingDateInput.value;
        if (!dateValue) {
            timeSlotsContainer.innerHTML = `<span class="no-date-msg">Selecciona una fecha primero.</span>`;
            return;
        }

        const selectedDate = new Date(dateValue);
        const dayOfWeek = selectedDate.getUTCDay(); // 0 = Domingo, 6 = Sábado
        
        if (dayOfWeek === 0) { // Domingo
            timeSlotsContainer.innerHTML = `<span class="no-date-msg" style="color: var(--danger)">La veterinaria está cerrada los domingos. Por favor selecciona otro día.</span>`;
            toStep3Btn.setAttribute('disabled', 'true');
            selectedTimeInput.value = '';
            return;
        }

        // Define slots based on day
        let slots = [];
        if (dayOfWeek === 6) { // Sábado: 9:00 - 14:00
            slots = ['09:00', '09:45', '10:30', '11:15', '12:00', '12:45', '13:30'];
        } else if (dayOfWeek === 5) { // Viernes: Continuado 9:00 - 18:00
            slots = ['09:00', '09:45', '10:30', '11:15', '12:00', '12:45', '13:30', '14:15', '15:00', '15:45', '16:30', '17:15'];
        } else { // Lunes a Jueves: 9:00 - 13:00 y 15:00 - 18:00
            slots = ['09:00', '09:45', '10:30', '11:15', '12:00', '15:00', '15:45', '16:30', '17:15'];
        }

        timeSlotsContainer.innerHTML = '';
        
        // Simular aleatoriamente algunos bloques ya reservados (40% de probabilidad)
        slots.forEach(slot => {
            const isBooked = Math.random() < 0.35;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'time-slot-btn';
            btn.textContent = slot;
            
            if (isBooked) {
                btn.classList.add('disabled');
                btn.setAttribute('title', 'Horario reservado');
            } else {
                btn.addEventListener('click', () => {
                    // Limpiar selección previa
                    timeSlotsContainer.querySelectorAll('.time-slot-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    
                    selectedTimeInput.value = slot;
                    toStep3Btn.removeAttribute('disabled');
                });
            }
            timeSlotsContainer.appendChild(btn);
        });
    });

    // Navigation between steps
    const nextStepButtons = document.querySelectorAll('.next-step-btn');
    const prevStepButtons = document.querySelectorAll('.prev-step-btn');

    nextStepButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const nextStep = btn.getAttribute('data-next');
            
            // Validar paso anterior
            if (nextStep === '2') {
                const service = document.getElementById('bookingService').value;
                if (!service) {
                    alert('Por favor selecciona un servicio clínico para continuar.');
                    return;
                }
            }
            if (nextStep === '3') {
                const date = bookingDateInput.value;
                const time = selectedTimeInput.value;
                if (!date || !time) {
                    alert('Por favor selecciona una fecha y una hora para tu cita.');
                    return;
                }
            }

            goToStep(nextStep);
        });
    });

    prevStepButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const prevStep = btn.getAttribute('data-prev');
            goToStep(prevStep);
        });
    });

    function goToStep(stepNum) {
        // Ocultar todos los contenidos de pasos
        document.querySelectorAll('.booking-step-content').forEach(content => {
            content.classList.remove('active');
        });
        // Desactivar indicadores
        document.querySelectorAll('.booking-progress .step').forEach(step => {
            step.classList.remove('active');
        });

        // Activar el actual
        document.getElementById(`step${stepNum}-content`).classList.add('active');
        document.getElementById(`step${stepNum}-indicator`).classList.add('active');

        // Marcar pasos previos como completados
        for (let i = 1; i < stepNum; i++) {
            document.getElementById(`step${i}-indicator`).classList.add('completed');
        }
        for (let i = stepNum; i <= 3; i++) {
            document.getElementById(`step${i}-indicator`).classList.remove('completed');
        }
    }

    // Modal de confirmación de reserva
    const successModal = document.getElementById('successModal');
    const successModalOverlay = document.getElementById('successModalOverlay');
    const closeModalBtn = document.getElementById('closeModalBtn');

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Obtener valores para el modal
        const serviceSelect = document.getElementById('bookingService');
        const serviceText = serviceSelect.options[serviceSelect.selectedIndex].text;
        const dateVal = bookingDateInput.value;
        const timeVal = selectedTimeInput.value;
        const petNameVal = document.getElementById('petName').value;
        const vetSelect = document.getElementById('bookingVet');
        const vetText = vetSelect.options[vetSelect.selectedIndex].text;

        // Formatear fecha para lectura amigable
        const dateObj = new Date(dateVal);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const readableDate = dateObj.toLocaleDateString('es-ES', options);

        // Llenar detalles del modal
        document.getElementById('modalPetName').textContent = petNameVal;
        document.getElementById('modalService').textContent = serviceText;
        document.getElementById('modalDateTime').textContent = `${readableDate} a las ${timeVal} hrs`;
        document.getElementById('modalVet').textContent = vetText;

        // Mostrar Modal
        successModal.classList.add('open');
        successModalOverlay.classList.add('active');
    });

    // Cerrar modal y resetear formulario
    closeModalBtn.addEventListener('click', () => {
        successModal.classList.remove('open');
        successModalOverlay.classList.remove('active');
        
        // Reset Form
        bookingForm.reset();
        selectedTimeInput.value = '';
        timeSlotsContainer.innerHTML = `<span class="no-date-msg">Selecciona una fecha primero.</span>`;
        toStep3Btn.setAttribute('disabled', 'true');
        
        // Volver al paso 1
        goToStep(1);
    });

    // Enlace rápido desde sección ecografía
    const selectEcoBtn = document.querySelector('.select-eco-btn');
    if (selectEcoBtn) {
        selectEcoBtn.addEventListener('click', () => {
            const serviceSelect = document.getElementById('bookingService');
            serviceSelect.value = 'ecografia';
            // Scroll a la sección
            document.getElementById('agendar').scrollIntoView({ behavior: 'smooth' });
        });
    }
});
