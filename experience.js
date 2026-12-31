// =========================================================
// VYSHNAV M — THREE.JS 3D GLASS HERO & GSAP CHOREOGRAPHY
// Official GSAP best practices:
//   - gsap.timeline() with defaults & position parameters
//   - ScrollTrigger.batch() for efficient staggered card waves
//   - gsap.quickTo() for magnetic button hover feedback
//   - GPU compositor transforms (x, y, scaleX, autoAlpha)
//   - gsap.matchMedia() respecting prefers-reduced-motion
// =========================================================

(() => {
    const canvas = document.getElementById("hero-3d-canvas");
    const hasThree = Boolean(canvas && typeof THREE !== "undefined");
    const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";

    const COLORS = {
        night: hasThree ? new THREE.Color("#0B0C0E") : null,
        day: hasThree ? new THREE.Color("#EAE6DF") : null,
        accent: hasThree ? new THREE.Color("#C4A47C") : null,
    };

    // --- 1. THREE.JS 3D GLASS CERTIFICATE HERO ---
    let scene, camera, renderer, ambientLight, cursorLight, orbMesh, orbMat, haloMat, starField, starMat, cardGroup;
    const cardItems = [];

    if (hasThree) {
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: true,
                alpha: false,
                powerPreference: "high-performance",
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.1;

            scene = new THREE.Scene();
            scene.background = COLORS.night.clone();
            scene.fog = new THREE.FogExp2(0x0B0C0E, 0.042);

            camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.set(0, 0, 13.5);

            // Lighting
            ambientLight = new THREE.AmbientLight(0xEAE6DF, 0.45);
            scene.add(ambientLight);
            scene.add(new THREE.HemisphereLight(0xEAE6DF, 0x0B0C0E, 0.5));

            cursorLight = new THREE.PointLight(0xC4A47C, 4.2, 22, 1.5);
            cursorLight.position.set(0, 0, 7);
            scene.add(cursorLight);

            const rimLight = new THREE.DirectionalLight(0xC4A47C, 1.1);
            rimLight.position.set(-8, 6, 5);
            scene.add(rimLight);

            // Celestial Orb (Moon → Sun)
            orbMat = new THREE.MeshStandardMaterial({
                color: 0xEAE6DF,
                emissive: 0xC4A47C,
                emissiveIntensity: 0.16,
                roughness: 0.65,
                metalness: 0.15,
            });
            orbMesh = new THREE.Mesh(new THREE.SphereGeometry(2.0, 48, 48), orbMat);
            orbMesh.position.set(5.4, 3.0, -9.8);
            scene.add(orbMesh);

            haloMat = new THREE.MeshBasicMaterial({
                color: 0xC4A47C,
                transparent: true,
                opacity: 0.42,
                side: THREE.DoubleSide,
            });
            orbMesh.add(new THREE.Mesh(new THREE.RingGeometry(2.35, 2.41, 64), haloMat));

            // Starfield
            const starCount = 240;
            const starPositions = new Float32Array(starCount * 3);
            for (let i = 0; i < starCount; i++) {
                starPositions[i * 3] = (Math.random() - 0.5) * 38;
                starPositions[i * 3 + 1] = (Math.random() - 0.5) * 24;
                starPositions[i * 3 + 2] = -Math.random() * 18 - 2;
            }
            const starGeo = new THREE.BufferGeometry();
            starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
            starMat = new THREE.PointsMaterial({
                color: 0xEAE6DF,
                size: 0.08,
                transparent: true,
                opacity: 0.65,
                depthWrite: false,
            });
            starField = new THREE.Points(starGeo, starMat);
            scene.add(starField);

            // Certificate CanvasTexture builder
            const buildCardTexture = (cert) => {
                const w = 640, h = 420;
                const c = document.createElement("canvas");
                c.width = w; c.height = h;
                const ctx = c.getContext("2d");

                ctx.fillStyle = "rgba(11, 12, 14, 0.58)";
                ctx.fillRect(0, 0, w, h);

                ctx.strokeStyle = "rgba(196, 164, 124, 0.55)";
                ctx.lineWidth = 3;
                ctx.strokeRect(20, 20, w - 40, h - 40);

                ctx.fillStyle = "#C4A47C";
                ctx.fillRect(20, 20, 44, 6);
                ctx.fillRect(w - 64, h - 26, 44, 6);

                ctx.font = '600 22px "JetBrains Mono", monospace';
                ctx.fillStyle = "#C4A47C";
                ctx.fillText((cert.category || "CREDENTIAL").toUpperCase(), 48, 78);

                ctx.font = '400 20px "JetBrains Mono", monospace';
                ctx.fillStyle = "rgba(234, 230, 223, 0.65)";
                ctx.textAlign = "right";
                ctx.fillText(cert.date || "", w - 48, 78);
                ctx.textAlign = "left";

                ctx.fillStyle = "rgba(234, 230, 223, 0.16)";
                ctx.fillRect(48, 102, w - 96, 2);

                ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
                ctx.fillStyle = "#EAE6DF";
                const words = (cert.title || "Verified Certificate").split(" ");
                const lines = [];
                let line = "";
                for (const word of words) {
                    const test = line ? `${line} ${word}` : word;
                    if (ctx.measureText(test).width > w - 96 && line) {
                        lines.push(line);
                        line = word;
                    } else {
                        line = test;
                    }
                }
                if (line) lines.push(line);
                lines.slice(0, 3).forEach((ln, idx) => ctx.fillText(ln, 48, 166 + idx * 46));

                ctx.font = '500 22px "JetBrains Mono", monospace';
                ctx.fillStyle = "rgba(234, 230, 223, 0.72)";
                ctx.fillText(cert.issuer || "Verified Issuer", 48, h - 58);

                ctx.beginPath();
                ctx.arc(w - 58, h - 66, 8, 0, Math.PI * 2);
                ctx.fillStyle = "#C4A47C";
                ctx.fill();

                const tex = new THREE.CanvasTexture(c);
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.anisotropy = 4;
                return tex;
            };

            const allCerts = (typeof portfolioData !== "undefined")
                ? (portfolioData.universityCertificates || portfolioData.selfEarnedCertificates || portfolioData.certificates || [])
                : [];
            const preferred = ["NPTEL", "NASSCOM", "Red Hat", "Qlik", "MongoDB", "Celonis"];
            const chosen = preferred.map(cat => allCerts.find(c => c.category === cat)).filter(Boolean);
            const cardsData = chosen.length >= 4 ? chosen : allCerts.slice(0, 6);

            cardGroup = new THREE.Group();
            scene.add(cardGroup);

            const layouts = [
                { pos: [-6.1, 2.1, -0.8], rot: [0.06, 0.36, -0.04], depth: 1.0 },
                { pos: [6.1, 2.0, -1.2], rot: [-0.04, -0.34, 0.05], depth: 0.9 },
                { pos: [-6.7, -1.9, -1.8], rot: [-0.08, 0.32, 0.04], depth: 0.75 },
                { pos: [6.6, -1.8, -1.0], rot: [0.05, -0.32, -0.05], depth: 1.1 },
                { pos: [-3.9, 3.6, -4.4], rot: [0.12, 0.18, -0.03], depth: 0.55 },
                { pos: [3.9, -3.4, -4.1], rot: [-0.1, -0.2, 0.04], depth: 0.6 },
            ];

            const glassGeo = new THREE.BoxGeometry(3.25, 2.1, 0.08);
            const edgeGeo = new THREE.EdgesGeometry(glassGeo);
            const faceGeo = new THREE.PlaneGeometry(3.12, 1.97);

            cardsData.slice(0, 6).forEach((cert, i) => {
                const layout = layouts[i % layouts.length];
                const holder = new THREE.Group();
                holder.position.set(...layout.pos);
                holder.rotation.set(...layout.rot);

                const glassMat = new THREE.MeshPhysicalMaterial({
                    color: 0xEAE6DF,
                    roughness: 0.22,
                    metalness: 0.12,
                    transparent: true,
                    opacity: 0.14,
                    clearcoat: 1.0,
                    clearcoatRoughness: 0.12,
                });
                holder.add(new THREE.Mesh(glassGeo, glassMat));

                const edgeMat = new THREE.LineBasicMaterial({
                    color: 0xC4A47C,
                    transparent: true,
                    opacity: 0.72,
                });
                holder.add(new THREE.LineSegments(edgeGeo, edgeMat));

                const faceMat = new THREE.MeshBasicMaterial({
                    map: buildCardTexture(cert),
                    transparent: true,
                    opacity: 0.92,
                });
                const front = new THREE.Mesh(faceGeo, faceMat);
                front.position.z = 0.048;
                holder.add(front);

                const back = new THREE.Mesh(
                    faceGeo,
                    new THREE.MeshBasicMaterial({ color: 0x0B0C0E, transparent: true, opacity: 0.35 })
                );
                back.position.z = -0.048;
                back.rotation.y = Math.PI;
                holder.add(back);

                cardGroup.add(holder);
                cardItems.push({
                    holder,
                    glassMat,
                    edgeMat,
                    faceMat,
                    basePos: new THREE.Vector3(...layout.pos),
                    baseRot: new THREE.Euler(...layout.rot),
                    depth: layout.depth,
                    phase: i * 1.15,
                    spread: window.innerWidth < 768 ? 0.56 : window.innerWidth < 1100 ? 0.78 : 1.0,
                });
            });
        } catch (err) {
            renderer = null;
        }
    }

    // --- 2. CURSOR TRACKING ---
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.addEventListener("pointermove", (e) => {
        targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
        targetMouse.x = 0;
        targetMouse.y = 0;
    }, { passive: true });

    // --- 3. NIGHT (0) → DAY (1) UPDATE ---
    const scrollState = { progress: 0 };
    const progressBar = document.getElementById("scroll-progress");
    const rootStyle = document.documentElement.style;
    const tempColor = hasThree ? new THREE.Color() : null;

    const hexNight = [0x0B, 0x0C, 0x0E];
    const hexDay = [0xEA, 0xE6, 0xDF];
    const lerpHex = (t) => {
        const r = Math.round(hexNight[0] + (hexDay[0] - hexNight[0]) * t);
        const g = Math.round(hexNight[1] + (hexDay[1] - hexNight[1]) * t);
        const b = Math.round(hexNight[2] + (hexDay[2] - hexNight[2]) * t);
        return `#${[r, g, b].map(v => v.toString(16).padStart(2, "0")).join("")}`;
    };

    const applyDayNight = (t) => {
        const skyHex = lerpHex(t);
        rootStyle.setProperty("--sky-bg", skyHex);

        const inkIsDark = t > 0.52;
        rootStyle.setProperty("--sky-ink", inkIsDark ? "#0B0C0E" : "#EAE6DF");
        rootStyle.setProperty(
            "--sky-border",
            inkIsDark ? "rgba(11, 12, 14, 0.14)" : "rgba(234, 230, 223, 0.12)"
        );
        document.body.classList.toggle("is-day", inkIsDark);

        // GPU-composited progress bar via scaleX (no layout thrashing)
        if (progressBar) {
            progressBar.style.transform = `scaleX(${t.toFixed(4)})`;
        }

        if (renderer && scene && tempColor) {
            tempColor.copy(COLORS.night).lerp(COLORS.day, t);
            scene.background.copy(tempColor);
            scene.fog.color.copy(tempColor);

            ambientLight.intensity = 0.45 + t * 0.95;
            cursorLight.intensity = 4.2 - t * 1.6;
            starMat.opacity = Math.max(0, 0.65 * (1 - t * 1.35));

            // Celestial orb arc
            orbMesh.position.x = 5.4 - t * 10.8;
            orbMesh.position.y = 3.0 + Math.sin(t * Math.PI) * 2.2;
            orbMesh.position.z = -9.8 - t * 2.0;
            orbMat.color.copy(COLORS.day).lerp(COLORS.accent, t * 0.65);
            orbMat.emissiveIntensity = 0.16 + t * 0.65;
            haloMat.opacity = 0.42 - t * 0.18;

            // Fade 3D glass cards cleanly out after leaving the hero so they never bleed behind text
            const cardFade = Math.max(0, 1 - t * 4.5);
            cardGroup.visible = cardFade > 0.01;
            cardGroup.position.y = t * 4.0;
            cardGroup.position.z = -t * 5.0;
            cardItems.forEach((item) => {
                item.faceMat.opacity = 0.92 * cardFade;
                item.edgeMat.opacity = 0.72 * cardFade;
                item.glassMat.opacity = 0.14 * cardFade;
            });
        }
    };

    applyDayNight(0);

    // --- 4. OFFICIAL GSAP TIMELINE, SCROLLTRIGGER.BATCH & QUICKTO ---
    // Registered inside DOMContentLoaded so script.js populates .gsap-card first
    document.addEventListener("DOMContentLoaded", () => {
    if (hasGsap) {
        gsap.registerPlugin(ScrollTrigger);

        // Night → Day scrubbed scroll transition (always active)
        gsap.to(scrollState, {
            progress: 1,
            ease: "none",
            scrollTrigger: {
                trigger: document.body,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.45,
                onUpdate: () => applyDayNight(scrollState.progress),
            },
        });

        const mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
            // A. Orchestrated Hero Entrance Timeline (defaults + position params + labels)
            const heroTl = gsap.timeline({
                defaults: { duration: 0.75, ease: "power3.out" },
            });

            heroTl
                .addLabel("start", 0)
                .from(".hero-reveal", {
                    y: 26,
                    autoAlpha: 0,
                    stagger: 0.09,
                }, "start")
                .addLabel("metrics", "-=0.35")
                .from(".hero-stat", {
                    y: 20,
                    autoAlpha: 0,
                    stagger: 0.07,
                    duration: 0.6,
                }, "metrics");

            // Smooth counter animation for verified certificate count
            const certStat = document.getElementById("stat-certs");
            const targetCount = parseInt(certStat?.getAttribute("data-count-target") || "0", 10);
            if (certStat && targetCount > 0) {
                const counter = { val: 0 };
                heroTl.to(counter, {
                    val: targetCount,
                    duration: 1.1,
                    ease: "power2.out",
                    onUpdate: () => {
                        certStat.textContent = `${Math.round(counter.val)}`;
                    },
                }, "metrics");
            }

            // B. Subtle editorial heading/copy reveals per section
            gsap.utils.toArray("section:not(#hero)").forEach((sec) => {
                const items = sec.querySelectorAll(".reveal-item");
                if (!items.length) return;
                gsap.from(items, {
                    y: 24,
                    autoAlpha: 0,
                    duration: 0.68,
                    ease: "power3.out",
                    stagger: 0.08,
                    scrollTrigger: {
                        trigger: sec,
                        start: "top 82%",
                        once: true,
                    },
                });
            });

            // C. ScrollTrigger.batch() for staggered card waves (performance best practice)
            const cards = gsap.utils.toArray(".gsap-card");
            if (cards.length) {
                gsap.set(cards, { y: 28, autoAlpha: 0 });
                ScrollTrigger.batch(cards, {
                    interval: 0.08,
                    batchMax: 6,
                    start: "top 88%",
                    once: true,
                    onEnter: (batch) => {
                        gsap.to(batch, {
                            y: 0,
                            autoAlpha: 1,
                            duration: 0.65,
                            ease: "power3.out",
                            stagger: 0.07,
                            overwrite: true,
                        });
                    },
                });
            }

            // D. Magnetic CTA hover pull using gsap.quickTo() (desktop pointers only)
            if (window.matchMedia("(pointer: fine)").matches) {
                document.querySelectorAll(".btn-magnetic").forEach((btn) => {
                    const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
                    const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });

                    btn.addEventListener("pointermove", (e) => {
                        const rect = btn.getBoundingClientRect();
                        const relX = e.clientX - (rect.left + rect.width / 2);
                        const relY = e.clientY - (rect.top + rect.height / 2);
                        xTo(relX * 0.18);
                        yTo(relY * 0.22);
                    });

                    btn.addEventListener("pointerleave", () => {
                        xTo(0);
                        yTo(0);
                    });
                });
            }
        });
    } else {
        window.addEventListener("scroll", () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const t = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            applyDayNight(t);
        }, { passive: true });
    }
    });

    // --- 5. RESIZE & ANIMATION LOOP ---
    if (renderer && camera) {
        let resizeTimer;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const w = window.innerWidth;
                const h = window.innerHeight;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
                const spread = w < 768 ? 0.56 : w < 1100 ? 0.78 : 1.0;
                cardItems.forEach((item) => { item.spread = spread; });
                if (hasGsap) ScrollTrigger.refresh();
            }, 120);
        }, { passive: true });

        const clock = new THREE.Clock();
        const animate = () => {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            currentMouse.x += (targetMouse.x - currentMouse.x) * 0.07;
            currentMouse.y += (targetMouse.y - currentMouse.y) * 0.07;

            cursorLight.position.x = currentMouse.x * 7.5;
            cursorLight.position.y = currentMouse.y * 4.5;

            cardGroup.rotation.y = currentMouse.x * 0.12;
            cardGroup.rotation.x = -currentMouse.y * 0.08;

            cardItems.forEach((item) => {
                const floatY = prefersReduced ? 0 : Math.sin(t * 0.75 + item.phase) * 0.16;
                item.holder.position.x = item.basePos.x * item.spread + currentMouse.x * 0.5 * item.depth;
                item.holder.position.y = item.basePos.y + floatY + currentMouse.y * 0.36 * item.depth;
                item.holder.rotation.y = item.baseRot.y + currentMouse.x * 0.26 * item.depth;
                item.holder.rotation.x = item.baseRot.x - currentMouse.y * 0.2 * item.depth;
            });

            if (!prefersReduced) {
                starField.rotation.y = t * 0.012 + currentMouse.x * 0.03;
                starField.rotation.x = currentMouse.y * 0.02;
            }

            renderer.render(scene, camera);
        };
        animate();
    }
})();
