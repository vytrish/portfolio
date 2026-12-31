// =========================================================
// VYSHNAV M — THREE.JS 3D GLASS HERO & GSAP NIGHT → DAY
// Strictly uses the 3 locked colors:
//   Night:  #0B0C0E  |  Day:  #EAE6DF  |  Accent: #C4A47C
// Strictly uses the 2 locked fonts:
//   Plus Jakarta Sans & JetBrains Mono
// =========================================================

(() => {
    const canvas = document.getElementById("hero-3d-canvas");
    if (!canvas || typeof THREE === "undefined") return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const COLORS = {
        night: new THREE.Color("#0B0C0E"),
        day: new THREE.Color("#EAE6DF"),
        accent: new THREE.Color("#C4A47C"),
    };

    // --- 1. SCENE, CAMERA & RENDERER ---
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
        });
    } catch (err) {
        return; // Graceful fallback if WebGL is unavailable
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    scene.background = COLORS.night.clone();
    scene.fog = new THREE.FogExp2(0x0B0C0E, 0.042);

    const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );
    camera.position.set(0, 0, 13.5);

    // --- 2. LIGHTING (Night → Day reactive) ---
    const ambientLight = new THREE.AmbientLight(0xEAE6DF, 0.45);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xEAE6DF, 0x0B0C0E, 0.5);
    scene.add(hemiLight);

    const cursorLight = new THREE.PointLight(0xC4A47C, 4.2, 22, 1.5);
    cursorLight.position.set(0, 0, 7);
    scene.add(cursorLight);

    const rimLight = new THREE.DirectionalLight(0xC4A47C, 1.1);
    rimLight.position.set(-8, 6, 5);
    scene.add(rimLight);

    // --- 3. CELESTIAL ORB (Moon → Sun arc on scroll) ---
    const orbGeo = new THREE.SphereGeometry(2.1, 48, 48);
    const orbMat = new THREE.MeshStandardMaterial({
        color: 0xEAE6DF,
        emissive: 0xC4A47C,
        emissiveIntensity: 0.16,
        roughness: 0.65,
        metalness: 0.15,
    });
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    orbMesh.position.set(5.2, 3.1, -9.5);
    scene.add(orbMesh);

    const haloGeo = new THREE.RingGeometry(2.45, 2.52, 64);
    const haloMat = new THREE.MeshBasicMaterial({
        color: 0xC4A47C,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    orbMesh.add(haloMesh);

    // --- 4. STARFIELD / DUST PARTICLES (fade out as Day arrives) ---
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        starPositions[i * 3] = (Math.random() - 0.5) * 38;
        starPositions[i * 3 + 1] = (Math.random() - 0.5) * 24;
        starPositions[i * 3 + 2] = -Math.random() * 18 - 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
        color: 0xEAE6DF,
        size: 0.085,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // --- 5. CANVAS TEXTURE GENERATOR FOR REAL CERTIFICATE GLASS CARDS ---
    const buildCardTexture = (cert) => {
        const w = 640;
        const h = 420;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");

        // Frosted dark glass tint
        ctx.fillStyle = "rgba(11, 12, 14, 0.58)";
        ctx.fillRect(0, 0, w, h);

        // Inner hairline frame
        ctx.strokeStyle = "rgba(196, 164, 124, 0.55)";
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        // Corner ticks
        ctx.fillStyle = "#C4A47C";
        ctx.fillRect(20, 20, 44, 6);
        ctx.fillRect(w - 64, h - 26, 44, 6);

        // Category pill
        ctx.font = '600 22px "JetBrains Mono", monospace';
        ctx.fillStyle = "#C4A47C";
        ctx.fillText((cert.category || "CREDENTIAL").toUpperCase(), 48, 78);

        // Date top-right
        ctx.font = '400 20px "JetBrains Mono", monospace';
        ctx.fillStyle = "rgba(234, 230, 223, 0.65)";
        ctx.textAlign = "right";
        ctx.fillText(cert.date || "", w - 48, 78);
        ctx.textAlign = "left";

        // Divider
        ctx.fillStyle = "rgba(234, 230, 223, 0.16)";
        ctx.fillRect(48, 102, w - 96, 2);

        // Certificate title (wrapped cleanly to 3 lines max)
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
        lines.slice(0, 3).forEach((ln, idx) => {
            ctx.fillText(ln, 48, 166 + idx * 46);
        });

        // Issuer footer
        ctx.font = '500 22px "JetBrains Mono", monospace';
        ctx.fillStyle = "rgba(234, 230, 223, 0.72)";
        ctx.fillText(cert.issuer || "Verified Issuer", 48, h - 58);

        // Brass verified dot
        ctx.beginPath();
        ctx.arc(w - 58, h - 66, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#C4A47C";
        ctx.fill();

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        return tex;
    };

    // --- 6. SELECT 6 HIGHLIGHT CERTIFICATES FROM data.js ---
    const allCerts = (typeof portfolioData !== "undefined" && Array.isArray(portfolioData.certificates))
        ? portfolioData.certificates
        : [];

    const preferredCategories = ["NPTEL", "NASSCOM", "Red Hat", "Qlik", "MongoDB", "Celonis"];
    const featuredCerts = preferredCategories
        .map(cat => allCerts.find(c => c.category === cat))
        .filter(Boolean);

    const cardsToBuild = featuredCerts.length >= 4
        ? featuredCerts
        : allCerts.slice(0, 6);

    // --- 7. BUILD 3D FROSTED GLASS CARDS ---
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    // Arranged symmetrically around the outer hero perimeter so center typography stays clear
    const cardLayouts = [
        { pos: [-6.4, 2.3, -0.6], rot: [0.06, 0.38, -0.05], depth: 1.0 },
        { pos: [6.4, 2.2, -1.2], rot: [-0.04, -0.36, 0.06], depth: 0.9 },
        { pos: [-7.0, -1.8, -1.8], rot: [-0.08, 0.32, 0.04], depth: 0.75 },
        { pos: [6.9, -1.7, -0.9], rot: [0.05, -0.34, -0.05], depth: 1.1 },
        { pos: [-3.9, 3.7, -4.4], rot: [0.12, 0.18, -0.03], depth: 0.55 },
        { pos: [3.9, -3.5, -4.1], rot: [-0.1, -0.2, 0.04], depth: 0.6 },
    ];

    const glassGeo = new THREE.BoxGeometry(3.4, 2.2, 0.09);
    const edgeGeo = new THREE.EdgesGeometry(glassGeo);
    const cardItems = [];

    cardsToBuild.slice(0, 6).forEach((cert, i) => {
        const layout = cardLayouts[i % cardLayouts.length];
        const holder = new THREE.Group();
        holder.position.set(...layout.pos);
        holder.rotation.set(...layout.rot);

        // Translucent frosted glass slab
        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0xEAE6DF,
            roughness: 0.22,
            metalness: 0.12,
            transparent: true,
            opacity: 0.14,
            clearcoat: 1.0,
            clearcoatRoughness: 0.12,
            reflectivity: 0.9,
        });
        const slab = new THREE.Mesh(glassGeo, glassMat);
        holder.add(slab);

        // Brass wireframe rim
        const edgeMat = new THREE.LineBasicMaterial({
            color: 0xC4A47C,
            transparent: true,
            opacity: 0.72,
        });
        holder.add(new THREE.LineSegments(edgeGeo, edgeMat));

        // Certificate face texture on front & subtle mirrored plate on back
        const faceTex = buildCardTexture(cert);
        const faceGeo = new THREE.PlaneGeometry(3.26, 2.06);
        const faceMat = new THREE.MeshBasicMaterial({
            map: faceTex,
            transparent: true,
            opacity: 0.92,
        });
        const frontFace = new THREE.Mesh(faceGeo, faceMat);
        frontFace.position.z = 0.052;
        holder.add(frontFace);

        const backMat = new THREE.MeshBasicMaterial({
            color: 0x0B0C0E,
            transparent: true,
            opacity: 0.4,
        });
        const backFace = new THREE.Mesh(faceGeo, backMat);
        backFace.position.z = -0.052;
        backFace.rotation.y = Math.PI;
        holder.add(backFace);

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
        });
    });

    // --- 8. CURSOR TRACKING (smooth damped parallax + individual card tilt) ---
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };

    window.addEventListener("pointermove", (e) => {
        targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
        targetMouse.x = 0;
        targetMouse.y = 0;
    }, { passive: true });

    // --- 9. SCROLL STATE: NIGHT (0) → DAY (1) ---
    const scrollState = { progress: 0 };
    const progressBar = document.getElementById("scroll-progress");
    const rootStyle = document.documentElement.style;
    const tempColor = new THREE.Color();

    const applyDayNight = (t) => {
        // Interpolate Night (#0B0C0E) → Day (#EAE6DF)
        tempColor.copy(COLORS.night).lerp(COLORS.day, t);
        scene.background.copy(tempColor);
        scene.fog.color.copy(tempColor);

        // Update CSS custom properties so header + body match seamlessly
        const hex = `#${tempColor.getHexString()}`;
        rootStyle.setProperty("--sky-bg", hex);

        // Switch ink at midpoint (smooth readability across twilight)
        const inkIsDark = t > 0.52;
        rootStyle.setProperty("--sky-ink", inkIsDark ? "#0B0C0E" : "#EAE6DF");
        rootStyle.setProperty(
            "--sky-border",
            inkIsDark ? "rgba(11, 12, 14, 0.14)" : "rgba(234, 230, 223, 0.14)"
        );
        document.body.classList.toggle("is-day", inkIsDark);

        // Lighting shifts from moody night to bright warm day
        ambientLight.intensity = 0.45 + t * 0.95;
        cursorLight.intensity = 4.2 - t * 1.6;

        // Stars gently vanish as morning arrives
        starMat.opacity = Math.max(0, 0.65 * (1 - t * 1.35));

        // Celestial orb arcs across the sky (Moon → Sun)
        orbMesh.position.x = 5.2 - t * 10.4;
        orbMesh.position.y = 3.1 + Math.sin(t * Math.PI) * 2.2;
        orbMesh.position.z = -9.5 - t * 2.0;
        orbMat.color.copy(COLORS.day).lerp(COLORS.accent, t * 0.65);
        orbMat.emissiveIntensity = 0.16 + t * 0.65;
        haloMat.opacity = 0.42 - t * 0.18;

        // Glass cards gently drift back & soften as you leave the hero
        const cardFade = Math.max(0.28, 1 - t * 0.65);
        cardGroup.position.y = t * 2.2;
        cardGroup.position.z = -t * 3.5;
        cardItems.forEach((item) => {
            item.faceMat.opacity = 0.92 * cardFade;
            item.edgeMat.opacity = 0.72 * cardFade;
            item.glassMat.opacity = 0.14 * cardFade;
        });

        // Header scroll progress bar
        if (progressBar) {
            progressBar.style.width = `${Math.round(t * 1000) / 10}%`;
        }
    };

    // Initialize at Night (progress = 0)
    applyDayNight(0);

    // --- 10. GSAP SCROLLTRIGGER INTEGRATION ---
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);

        // Smooth Night → Day transition across full document scroll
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

        // Subtle editorial entrance reveals for major sections (respect reduced motion)
        if (!prefersReducedMotion) {
            gsap.utils.toArray("section:not(#hero)").forEach((sec) => {
                const heading = sec.querySelector("h2");
                if (heading) {
                    gsap.from(heading, {
                        y: 32,
                        opacity: 0,
                        duration: 0.75,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: sec,
                            start: "top 82%",
                            once: true,
                        },
                    });
                }
            });
        }
    } else {
        // Fallback if GSAP CDN fails to load
        window.addEventListener("scroll", () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const t = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            applyDayNight(t);
        }, { passive: true });
    }

    // --- 11. RESPONSIVE RESIZE ---
    const onResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);

        // Tuck cards slightly closer on narrow viewports so they stay framed
        const spread = w < 768 ? 0.56 : w < 1100 ? 0.78 : 1.0;
        cardItems.forEach((item) => {
            item.spread = spread;
        });
    };
    cardItems.forEach((item) => { item.spread = window.innerWidth < 768 ? 0.56 : window.innerWidth < 1100 ? 0.78 : 1.0; });
    window.addEventListener("resize", onResize, { passive: true });

    // --- 12. ANIMATION LOOP ---
    const clock = new THREE.Clock();

    const animate = () => {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        // Smooth damped cursor follow
        currentMouse.x += (targetMouse.x - currentMouse.x) * 0.07;
        currentMouse.y += (targetMouse.y - currentMouse.y) * 0.07;

        // Cursor-following specular brass light
        cursorLight.position.x = currentMouse.x * 7.5;
        cursorLight.position.y = currentMouse.y * 4.5;

        // Gentle constellation parallax toward cursor
        cardGroup.rotation.y = currentMouse.x * 0.12;
        cardGroup.rotation.x = -currentMouse.y * 0.08;

        // Animate each 3D glass certificate card
        cardItems.forEach((item) => {
            const floatY = prefersReducedMotion ? 0 : Math.sin(t * 0.75 + item.phase) * 0.18;
            const spread = item.spread || 1.0;

            item.holder.position.x = item.basePos.x * spread + currentMouse.x * 0.55 * item.depth;
            item.holder.position.y = item.basePos.y + floatY + currentMouse.y * 0.4 * item.depth;

            // Each card tilts smoothly toward your cursor
            item.holder.rotation.y = item.baseRot.y + currentMouse.x * 0.28 * item.depth;
            item.holder.rotation.x = item.baseRot.x - currentMouse.y * 0.22 * item.depth;
        });

        // Subtle star drift
        if (!prefersReducedMotion) {
            starField.rotation.y = t * 0.012 + currentMouse.x * 0.03;
            starField.rotation.x = currentMouse.y * 0.02;
        }

        renderer.render(scene, camera);
    };

    animate();
})();
