import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const canvas = document.querySelector("#engine-canvas");
const section = document.querySelector("#power");

if (canvas && section) {

    // SCENE SETUP
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        38,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        100
    );

    camera.position.set(0, 0.3, 8.5);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;

    // LIGHTING
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const orangeLight = new THREE.PointLight(0xff5a1f, 35, 12);
    orangeLight.position.set(3, 2, 3);
    scene.add(orangeLight);

    const whiteLight = new THREE.PointLight(0xffffff, 28, 15);
    whiteLight.position.set(-3, 2, 4);
    scene.add(whiteLight);

    const backLight = new THREE.PointLight(0xff3b0a, 45, 10);
    backLight.position.set(0, -2, -3);
    scene.add(backLight);

    // MATERIALS
    const metal = new THREE.MeshStandardMaterial({
        color: 0x55585c,
        metalness: 0.9,
        roughness: 0.28
    });

    const darkMetal = new THREE.MeshStandardMaterial({
        color: 0x17191c,
        metalness: 0.85,
        roughness: 0.35
    });

    const orange = new THREE.MeshStandardMaterial({
        color: 0xff5a1f,
        metalness: 0.65,
        roughness: 0.25
    });

    const silver = new THREE.MeshStandardMaterial({
        color: 0xb8bec4,
        metalness: 1,
        roughness: 0.2
    });

    // ENGINE GROUP
    const engine = new THREE.Group();
    scene.add(engine);

    // HELPER: ADD MESH
    function addMesh(geometry, material, position, rotation = [0, 0, 0]) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...position);
        mesh.rotation.set(...rotation);
        engine.add(mesh);
        return mesh;
    }

    // MAIN ENGINE BLOCK
    addMesh(
        new THREE.BoxGeometry(2.1, 1.65, 1.15),
        darkMetal,
        [0, 0, 0]
    );

    // CYLINDER BODY
    const cylinder = addMesh(
        new THREE.CylinderGeometry(0.62, 0.75, 1.35, 12),
        metal,
        [0, 0.85, 0],
        [0, 0, 0]
    );

    // CYLINDER HEAD
    addMesh(
        new THREE.BoxGeometry(1.45, 0.48, 1.25),
        silver,
        [0, 1.55, 0]
    );

    // ORANGE ENGINE COVER
    addMesh(
        new THREE.CylinderGeometry(0.7, 0.7, 0.16, 48),
        orange,
        [0.65, -0.15, 0.65],
        [Math.PI / 2, 0, 0]
    );

    // INNER ENGINE COVER
    addMesh(
        new THREE.TorusGeometry(0.48, 0.035, 12, 48),
        silver,
        [0.65, -0.15, 0.76],
        [Math.PI / 2, 0, 0]
    );

    // ENGINE BOLTS
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;

        addMesh(
            new THREE.SphereGeometry(0.045, 12, 12),
            silver,
            [
                0.65 + Math.cos(angle) * 0.57,
                -0.15 + Math.sin(angle) * 0.57,
                0.78
            ]
        );
    }

    // COOLING FINS
    for (let i = 0; i < 7; i++) {
        addMesh(
            new THREE.BoxGeometry(1.15, 0.055, 1.2),
            metal,
            [0, 0.65 + i * 0.13, 0]
        );
    }

    // EXHAUST HEADER PIPE
    const pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.45, -0.5, 0.55),
        new THREE.Vector3(-1.05, -0.85, 0.55),
        new THREE.Vector3(-1.35, -0.35, 0.55),
        new THREE.Vector3(-1.1, 0.1, 0.55)
    ]);

    const pipe = new THREE.Mesh(
        new THREE.TubeGeometry(pipeCurve, 48, 0.11, 12, false),
        silver
    );

    engine.add(pipe);

    // SIDE MECHANICAL DETAILS
    addMesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.18, 32),
        darkMetal,
        [-1.12, -0.4, 0.25],
        [Math.PI / 2, 0, 0]
    );

    addMesh(
        new THREE.TorusGeometry(0.28, 0.045, 12, 32),
        orange,
        [-1.12, -0.4, 0.36],
        [Math.PI / 2, 0, 0]
    );

    // ENGINE MOUNTING POINTS
    [
        [-0.9, 0.7, 0.62],
        [0.9, 0.7, 0.62],
        [-0.9, -0.65, 0.62],
        [0.9, -0.65, 0.62]
    ].forEach(position => {
        addMesh(
            new THREE.CylinderGeometry(0.12, 0.12, 0.16, 24),
            silver,
            position,
            [Math.PI / 2, 0, 0]
        );
    });

    // ENGINE POSITION
    engine.scale.setScalar(1.05);
    engine.rotation.set(-0.12, -0.35, 0.08);

    // MOUSE INTERACTION
    let mouseX = 0;
    let mouseY = 0;

    section.addEventListener("pointermove", (event) => {
        const rect = section.getBoundingClientRect();

        mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.5;
        mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.3;
    });

    // SCROLL ANIMATION
    let scrollProgress = 0;

    function updateScroll() {
        const rect = section.getBoundingClientRect();
        const total = section.offsetHeight - window.innerHeight;

        if (total > 0) {
            scrollProgress = THREE.MathUtils.clamp(
                -rect.top / total,
                0,
                1
            );
        }
    }

    window.addEventListener("scroll", updateScroll, { passive: true });

    // RESIZE
    function resizeRenderer() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    }

    window.addEventListener("resize", resizeRenderer);

    // ANIMATION LOOP
    function animate() {
        requestAnimationFrame(animate);

        const targetRotationY = -0.35 + mouseX + scrollProgress * 1.1;
        const targetRotationX = -0.12 + mouseY + scrollProgress * 0.18;

        engine.rotation.y += (targetRotationY - engine.rotation.y) * 0.035;
        engine.rotation.x += (targetRotationX - engine.rotation.x) * 0.035;

        const targetScale = 1.05 + scrollProgress * 0.18;
        engine.scale.lerp(
            new THREE.Vector3(targetScale, targetScale, targetScale),
            0.04
        );

        camera.position.z = 8.5 - scrollProgress * 0.65;

        renderer.render(scene, camera);
    }

    animate();
    resizeRenderer();
}