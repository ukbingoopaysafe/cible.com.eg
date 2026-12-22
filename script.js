// ========================================
// Cible Real Estate — Landing Page Scripts
// ========================================

document.addEventListener('DOMContentLoaded', () => {

    // --- Seamless hero-video loop: crossfade into a second player before the first ends ---
    const heroVideos = Array.from(document.querySelectorAll('.hero-bg'));
    if (heroVideos.length === 2) {
        let activeVideo = heroVideos.find(video => video.classList.contains('is-active')) || heroVideos[0];
        let nextVideo = heroVideos.find(video => video !== activeVideo);
        let transitionStarted = false;
        const initialVideo = activeVideo;
        const revealInitialFrame = () => initialVideo.classList.add('is-active');

        initialVideo.addEventListener('playing', revealInitialFrame, { once: true });
        if (initialVideo.readyState >= 2 && !initialVideo.paused) revealInitialFrame();

        const startNextVideo = async () => {
            if (transitionStarted || !Number.isFinite(activeVideo.duration)) return;
            transitionStarted = true;
            nextVideo.currentTime = 0;
            try {
                await nextVideo.play();
                nextVideo.classList.add('is-active');
                activeVideo.classList.remove('is-active');

                window.setTimeout(() => {
                    activeVideo.pause();
                    activeVideo.currentTime = 0;
                    [activeVideo, nextVideo] = [nextVideo, activeVideo];
                    transitionStarted = false;
                }, 950);
            } catch (error) {
                // Keep the current player visible if the browser cannot start the standby player.
                transitionStarted = false;
            }
        };

        heroVideos.forEach(video => {
            video.addEventListener('timeupdate', () => {
                if (video === activeVideo && activeVideo.duration - activeVideo.currentTime <= 1.4) {
                    startNextVideo();
                }
            });
            video.addEventListener('ended', () => {
                if (video === activeVideo && !transitionStarted) {
                    activeVideo.currentTime = 0;
                    activeVideo.play().catch(() => {});
                }
            });
        });
    }

    // --- Navbar scroll effect ---
    const navbar = document.querySelector('.navbar');
    const handleNavScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', handleNavScroll);
    handleNavScroll();

    // --- Mobile menu ---
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    const setMenuOpen = (isOpen) => {
        menuToggle.classList.toggle('active', isOpen);
        navLinks.classList.toggle('open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    menuToggle.addEventListener('click', () => {
        setMenuOpen(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });

    // --- Scroll-reveal ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- Active nav link on scroll ---
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

    const updateActiveNav = () => {
        const scrollPos = window.scrollY + 120;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollPos >= top && scrollPos < top + height) {
                navItems.forEach(a => a.classList.remove('active'));
                const activeLink = document.querySelector(`.nav-links a[href="#${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', updateActiveNav);

    // --- Stagger reveal children ---
    document.querySelectorAll('.stagger-children').forEach(parent => {
        const children = parent.children;
        const staggerObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                Array.from(children).forEach((child, i) => {
                    child.style.setProperty('--reveal-delay', `${i * 75}ms`);
                    requestAnimationFrame(() => child.classList.add('active'));
                });
                staggerObserver.unobserve(parent);
            }
        }, { threshold: 0.1 });
        staggerObserver.observe(parent);
    });

    // --- Conversion event tracking (GA4 / GTM / Meta CAPI via dataLayer) ---
    const trackEvent = (eventName, params = {}) => {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, params);
        }
    };

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href') || '';
        const section = link.closest('section, nav, footer');
        const location = section?.id || section?.tagName.toLowerCase() || 'page';

        if (href.startsWith('https://wa.me/')) {
            trackEvent('whatsapp_click', { link_location: location });
        } else if (href.startsWith('https://whatsapp.com/channel/')) {
            trackEvent('whatsapp_channel_click', { link_location: location });
        } else if (href.startsWith('tel:')) {
            trackEvent('phone_click', { link_location: location });
        }
    });

    // --- Structured WhatsApp inquiry builder ---
    const inquiryForm = document.getElementById('whatsapp-inquiry-form');
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const purpose = document.getElementById('inq-purpose')?.value || '';
            const area = document.getElementById('inq-area')?.value || '';
            const type = document.getElementById('inq-type')?.value || '';
            const name = document.getElementById('inq-name')?.value.trim() || '';
            const notes = document.getElementById('inq-notes')?.value.trim() || '';

            trackEvent('generate_lead', {
                lead_source: 'whatsapp_inquiry_form',
                purpose,
                area,
                unit_type: type
            });

            const lines = [
                'أهلاً سيبل العقارية، أرغب في ترشيح وحدات مناسبة:',
                `• نوع الطلب: ${purpose}`,
                `• المنطقة المفضلة: ${area}`,
                `• نوع الوحدة: ${type}`
            ];
            if (name) lines.push(`• الاسم: ${name}`);
            if (notes) lines.push(`• ملاحظات: ${notes}`);

            const url = `https://wa.me/201111550300?text=${encodeURIComponent(lines.join('\n'))}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        });
    }
});
