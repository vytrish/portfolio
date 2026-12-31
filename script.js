// =========================================================
// VYSHNAV M — DYNAMIC PORTFOLIO RENDERING ENGINE
// Strictly uses: 3 colors, 2 fonts, 3 text sizes (124/30/26),
// and 8px grid gaps (8, 16, 24, 32, 48)
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    const { profile, skills, projects, certificates } = portfolioData;

    // 1. POPULATE HERO & PROFILE DETAILS
    document.getElementById("hero-name").textContent = profile.name;
    document.getElementById("hero-headline").textContent = profile.headline;
    document.getElementById("hero-status-pill").textContent = `${profile.degree} • ${profile.university} (${profile.batch})`;
    document.getElementById("hero-cert-count").textContent = certificates.length;

    document.getElementById("hero-github").href = profile.github;
    document.getElementById("hero-linkedin").href = profile.linkedin;

    // Quick Stats Bar
    document.getElementById("stat-degree").textContent = profile.degree;
    document.getElementById("stat-certs").textContent = `${certificates.length}`;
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
            <div class="surface-card hover-card p-8 rounded-2xl flex flex-col justify-between">
                <div>
                    <div class="flex items-center gap-4 mb-6 pb-4 border-b border-fg/10">
                        <div class="w-12 h-12 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center text-accent type-label shrink-0">
                            <i class="${cat.icon}"></i>
                        </div>
                        <h3 class="font-semibold text-fg type-body">${cat.title}</h3>
                    </div>
                    <ul class="space-y-4">
                        ${items.map(skill => `
                            <li class="flex items-center gap-4 type-label text-fg/80 bg-bg/60 px-4 py-3 rounded-xl border border-fg/10">
                                <i class="${skill.icon} text-accent w-8 text-center shrink-0"></i>
                                <span class="font-medium">${skill.name}</span>
                            </li>
                        `).join("")}
                    </ul>
                </div>
            </div>
        `;
    }).join("");

    // 4. POPULATE FEATURED PROJECTS
    document.getElementById("projects-github-more").href = profile.github;
    const projectsGrid = document.getElementById("projects-grid");
    projectsGrid.innerHTML = projects.map(project => `
        <div class="surface-card hover-card p-8 rounded-2xl flex flex-col justify-between gap-6">
            <div>
                <div class="flex items-center justify-between gap-4 mb-6">
                    <div class="w-12 h-12 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center text-accent type-label shrink-0">
                        <i class="fas fa-folder-open"></i>
                    </div>
                    <div class="flex items-center gap-4">
                        ${project.githubUrl ? `
                            <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" title="View Source on GitHub" class="text-fg/55 hover:text-accent transition-colors type-label">
                                <i class="fab fa-github"></i>
                            </a>
                        ` : ""}
                        ${project.liveUrl && project.liveUrl !== "#" ? `
                            <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" title="Live Preview" class="text-fg/55 hover:text-accent transition-colors type-label">
                                <i class="fas fa-external-link-alt"></i>
                            </a>
                        ` : ""}
                    </div>
                </div>
                <h3 class="type-body font-semibold text-fg mb-4">${project.title}</h3>
                <p class="text-fg/65 type-body">${project.description}</p>
            </div>
            <div class="flex flex-wrap gap-4 pt-6 border-t border-fg/10">
                ${project.tech.map(t => `
                    <span class="px-4 py-2 rounded-lg bg-bg/70 text-accent font-mono type-label border border-fg/10">
                        ${t}
                    </span>
                `).join("")}
            </div>
        </div>
    `).join("");

    // 5. POPULATE CATEGORIZED CERTIFICATES & DIRECT CERTIFICATE VIEWER MODAL
    document.getElementById("cert-credly-btn").href = profile.credly;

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

    // Dynamically calculate categories and counts from data.js
    const categoryCounts = certificates.reduce((acc, cert) => {
        acc[cert.category] = (acc[cert.category] || 0) + 1;
        return acc;
    }, {});

    const allCategories = ["All", ...Object.keys(categoryCounts)];

    const renderFilterButtons = (activeCategory) => {
        certFiltersContainer.innerHTML = allCategories.map(category => {
            const count = category === "All" ? certificates.length : categoryCounts[category];
            const isActive = category === activeCategory
                ? "active"
                : "bg-bg/80 text-fg/75 border-fg/15 hover:border-accent/50 hover:text-accent";
            const countStyle = category === activeCategory
                ? "bg-bg/20 text-bg"
                : "bg-fg/5 text-fg/60";
            return `
                <button data-category="${category}" class="filter-btn ${isActive} px-4 py-2 rounded-xl border type-label font-mono flex items-center gap-2">
                    <span>${category}</span>
                    <span class="px-2 py-1 rounded-md ${countStyle}">${count}</span>
                </button>
            `;
        }).join("");

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const selected = btn.getAttribute("data-category");
                renderFilterButtons(selected);
                renderCertificates(selected);
            });
        });
    };

    const renderCertificates = (selectedCategory) => {
        const filtered = selectedCategory === "All"
            ? certificates
            : certificates.filter(c => c.category === selectedCategory);

        certGrid.innerHTML = filtered.map((cert, index) => `
            <div style="animation-delay: ${index * 30}ms" class="cert-card-animate surface-card hover-card p-8 rounded-2xl flex flex-col justify-between gap-6">
                <div class="space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="px-4 py-1 rounded-lg type-label font-mono font-medium border bg-accent/10 text-accent border-accent/30">
                            ${cert.category}
                        </span>
                        <span class="type-label font-mono text-fg/45">${cert.date}</span>
                    </div>
                    <h3 class="type-body font-semibold text-fg">${cert.title}</h3>
                    <p class="type-label text-fg/60">Issued by <span class="text-fg/85 font-medium">${cert.issuer}</span></p>
                    <p class="type-label text-fg/45 font-mono break-words">${cert.details}</p>
                </div>

                <div class="pt-6 border-t border-fg/10 flex items-center justify-between gap-4">
                    <button data-cert-index="${index}" class="view-cert-btn inline-flex items-center gap-2 type-label font-mono font-medium text-accent hover:text-fg transition-colors cursor-pointer">
                        <i class="fas fa-eye"></i>
                        <span>View Certificate</span>
                    </button>

                    <a href="${cert.fileUrl}" target="_blank" rel="noopener noreferrer" title="Open File in New Tab" class="type-label font-mono text-fg/50 hover:text-accent transition-colors">
                        <i class="fas fa-external-link-alt"></i>
                    </a>
                </div>
            </div>
        `).join("");

        document.querySelectorAll(".view-cert-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const idx = parseInt(btn.getAttribute("data-cert-index"), 10);
                openCertificateModal(filtered[idx]);
            });
        });
    };

    // Initial render
    renderFilterButtons("All");
    renderCertificates("All");

    // 6. POPULATE CONTACT & FOOTER (STRICTLY NO PHONE NUMBER)
    document.getElementById("contact-email").href = `mailto:${profile.email}`;
    document.getElementById("contact-email-text").textContent = profile.email;
    document.getElementById("contact-linkedin").href = profile.linkedin;
    document.getElementById("contact-github").href = profile.github;
    document.getElementById("contact-credly").href = profile.credly;

    document.getElementById("footer-year").textContent = new Date().getFullYear();
    document.getElementById("footer-name").textContent = profile.name;

    // 7. MOBILE MENU INTERACTION
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");

    mobileMenuBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("hidden");
    });

    document.querySelectorAll(".mobile-link").forEach(link => {
        link.addEventListener("click", () => {
            mobileMenu.classList.add("hidden");
        });
    });
});
