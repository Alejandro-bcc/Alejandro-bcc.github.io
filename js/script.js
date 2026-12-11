(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    /* --------------------------------------------------
     * 1. MOBILE DRAWER & LANGUAGE DROPDOWN
     * -------------------------------------------------- */
    const header = document.querySelector('.header');
    const menuButton = document.querySelector('.menu-button');
    const mobileDrawer = document.querySelector('.mobile-drawer');
    const drawerBackdrop = document.querySelector('.drawer-backdrop');
    const drawerLinks = document.querySelectorAll('.mobile-drawer__link');

    const languageWrapper = document.querySelector('.header__language');
    const languageButton = document.querySelector('.language-button');

    const closeDrawer = () => {
        if (!mobileDrawer || !menuButton || !drawerBackdrop) return;
        mobileDrawer.classList.remove('active');
        drawerBackdrop.classList.remove('active');
        menuButton.classList.remove('active');
        menuButton.setAttribute('aria-expanded', 'false');
    };

    const toggleDrawer = () => {
        if (!mobileDrawer || !menuButton || !drawerBackdrop) return;
        const isOpen = mobileDrawer.classList.toggle('active');
        drawerBackdrop.classList.toggle('active', isOpen);
        menuButton.classList.toggle('active', isOpen);
        menuButton.setAttribute('aria-expanded', String(isOpen));
    };

    if (menuButton) {
        menuButton.addEventListener('click', (e) => {
            e.stopPropagation();
            closeLanguageMenu();
            toggleDrawer();
        });
    }

    if (drawerBackdrop) {
        drawerBackdrop.addEventListener('click', closeDrawer);
    }

    drawerLinks.forEach(link => {
        link.addEventListener('click', closeDrawer);
    });

    const closeLanguageMenu = () => {
        if (!languageWrapper || !languageButton) return;
        languageWrapper.classList.remove('active');
        languageButton.setAttribute('aria-expanded', 'false');
    };

    if (languageButton && languageWrapper) {
        languageButton.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = languageWrapper.classList.toggle('active');
            languageButton.setAttribute('aria-expanded', String(isOpen));
        });
    }

    document.addEventListener('click', (e) => {
        if (languageWrapper && !languageWrapper.contains(e.target)) {
            closeLanguageMenu();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeDrawer();
            closeLanguageMenu();
        }
    });

    /* --------------------------------------------------
     * 2. HEADER SCROLL STATE & ACTIVE SECTION SCROLL-SPY
     * -------------------------------------------------- */
    const navLinks = document.querySelectorAll('.nav__link, .mobile-drawer__link');
    const trackedSections = document.querySelectorAll('main section[id]');

    const updateHeaderScroll = () => {
        if (!header) return;
        header.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });

    const setActiveNav = (sectionId) => {
        const mappedId = sectionId === 'academic-experience' ? 'education' : sectionId;
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.toggle('is-active', href === `#${mappedId}`);
        });
    };

    if ('IntersectionObserver' in window && trackedSections.length) {
        const spyObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setActiveNav(entry.target.id);
                    }
                });
            },
            { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
        );
        trackedSections.forEach(sec => spyObserver.observe(sec));
    }

    /* --------------------------------------------------
     * 3. SKILLS ACCORDION
     * -------------------------------------------------- */
    const accordionHeaders = document.querySelectorAll('.accordion__header');

    accordionHeaders.forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.accordion__item');
            const isOpen = item.classList.toggle('active');
            btn.setAttribute('aria-expanded', String(isOpen));
        });
    });

    /* --------------------------------------------------
     * 4. HERO SEQUENTIAL TYPEWRITER (FLAT BLINKING CURSOR)
     * -------------------------------------------------- */
    const titleEl = document.querySelector('[data-typewriter="title"]');
    const subtitleEl = document.querySelector('[data-typewriter="subtitle"]');

    if (titleEl && subtitleEl) {
        const titleText = titleEl.textContent.trim();
        const subtitleText = subtitleEl.textContent.trim();

        const cursor = document.createElement('span');
        cursor.className = 'typewriter-cursor';
        cursor.setAttribute('aria-hidden', 'true');

        if (prefersReducedMotion) {
            cursor.classList.add('is-blinking');
            subtitleEl.after(cursor);
        } else {
            titleEl.textContent = '';
            subtitleEl.textContent = '';
            titleEl.after(cursor);

            const typeText = (el, text, speed, onDone) => {
                let i = 0;
                const step = () => {
                    if (i < text.length) {
                        el.textContent += text.charAt(i);
                        i += 1;
                        setTimeout(step, speed);
                    } else if (onDone) {
                        onDone();
                    }
                };
                step();
            };

            setTimeout(() => {
                typeText(titleEl, titleText, 92, () => {
                    setTimeout(() => {
                        subtitleEl.after(cursor);
                        typeText(subtitleEl, subtitleText, 82, () => {
                            cursor.classList.add('is-blinking');
                        });
                    }, 340);
                });
            }, 320);
        }
    }

    /* --------------------------------------------------
     * 5. SCROLL REVEAL & LANGUAGE BARS ANIMATION
     * -------------------------------------------------- */
    const revealTargets = document.querySelectorAll('[data-reveal]');

    if (!prefersReducedMotion && 'IntersectionObserver' in window && revealTargets.length) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
        );
        revealTargets.forEach(el => revealObserver.observe(el));
    } else {
        revealTargets.forEach(el => el.classList.add('is-visible'));
    }

    /* --------------------------------------------------
     * 6. MOUSE-FOLLOWING LIGHT HALO ON INTERACTIVE ELEMENTS
     * -------------------------------------------------- */
    if (isFinePointer && !prefersReducedMotion) {
        const haloElements = document.querySelectorAll(
            '.navbar-pill, .card--clickable, .accordion__item, .cv-button, .language-button, .menu-button, .hero__scroll'
        );

        haloElements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            }, { passive: true });
        });
    }

    /* --------------------------------------------------
     * 7. LAYERED STARFIELD CANVAS (MULTI-TONE DEPTH + SUBTLE PARALLAX)
     * -------------------------------------------------- */
    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };

    if (isFinePointer && !prefersReducedMotion) {
        document.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            mouse.active = false;
        });
    }

    const canvas = document.getElementById('bg-stars');

    if (canvas) {
        const ctx = canvas.getContext('2d');
        const WRAP_MARGIN = 40;
        const STAR_PALETTES = [
            // Soft whites (various cool/neutral tones)
            { rgb: '245, 247, 252', weight: 0.30 },
            { rgb: '226, 230, 238', weight: 0.25 },
            // Very pale blues
            { rgb: '206, 226, 255', weight: 0.16 },
            { rgb: '188, 214, 252', weight: 0.10 },
            // Very pale warm yellows
            { rgb: '255, 247, 218', weight: 0.11 },
            { rgb: '252, 238, 198', weight: 0.08 }
        ];

        const pickStarColor = () => {
            let r = Math.random();
            for (const entry of STAR_PALETTES) {
                r -= entry.weight;
                if (r <= 0) return entry.rgb;
            }
            return STAR_PALETTES[0].rgb;
        };

        let width = 0;
        let height = 0;
        let stars = [];
        let parallaxX = 0;
        let parallaxY = 0;

        const createStars = () => {
            const area = width * height;
            const count = Math.min(130, Math.max(52, Math.floor(area / 13500)));
            stars = Array.from({ length: count }, () => {
                const depth = 0.18 + Math.pow(Math.random(), 1.45) * 1.02;
                const radius = 0.45 + depth * 0.95;
                const baseAlpha = Math.min(0.82, 0.14 + depth * 0.44);
                return {
                    x: Math.random() * (width + WRAP_MARGIN * 2) - WRAP_MARGIN,
                    y: Math.random() * (height + WRAP_MARGIN * 2) - WRAP_MARGIN,
                    radius,
                    baseAlpha,
                    twinkleSpeed: Math.random() * 0.011 + 0.004,
                    twinkleOffset: Math.random() * Math.PI * 2,
                    vx: (Math.random() - 0.5) * (0.06 + depth * 0.1),
                    vy: (Math.random() - 0.5) * (0.06 + depth * 0.1),
                    depth,
                    rgb: pickStarColor()
                };
            });
        };

        const resizeCanvas = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            createStars();
        };

        const drawFrame = (time) => {
            ctx.clearRect(0, 0, width, height);

            if (isFinePointer && !prefersReducedMotion) {
                const targetX = mouse.active ? ((mouse.x / width) - 0.5) * -26 : 0;
                const targetY = mouse.active ? ((mouse.y / height) - 0.5) * -26 : 0;
                parallaxX += (targetX - parallaxX) * 0.05;
                parallaxY += (targetY - parallaxY) * 0.05;
            }

            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                if (!prefersReducedMotion) {
                    s.x += s.vx;
                    s.y += s.vy;
                    if (s.x < -WRAP_MARGIN) s.x = width + WRAP_MARGIN;
                    if (s.x > width + WRAP_MARGIN) s.x = -WRAP_MARGIN;
                    if (s.y < -WRAP_MARGIN) s.y = height + WRAP_MARGIN;
                    if (s.y > height + WRAP_MARGIN) s.y = -WRAP_MARGIN;
                }

                const drawX = s.x + parallaxX * s.depth;
                const drawY = s.y + parallaxY * s.depth;

                const twinkle = prefersReducedMotion
                    ? 1
                    : 0.7 + 0.3 * Math.sin(time * s.twinkleSpeed * 0.1 + s.twinkleOffset);
                const alpha = s.baseAlpha * twinkle;

                ctx.beginPath();
                ctx.arc(drawX, drawY, s.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${s.rgb}, ${alpha.toFixed(3)})`;
                ctx.fill();
            }

            if (!prefersReducedMotion) {
                requestAnimationFrame(drawFrame);
            }
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        if (prefersReducedMotion) {
            drawFrame(0);
        } else {
            requestAnimationFrame(drawFrame);
        }
    }
})();
