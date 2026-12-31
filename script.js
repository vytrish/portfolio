// =========================================================
// VYSHNAV M — DYNAMIC PORTFOLIO RENDERING ENGINE
// Strictly uses: 3 colors (60-30-10), 2 fonts,
// fluid editorial scale, and 8px grid gaps (8,16,24,32,48)
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    const { profile, skills, projects } = portfolioData;
    const selfEarnedCertificates = portfolioData.selfEarnedCertificates || [];
    const universityCertificates = portfolioData.universityCertificates || portfolioData.certificates || [];
    const totalCertCount = selfEarnedCertificates.length + universityCertificates.length;

    // 1. POPULATE HERO & PROFILE DETAILS
    document.getElementById("hero-name").textContent = profile.name;
    document.getElementById("hero-headline").textContent = profile.headline;
    document.getElementById("hero-status-pill").textContent = `${profile.degree} • ${profile.university} (${profile.batch})`;
    document.getElementById("hero-cert-count").textContent = totalCertCount;

    document.getElementById("hero-github").href = profile.github;
    document.getElementById("hero-linkedin").href = profile.linkedin;

    // Quick Stats Bar (target attribute used by GSAP counter in experience.js)
    document.getElementById("stat-degree").textContent = profile.degree;
    const statCerts = document.getElementById("stat-certs");
    statCerts.textContent = `${totalCertCount}`;
    statCerts.setAttribute("data-count-target", totalCertCount);
    document.getElementById("stat-batch").textContent = profile.batch;

    // 2. POPULATE ABOUT & EDUCATION CARD
    document.getElementById("about-description").textContent = profile.about;
    document.getElementById("about-credly-link").href = profile.credly;

    document.getElementById("card-degree").textContent = profile.degree;
    document.getElementById("card-university").textContent = profile.university;
    document.getElementById("card-location").textContent = profile.location;
    document.getElementById("card-batch").textContent = profile.batch;

    // 3. POPULATE CATEGORIZED TECHNICAL SKILLS
    const skillCategories = [
        { key: "programming", title: "Programming & Logic", icon: "fas fa-code" },
        { key: "webBackend", title: "Web & Backend", icon: "fas fa-globe" },
        { key: "dataDatabases", title: "Data & Databases", icon: "fas fa-database" },
        { key: "toolsWorkflow", title: "Tools & Workflow", icon: "fas fa-screwdriver-wrench" }
    ];

    const skillsContainer = document.getElementById("skills-container");
    skillsContainer.innerHTML = skillCategories.map(cat => {
        const items = skills[cat.key] || [];
        return `
            <div class="gsap-card surface-card hover-card p-6 rounded-2xl flex flex-col justify-between">
                <div>
                    <div class="flex items-center gap-2 mb-5 pb-3 border-b border-fg/10">
                        <div class="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center text-accent type-label shrink-0">
                            <i class="${cat.icon}"></i>
                        </div>
                        <h3 class="font-semibold text-fg type-title">${cat.title}</h3>
                    </div>
                    <ul class="space-y-2">
                        ${items.map(skill => `
                            <li class="flex items-center gap-2 type-label text-fg/80 bg-bg/60 px-3 py-2.5 rounded-xl border border-fg/10">
                                <i class="${skill.icon} text-accent w-5 text-center shrink-0"></i>
                                <span class="font-medium">${skill.name}</span>
                            </li>
                        `).join("")}
                    </ul>
                </div>
            </div>
        `;
    }).join("");

    // 4. POPULATE FEATURED PROJECTS (inside 30% #EAE6DF inverted band)
    document.getElementById("projects-github-more").href = profile.github;
    const projectsGrid = document.getElementById("projects-grid");
    projectsGrid.innerHTML = projects.map(project => `
        <div class="gsap-card surface-card-light hover-card-light p-8 rounded-2xl flex flex-col justify-between gap-6">
            <div>
                <div class="flex items-center justify-between gap-4 mb-5">
                    <div class="w-11 h-11 rounded-xl accent-tag flex items-center justify-center text-bg type-body shrink-0">
                        <i class="fas fa-folder-open"></i>
                    </div>
                    <div class="flex items-center gap-2">
                        ${project.githubUrl ? `
                            <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" title="View Source on GitHub" class="btn-fx w-10 h-10 rounded-lg border border-bg/15 hover:border-accent flex items-center justify-center text-bg/75 hover:text-bg transition-colors type-body">
                                <i class="fab fa-github"></i>
                            </a>
                        ` : ""}
                        ${project.liveUrl && project.liveUrl !== "#" ? `
                            <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" title="Live Preview" class="btn-fx w-10 h-10 rounded-lg border border-bg/15 hover:border-accent flex items-center justify-center text-bg/75 hover:text-bg transition-colors type-label">
                                <i class="fas fa-external-link-alt"></i>
                            </a>
                        ` : ""}
                    </div>
                </div>
                <h3 class="type-title font-bold text-bg mb-3">${project.title}</h3>
                <p class="text-bg/75 type-body">${project.description}</p>
            </div>
            <div class="flex flex-wrap gap-2 pt-4 border-t border-bg/15">
                ${project.tech.map(t => `
                    <span class="px-3 py-1 rounded-lg bg-bg text-fg font-mono type-label">
                        ${t}
                    </span>
                `).join("")}
            </div>
        </div>
    `).join("");

    // 5. CERTIFICATE MODAL & DUAL-SECTION RENDERERS
    //    (04 Self-Earned on dark bg | 05 University-Required on alabaster bg)
    document.getElementById("cert-credly-btn").href = profile.credly;

    const selfCertCountPill = document.getElementById("self-cert-count-pill");
    const selfCertFiltersContainer = document.getElementById("self-cert-filters");
    const selfCertGrid = document.getElementById("self-cert-grid");

    const certFiltersContainer = document.getElementById("cert-filters");
    const certGrid = document.getElementById("cert-grid");

    // Modal Elements
    const certModal = document.getElementById("cert-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalCategory = document.getElementById("modal-category");
    const modalOpenTab = document.getElementById("modal-open-tab");
    const modalBody = document.getElementById("modal-body");
    const modalCloseBtn = document.getElementById("modal-close-btn");

    const openCertificateModal = (cert) => {
        modalTitle.textContent = cert.title;
        modalCategory.textContent = `${cert.category} • ${cert.date}`;
        modalOpenTab.href = cert.fileUrl;

        const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(cert.fileUrl);

        if (isImage) {
            modalBody.innerHTML = `
                <img src="${cert.fileUrl}" alt="${cert.title}" class="max-h-[72vh] w-auto object-contain rounded-lg border border-fg/15" />
            `;
        } else {
            modalBody.innerHTML = `
                <iframe src="${cert.fileUrl}" class="w-full h-[72vh] rounded-lg border border-fg/15 bg-bg" title="${cert.title}"></iframe>
            `;
        }

        certModal.classList.remove("hidden");
        certModal.classList.add("flex");
        document.body.style.overflow = "hidden";
    };

    const closeCertificateModal = () => {
        certModal.classList.add("hidden");
        certModal.classList.remove("flex");
        modalBody.innerHTML = "";
        document.body.style.overflow = "";
    };

    modalCloseBtn.addEventListener("click", closeCertificateModal);
    certModal.addEventListener("click", (e) => {
        if (e.target === certModal) closeCertificateModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !certModal.classList.contains("hidden")) {
            closeCertificateModal();
        }
    });

    const wireViewButtons = (container, list) => {
        container.querySelectorAll(".view-cert-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const idx = parseInt(btn.getAttribute("data-cert-index"), 10);
                btn.classList.add("is-success");
                const icon = btn.querySelector("i");
                const label = btn.querySelector("span");
                if (icon) icon.className = "fas fa-check";
                if (label) label.textContent = "Opened";
                setTimeout(() => {
                    btn.classList.remove("is-success");
                    if (icon) icon.className = "fas fa-eye";
                    if (label) label.textContent = "View Certificate";
                }, 900);
                openCertificateModal(list[idx]);
            });
        });
    };

    // Reusable renderer for dark & light certificate sections
    const mountCertificateSection = ({ list, filtersEl, gridEl, theme }) => {
        const isLight = theme === "light";
        const counts = list.reduce((acc, cert) => {
            acc[cert.category] = (acc[cert.category] || 0) + 1;
            return acc;
        }, {});
        const categories = ["All", ...Object.keys(counts)];

        const renderFilters = (active) => {
            filtersEl.innerHTML = categories.map(cat => {
                const count = cat === "All" ? list.length : counts[cat];
                const isActive = cat === active;
                const inactiveClass = isLight
                    ? "bg-bg/5 text-bg border-bg/20 hover:border-bg hover:bg-bg hover:text-fg"
                    : "bg-fg/5 text-fg/85 border-fg/20 hover:border-accent hover:text-accent";
                const countClass = isActive
                    ? "bg-bg/20 text-bg"
                    : isLight ? "bg-bg/10 text-bg/75" : "bg-fg/10 text-fg/75";
                return `
                    <button data-category="${cat}" class="btn-fx filter-btn ${isActive ? "active" : inactiveClass} px-4 py-2 rounded-xl border type-label font-mono flex items-center gap-2">
                        <span>${cat}</span>
                        <span class="px-1.5 py-0.5 rounded-md ${countClass}">${count}</span>
                    </button>
                `;
            }).join("");

            filtersEl.querySelectorAll(".filter-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    const selected = btn.getAttribute("data-category");
                    renderFilters(selected);
                    renderCards(selected, true);
                });
            });
        };

        const renderCards = (selected, animateFilter = false) => {
            const filtered = selected === "All"
                ? list
                : list.filter(c => c.category === selected);

            gridEl.innerHTML = filtered.map((cert, index) => {
                const cardClass = isLight
                    ? "surface-card-light hover-card-light"
                    : "surface-card hover-card";
                const titleClass = isLight ? "text-bg" : "text-fg";
                const dateClass = isLight ? "text-bg/65" : "text-fg/65";
                const issuerWrapClass = isLight ? "text-bg/75" : "text-fg/75";
                const detailsClass = isLight ? "text-bg/60" : "text-fg/60";
                const dividerClass = isLight ? "border-bg/15" : "border-fg/15";
                const viewBtnClass = isLight
                    ? "bg-bg text-fg hover:bg-accent hover:text-bg"
                    : "border border-accent/50 text-accent hover:bg-accent hover:text-bg";
                const extBtnClass = isLight
                    ? "border border-bg/20 text-bg/75 hover:bg-bg hover:text-fg"
                    : "border border-fg/20 text-fg/75 hover:border-accent hover:text-accent";

                return `
                    <div style="${animateFilter ? `animation-delay: ${index * 24}ms` : ""}" class="${animateFilter ? "cert-card-animate" : "gsap-card"} ${cardClass} p-6 rounded-2xl flex flex-col justify-between gap-4">
                        <div class="space-y-2">
                            <div class="flex items-center justify-between gap-2 pb-2">
                                <span class="px-2.5 py-1 rounded-lg type-label font-mono font-semibold accent-tag">
                                    ${cert.category}
                                </span>
                                <span class="type-label font-mono ${dateClass}">${cert.date}</span>
                            </div>
                            <h3 class="type-title font-semibold ${titleClass}">${cert.title}</h3>
                            <p class="type-label ${issuerWrapClass}">Issued by <span class="${titleClass} font-semibold">${cert.issuer}</span></p>
                            <p class="type-label ${detailsClass} font-mono break-words pt-1">${cert.details}</p>
                        </div>

                        <div class="pt-4 border-t ${dividerClass} flex items-center justify-between gap-2">
                            <button data-cert-index="${index}" class="btn-fx view-cert-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-lg type-label font-mono font-medium transition-colors cursor-pointer ${viewBtnClass}">
                                <i class="fas fa-eye"></i>
                                <span>View Certificate</span>
                            </button>

                            <a href="${cert.fileUrl}" target="_blank" rel="noopener noreferrer" title="Open File in New Tab" class="btn-fx w-10 h-10 rounded-lg flex items-center justify-center type-label font-mono transition-colors ${extBtnClass}">
                                <i class="fas fa-external-link-alt"></i>
                            </a>
                        </div>
                    </div>
                `;
            }).join("");

            wireViewButtons(gridEl, filtered);
            if (animateFilter && typeof ScrollTrigger !== "undefined") {
                ScrollTrigger.refresh();
            }
        };

        renderFilters("All");
        renderCards("All", false);
    };

    // 04. Self-Earned Certifications (empty state until user adds items in data.js)
    if (selfEarnedCertificates.length === 0) {
        selfCertCountPill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-accent"></span><span>0 Earned</span>`;
        selfCertFiltersContainer.classList.add("hidden");
        selfCertGrid.className = "";
        selfCertGrid.innerHTML = `
            <div class="gsap-card rounded-2xl border border-dashed border-fg/25 bg-fg/[0.03] p-10 md:p-14 text-center space-y-4">
                <div class="w-12 h-12 rounded-xl bg-accent/15 border border-accent/40 flex items-center justify-center text-accent type-title mx-auto">
                    <i class="fas fa-hourglass-half"></i>
                </div>
                <h3 class="type-title font-semibold text-fg">No self-earned certifications yet</h3>
                <p class="type-body text-fg/65 max-w-xl mx-auto">
                    This section is reserved for independent certifications earned outside university coursework. It will populate automatically as I complete them.
                </p>
            </div>
        `;
    } else {
        selfCertCountPill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-accent"></span><span>${selfEarnedCertificates.length} Earned</span>`;
        selfCertFiltersContainer.classList.remove("hidden");
        selfCertFiltersContainer.classList.add("flex");
        selfCertGrid.className = "grid sm:grid-cols-2 lg:grid-cols-3 gap-6";
        mountCertificateSection({
            list: selfEarnedCertificates,
            filtersEl: selfCertFiltersContainer,
            gridEl: selfCertGrid,
            theme: "dark",
        });
    }

    // 05. University-Required Certifications (24 PDFs on crisp alabaster band)
    mountCertificateSection({
        list: universityCertificates,
        filtersEl: certFiltersContainer,
        gridEl: certGrid,
        theme: "light",
    });

    // 6. POPULATE CONTACT & FOOTER (STRICTLY NO PHONE NUMBER)
    document.getElementById("contact-email").href = `mailto:${profile.email}`;
    document.getElementById("contact-email-text").textContent = profile.email;
    document.getElementById("contact-linkedin").href = profile.linkedin;
    document.getElementById("contact-github").href = profile.github;
    document.getElementById("contact-credly").href = profile.credly;

    document.getElementById("footer-year").textContent = new Date().getFullYear();
    document.getElementById("footer-name").textContent = profile.name;

    // 7. MOBILE MENU INTERACTION (icon morph bars <-> times)
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileIcon = mobileMenuBtn.querySelector("i");

    const setMobileMenuState = (open) => {
        mobileMenu.classList.toggle("hidden", !open);
        if (mobileIcon) mobileIcon.className = open ? "fas fa-times" : "fas fa-bars";
    };

    mobileMenuBtn.addEventListener("click", () => {
        const willOpen = mobileMenu.classList.contains("hidden");
        setMobileMenuState(willOpen);
    });

    document.querySelectorAll(".mobile-link").forEach(link => {
        link.addEventListener("click", () => setMobileMenuState(false));
    });

    // 8. GLOBAL BUTTON MICRO-INTERACTIONS (Ripple + Copy Email Success State)
    document.addEventListener("click", (e) => {
        const target = e.target.closest(".btn-fx");
        if (!target) return;

        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");
        ripple.className = "btn-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        target.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);

        if (target.matches('a[target="_blank"]')) {
            target.classList.add("is-success");
            setTimeout(() => target.classList.remove("is-success"), 550);
        }
    });

    const contactEmailBtn = document.getElementById("contact-email");
    const contactEmailText = document.getElementById("contact-email-text");
    contactEmailBtn.addEventListener("click", async (e) => {
        if (!navigator.clipboard) return;
        e.preventDefault();
        try {
            await navigator.clipboard.writeText(profile.email);
            const icon = contactEmailBtn.querySelector("i");
            contactEmailBtn.classList.add("is-success");
            if (icon) icon.className = "fas fa-check shrink-0";
            contactEmailText.textContent = "Copied!";
            setTimeout(() => {
                contactEmailBtn.classList.remove("is-success");
                if (icon) icon.className = "fas fa-envelope shrink-0";
                contactEmailText.textContent = profile.email;
            }, 2200);
        } catch (err) {
            window.location.href = `mailto:${profile.email}`;
        }
    });
});
