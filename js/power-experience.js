import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

/* =========================================
   KTM POWER EXPERIENCE
   Procedural 3D Engine + Scroll Animation
========================================= */

const section = document.querySelector("#power");
const canvas = document.querySelector("#power-engine-canvas");

if (section && canvas) {

    // SCENE
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.035);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.1, 9.5);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    // LIGHTS
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));

    const orangeLight = new THREE.PointLight(0xff4b12, 65, 15);
    orangeLight.position.set(3, 2, 3);
    scene.add(orangeLight);

    const whiteLight = new THREE.PointLight(0xdce7ff, 45, 14);
    whiteLight.position.set(-4, 3, 4);
    scene.add(whiteLight);

    const backLight = new THREE.PointLight(0xff3b0a, 85, 12);
    backLight.position.set(0, -2, -4);
    scene.add(backLight);

    // MATERIALS
    const materials = {
        black: new THREE.MeshStandardMaterial({
            color: 0x17191c,
            metalness: 0.85,
            roughness: 0.3
        }),

        metal: new THREE.MeshStandardMaterial({
            color: 0x737b82,
            metalness: 0.95,
            roughness: 0.22
        }),

        silver: new THREE.MeshStandardMaterial({
            color: 0xc1c6ca,
            metalness: 1,
            roughness: 0.18
        }),

        orange: new THREE.MeshStandardMaterial({
            color: 0xff501c,
            metalness: 0.7,
            roughness: 0.23,
            emissive: 0x5b1400,
            emissiveIntensity: 0.5
        }),

        rubber: new THREE.MeshStandardMaterial({
            color: 0x090909,
            roughness: 0.9
        })
    };

    // ENGINE ROOT
    const engine = new THREE.Group();
    scene.add(engine);

    const parts = {};

    // MESH HELPER
    function mesh(parent, geometry, material, position, rotation = [0, 0, 0]) {
        const object = new THREE.Mesh(geometry, material);
        object.position.set(...position);
        object.rotation.set(...rotation);
        parent.add(object);
        return object;
    }

    function group(name, position = [0, 0, 0]) {
        const object = new THREE.Group();
        object.position.set(...position);
        engine.add(object);
        parts[name] = object;
        return object;
    }

    // MAIN ENGINE CASING
    const casing = group("casing");

    mesh(
        casing,
        new THREE.BoxGeometry(2.1, 1.65, 1.3, 3, 3, 2),
        materials.black,
        [0, 0, 0]
    );

    mesh(
        casing,
        new THREE.BoxGeometry(1.4, 0.5, 1.36),
        materials.metal,
        [0, 1.05, 0]
    );

    // CYLINDER ASSEMBLY
    const cylinder = group("cylinder");

    mesh(
        cylinder,
        new THREE.CylinderGeometry(0.56, 0.68, 1.35, 32),
        materials.metal,
        [0, 0.95, 0]
    );

    mesh(
        cylinder,
        new THREE.CylinderGeometry(0.62, 0.62, 0.16, 32),
        materials.black,
        [0, 1.65, 0]
    );

    // COOLING FINS
    const fins = group("fins");

    for (let i = 0; i < 9; i++) {
        const fin = mesh(
            fins,
            new THREE.BoxGeometry(1.42, 0.055, 1.28),
            i % 2 ? materials.black : materials.silver,
            [0, 0.45 + i * 0.14, 0]
        );
        fin.scale.z = 0.95;
    }

    // CRANKCASE COVER
    const cover = group("cover");

    mesh(
        cover,
        new THREE.CylinderGeometry(0.7, 0.7, 0.2, 64),
        materials.orange,
        [0.65, -0.2, 0.76],
        [Math.PI / 2, 0, 0]
    );

    mesh(
        cover,
        new THREE.TorusGeometry(0.49, 0.035, 12, 48),
        materials.silver,
        [0.65, -0.2, 0.89],
        [Math.PI / 2, 0, 0]
    );

    mesh(
        cover,
        new THREE.CylinderGeometry(0.18, 0.18, 0.24, 32),
        materials.black,
        [0.65, -0.2, 0.9],
        [Math.PI / 2, 0, 0]
    );

    // COVER BOLTS
    for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;

        mesh(
            cover,
            new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12),
            materials.silver,
            [
                0.65 + Math.cos(angle) * 0.58,
                -0.2 + Math.sin(angle) * 0.58,
                0.91
            ],
            [Math.PI / 2, 0, 0]
        );
    }

    // EXHAUST PIPE
    const exhaust = group("exhaust");

    const exhaustCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.65, -0.35, 0.35),
        new THREE.Vector3(-1.1, -0.8, 0.35),
        new THREE.Vector3(-1.6, -0.55, 0.35),
        new THREE.Vector3(-1.45, 0.05, 0.35)
    ]);

    mesh(
        exhaust,
        new THREE.TubeGeometry(exhaustCurve, 60, 0.115, 16, false),
        materials.silver,
        [0, 0, 0]
    );

    // GEAR ASSEMBLY
    const gears = group("gears");

    for (let i = 0; i < 3; i++) {
        const radius = [0.34, 0.2, 0.13][i];

        const gear = mesh(
            gears,
            new THREE.TorusGeometry(radius, 0.035, 10, 32),
            materials.silver,
            [-0.7 + i * 0.32, -0.48 + i * 0.12, 0.77],
            [Math.PI / 2, 0, 0]
        );

        for (let j = 0; j < 8; j++) {
            const angle = (j / 8) * Math.PI * 2;

            mesh(
                gears,
                new THREE.BoxGeometry(0.07, 0.08, 0.09),
                materials.metal,
                [
                    -0.7 + i * 0.32 + Math.cos(angle) * radius,
                    -0.48 + i * 0.12 + Math.sin(angle) * radius,
                    0.77
                ]
            );
        }
    }

    // UPPER HEAD ASSEMBLY
    const head = group("head");

    mesh(
        head,
        new THREE.BoxGeometry(1.5, 0.36, 1.42),
        materials.silver,
        [0, 1.85, 0]
    );

    mesh(
        head,
        new THREE.CylinderGeometry(0.24, 0.24, 0.35, 32),
        materials.black,
        [0, 2.1, 0]
    );

    // SMALL METALLIC DETAILS
    const details = group("details");

    for (let i = 0; i < 6; i++) {
        mesh(
            details,
            new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12),
            materials.orange,
            [
                -0.75 + (i % 3) * 0.75,
                0.7 - Math.floor(i / 3) * 1.15,
                0.72
            ],
            [Math.PI / 2, 0, 0]
        );
    }

    // METALLIC RINGS AROUND ENGINE
    const rings = new THREE.Group();
    engine.add(rings);

    for (let i = 0; i < 3; i++) {
        const ring = mesh(
            rings,
            new THREE.TorusGeometry(1.75 + i * 0.18, 0.008, 6, 120),
            new THREE.MeshBasicMaterial({
                color: i === 1 ? 0xff501c : 0x777777,
                transparent: true,
                opacity: 0.32 - i * 0.07
            }),
            [0, 0, -0.6 + i * 0.25],
            [Math.PI / 2.6, 0.15, 0]
        );
    }

    // FLOOR GLOW
    const floorGlow = new THREE.Mesh(
        new THREE.CircleGeometry(2.7, 64),
        new THREE.MeshBasicMaterial({
            color: 0xff3b0a,
            transparent: true,
            opacity: 0.08,
            depthWrite: false
        })
    );

    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.y = -2.2;
    engine.add(floorGlow);

    // EXPLODED VIEW START POSITIONS
    const startPositions = {};

    Object.keys(parts).forEach(name => {
        startPositions[name] = parts[name].position.clone();
    });

    const explodedOffsets = {
        casing: [0, 0, 0],
        cylinder: [0, 1.15, 0],
        fins: [0, 1.8, -0.1],
        cover: [1.55, -0.3, 0.55],
        exhaust: [-1.8, -0.85, 0.3],
        gears: [-1.15, -0.2, 1.25],
        head: [0, 2.2, -0.3],
        details: [1.5, 0.65, 1.1]
    };

    // PARTICLES
    const particleCount = 140;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = (Math.random() - 0.5) * 9;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }

    particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(particlePositions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
        color: 0xff6a32,
        size: 0.018,
        transparent: true,
        opacity: 0.65,
        depthWrite: false
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // SCROLL PROGRESS
    let progress = 0;
    let targetProgress = 0;

    const intro = section.querySelector(".power-intro");
    const ending = section.querySelector(".power-ending");

    function getScrollProgress() {
        const sectionRect = section.getBoundingClientRect();

        const start = intro.offsetHeight;
        const end = section.offsetHeight - ending.offsetHeight;
        const travelled = window.innerHeight - sectionRect.top - start;
        const distance = end - start;

        targetProgress = THREE.MathUtils.clamp(
            travelled / Math.max(distance, 1),
            0,
            1
        );
    }

    let scrollFrame = 0;

    function requestScrollProgress() {
        if (scrollFrame) return;

        scrollFrame = requestAnimationFrame(() => {
            scrollFrame = 0;
            getScrollProgress();
        });
    }

    window.addEventListener("scroll", requestScrollProgress, { passive: true });

    getScrollProgress();

    // MOUSE MOVEMENT
    let mouseX = 0;
    let mouseY = 0;

    section.addEventListener("pointermove", event => {
        const rect = section.getBoundingClientRect();

        mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.6;
        mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
    });

    // TEXT STATES
    const title = document.querySelector("#power-title");
    const description = document.querySelector("#power-description");
    const counter = document.querySelector(".power-counter");
    const progressBar = document.querySelector(".power-progress span");

    const states = [
        {
            title: "THE<br>HEART.",
            description: "A compact powerhouse engineered for instant response and an uncompromising riding experience.",
            counter: "01 / 03"
        },
        {
            title: "PURE<br>MECHANICS.",
            description: "Every component works in harmony. Precision, cooling and engineering come together.",
            counter: "02 / 03"
        },
        {
            title: "POWER<br>UNLEASHED.",
            description: "The mechanical heart revealed. Performance engineered to deliver an intense riding experience.",
            counter: "03 / 03"
        }
    ];

    let currentState = -1;

    function updateText(value) {
        const index = value < 0.33 ? 0 : value < 0.72 ? 1 : 2;

        if (index === currentState) return;

        currentState = index;

        title.innerHTML = states[index].title;
        description.textContent = states[index].description;
        counter.textContent = states[index].counter;
    }

    // ANIMATION LOOP
    const clock = new THREE.Clock();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let loopRunning = false;

    function animatePowerScene() {
        if (reduceMotion) {
            progress = targetProgress;
        } else {
            progress += (targetProgress - progress) * 0.055;
        }

        const elapsed = clock.getElapsedTime();

        // Exploded engine animation
        Object.keys(parts).forEach(name => {
            const part = parts[name];
            const start = startPositions[name];
            const offset = explodedOffsets[name];

            const explode = THREE.MathUtils.smoothstep(progress, 0.28, 0.78);

            part.position.set(
                start.x + offset[0] * explode,
                start.y + offset[1] * explode,
                start.z + offset[2] * explode
            );
        });

        // Engine rotation
        engine.rotation.y = -0.35 + progress * 1.1 + mouseX * 0.35;
        engine.rotation.x = -0.12 + mouseY * 0.3 + Math.sin(elapsed * 0.5) * 0.018;

        // Camera movement
        const zoom = THREE.MathUtils.smoothstep(progress, 0.05, 0.85);

        camera.position.z = 9.5 - zoom * 1.2;
        camera.position.x += (mouseX * 0.45 - camera.position.x) * 0.025;
        camera.position.y += ((0.1 - mouseY * 0.35) - camera.position.y) * 0.025;

        // Rings
        rings.rotation.z = elapsed * 0.08 + progress * 0.6;
        rings.rotation.x = 0.2 + mouseY * 0.15;

        // Particles
        particles.rotation.y = elapsed * 0.025;
        particles.rotation.x = mouseY * 0.08;

        // Lighting
        orangeLight.intensity = 55 + (reduceMotion ? 0 : Math.sin(elapsed * 1.5) * 10);
        backLight.intensity = 70 + progress * 30;

        // Floor glow
        floorGlow.material.opacity = 0.06 + progress * 0.08;

        // Progress UI
        progressBar.style.width = `${progress * 100}%`;

        updateText(progress);

        renderer.render(scene, camera);
    }

    const observer = new IntersectionObserver(entries => {
        const isVisible = entries[0].isIntersecting;

        if (isVisible && !loopRunning) {
            loopRunning = true;
            renderer.setAnimationLoop(animatePowerScene);
        } else if (!isVisible && loopRunning) {
            loopRunning = false;
            renderer.setAnimationLoop(null);
        }
    }, { rootMargin: "100px 0px", threshold: 0 });

    observer.observe(section);

    // RESIZE
    function resizePowerScene() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    }

    const resizeObserver = new ResizeObserver(resizePowerScene);
    resizeObserver.observe(canvas);
    resizePowerScene();
}