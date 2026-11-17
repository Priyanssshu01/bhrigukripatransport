/* ==========================================================================
   Bhrigu Kripa Transport - Main Interactive JS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // 0. Theme Toggle (Day/Night Mode)
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const savedTheme = localStorage.getItem('theme');
    
    // Default is Light theme (day). If dark theme is saved, apply it.
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
    
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            
            // Save selection to localStorage
            if (document.body.classList.contains('dark-theme')) {
                localStorage.setItem('theme', 'dark');
            } else {
                localStorage.setItem('theme', 'light');
            }
        });
    }

    // 1. Sticky Header scroll effect
    const header = document.querySelector('.main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Mobile Nav Hamburger Toggle
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburgerBtn.addEventListener('click', () => {
        hamburgerBtn.classList.toggle('open');
        navMenu.classList.toggle('open');
    });

    // Close menu when clicking nav link (especially on mobile)
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburgerBtn.classList.remove('open');
            navMenu.classList.remove('open');
        });
    });

    // 3. Active Nav Link on scroll (Scrollspy)
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.scrollY + 100; // Offset for sticky header

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // 4. Fleet Tabs switcher
    const fleetTabs = document.querySelectorAll('.fleet-tab-btn');
    const fleetPanes = document.querySelectorAll('.fleet-content-pane');

    fleetTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetFleet = tab.getAttribute('data-fleet');
            
            // Toggle tabs
            fleetTabs.forEach(btn => btn.classList.remove('active'));
            tab.classList.add('active');
            
            // Toggle content panes
            fleetPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === `fleet-${targetFleet}`) {
                    pane.classList.add('active');
                }
            });
        });
    });

    // 5. Booking Form Slider & Vehicle recommender
    const weightSlider = document.getElementById('cargoWeight');
    const weightDisplay = document.getElementById('weightDisplay');
    const vehicleField = document.getElementById('suggestedVehicle');

    const updateVehicleSuggestion = (weight) => {
        weightDisplay.textContent = `${weight} MT`;
        
        let suggestion = '';
        if (weight >= 4 && weight <= 10) {
            suggestion = 'Light Commercial (4 MT - 10 MT)';
        } else if (weight > 10 && weight <= 25) {
            suggestion = 'Medium & Heavy (10 MT - 25 MT)';
        } else {
            suggestion = 'Heavy Trailers & Special (25 MT - 100 MT)';
        }
        vehicleField.value = suggestion;
    };

    if (weightSlider) {
        weightSlider.addEventListener('input', (e) => {
            updateVehicleSuggestion(e.target.value);
        });
    }

    // Connect Fleet Section buttons directly to quote form
    const selectFleetButtons = document.querySelectorAll('.select-fleet-btn');
    selectFleetButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const weightVal = btn.getAttribute('data-weight');
            if (weightSlider) {
                weightSlider.value = weightVal;
                updateVehicleSuggestion(weightVal);
            }
            
            // Smoothly scroll to contact section
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
                // Highlight the form momentarily
                const formCard = document.querySelector('.contact-form-container');
                formCard.style.boxShadow = '0 0 25px rgba(255, 107, 0, 0.4)';
                setTimeout(() => {
                    formCard.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.3)';
                }, 1500);
            }
        });
    });

    // 6. Form Submission -> WhatsApp Link Builder
    const bookingForm = document.getElementById('bookingForm');
    
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop standard form reload
            
            const name = document.getElementById('clientName').value.trim();
            const phone = document.getElementById('clientPhone').value.trim();
            const source = document.getElementById('sourceCity').value.trim();
            const destination = document.getElementById('destCity').value.trim();
            const weight = weightSlider.value;
            const vehicle = vehicleField.value;
            const description = document.getElementById('cargoDescription').value.trim();
            
            // Validate required fields
            if (!name || !phone || !source || !destination) {
                alert('Please fill out all required fields.');
                return;
            }

            // Validate DPDP Act 2023 Required Service Consent
            const serviceConsent = document.getElementById('dpdpServiceConsent');
            if (serviceConsent && !serviceConsent.checked) {
                alert('Please provide consent for logistics quote processing under the DPDP Act, 2023 to proceed.');
                serviceConsent.focus();
                return;
            }

            // Capture Marketing Ads Preference Choice (Opt-In vs Opt-Out)
            const marketingConsent = document.getElementById('dpdpMarketingConsent');
            const marketingAccepted = marketingConsent && marketingConsent.checked;

            // Build WhatsApp message
            let waMessage = `*Bhrigu Kripa Transport - Quote Inquiry*\n\n`;
            waMessage += `*Client Name:* ${name}\n`;
            waMessage += `*Contact Phone:* ${phone}\n`;
            waMessage += `*Loading Location:* ${source}\n`;
            waMessage += `*Destination:* ${destination}\n`;
            waMessage += `*Weight:* ${weight} MT\n`;
            waMessage += `*Suggested Fleet:* ${vehicle}\n`;
            if (description) {
                waMessage += `*Details/Description:* ${description}\n`;
            }
            waMessage += `\n*--- DPDP Act, 2023 Consent Record ---*\n`;
            waMessage += `*Data Processing Consent:* Granted (Transport Quote & Dispatch)\n`;
            waMessage += `*Marketing Ads Preference:* ${marketingAccepted ? 'OPTED IN (Promotions & Updates Allowed)' : 'OPTED OUT (No Marketing Ads/Messages)'}\n`;
            waMessage += `\n_Submitted via Bhrigu Kripa Transport website._`;

            // Encode message for URL
            const encodedMessage = encodeURIComponent(waMessage);
            const waNumber = '919128195216'; // Target number: +91 9128195216
            
            // Construct the final API URL
            const waURL = `https://wa.me/${waNumber}?text=${encodedMessage}`;
            
            // Open in new tab
            window.open(waURL, '_blank');
        });
    }

    // 7. Simple Fade-In Scroll Animation for Cards/Sections
    const revealElements = document.querySelectorAll('.service-card, .stat-box, .pillar-card, .zone-card');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    revealElements.forEach(el => {
        // Set initial transition styles
        el.style.opacity = '0';
        el.style.transform = 'translateY(25px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        revealObserver.observe(el);
    });

    // 8. DPDP Act 2023 Modal & Floating Consent Banner
    const dpdpModal = document.getElementById('dpdpModal');
    const closeDpdpModalBtn = document.getElementById('closeDpdpModalBtn');
    const acknowledgeDpdpBtn = document.getElementById('acknowledgeDpdpBtn');
    const dpdpModalBackdrop = document.getElementById('dpdpModalBackdrop');
    const openDpdpModalBtns = document.querySelectorAll('.open-dpdp-modal-btn');
    const dpdpBanner = document.getElementById('dpdpBanner');
    const bannerAcceptBtn = document.getElementById('bannerAcceptBtn');

    const openModal = () => {
        if (dpdpModal) {
            dpdpModal.classList.add('active');
            dpdpModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }
    };

    const closeModal = () => {
        if (dpdpModal) {
            dpdpModal.classList.remove('active');
            dpdpModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    };

    openDpdpModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal();
        });
    });

    if (closeDpdpModalBtn) closeDpdpModalBtn.addEventListener('click', closeModal);
    if (dpdpModalBackdrop) dpdpModalBackdrop.addEventListener('click', closeModal);
    if (acknowledgeDpdpBtn) {
        acknowledgeDpdpBtn.addEventListener('click', () => {
            closeModal();
            dismissBanner();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && dpdpModal && dpdpModal.classList.contains('active')) {
            closeModal();
        }
    });

    // Floating Banner Dismissal & Persistence
    const dismissBanner = () => {
        if (dpdpBanner) {
            dpdpBanner.classList.remove('visible');
            dpdpBanner.classList.add('dismissed');
            localStorage.setItem('dpdpConsentDismissed', 'true');
        }
    };

    if (bannerAcceptBtn) {
        bannerAcceptBtn.addEventListener('click', dismissBanner);
    }

    // Show floating banner if not previously dismissed
    if (dpdpBanner && localStorage.getItem('dpdpConsentDismissed') !== 'true') {
        setTimeout(() => {
            dpdpBanner.classList.add('visible');
        }, 1000);
    }
});
