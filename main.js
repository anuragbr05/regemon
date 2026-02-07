/* ============================================
   Rose Day 3D Website - Main JavaScript
   ============================================ */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    initFloatingPetals();
    initScrollAnimations();
    initButtonEffects();
    initCardAnimations();
});

/* ============================================
   Three.js 3D Rose
   ============================================ */
function initThreeJS() {
    const canvas = document.getElementById('rose-canvas');
    const container = document.getElementById('rose-container');

    if (!canvas || !container) return;

    // Scene setup
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.z = 5;
    camera.position.y = 0.5;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfce7f3, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(5, 5, 5);
    mainLight.castShadow = true;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xffc0cb, 0.4);
    fillLight.position.set(-5, 3, -5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xff69b4, 0.5);
    rimLight.position.set(0, 5, -3);
    scene.add(rimLight);

    // Rose group
    const roseGroup = new THREE.Group();
    scene.add(roseGroup);

    // Rose materials
    const petalMaterial = new THREE.MeshStandardMaterial({
        color: 0xe63971,
        roughness: 0.4,
        metalness: 0.1,
        side: THREE.DoubleSide
    });

    const innerPetalMaterial = new THREE.MeshStandardMaterial({
        color: 0xc9184a,
        roughness: 0.3,
        metalness: 0.1,
        side: THREE.DoubleSide
    });

    const stemMaterial = new THREE.MeshStandardMaterial({
        color: 0x228b22,
        roughness: 0.6,
        metalness: 0.05
    });

    // Create layered petals
    function createPetal(scale, curveIntensity) {
        const shape = new THREE.Shape();
        const width = 0.5 * scale;
        const height = 0.8 * scale;

        shape.moveTo(0, 0);
        shape.bezierCurveTo(
            width * 0.8, height * 0.3,
            width, height * 0.8,
            0, height
        );
        shape.bezierCurveTo(
            -width, height * 0.8,
            -width * 0.8, height * 0.3,
            0, 0
        );

        const extrudeSettings = {
            depth: 0.02,
            bevelEnabled: true,
            bevelThickness: 0.01,
            bevelSize: 0.01,
            bevelSegments: 3
        };

        const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);

        // Add curve to petal
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const y = positions.getY(i);
            const curve = Math.sin((y / height) * Math.PI) * curveIntensity;
            positions.setZ(i, positions.getZ(i) + curve);
        }
        geometry.computeVertexNormals();

        return geometry;
    }

    // Inner petals
    for (let layer = 0; layer < 3; layer++) {
        const petalsInLayer = 5 + layer * 2;
        const layerRadius = 0.1 + layer * 0.15;
        const layerHeight = 0.3 - layer * 0.1;

        for (let i = 0; i < petalsInLayer; i++) {
            const angle = (i / petalsInLayer) * Math.PI * 2 + layer * 0.3;
            const petalGeometry = createPetal(0.4 + layer * 0.1, 0.15 + layer * 0.05);
            const petal = new THREE.Mesh(petalGeometry, layer < 2 ? innerPetalMaterial : petalMaterial);

            petal.position.x = Math.cos(angle) * layerRadius;
            petal.position.z = Math.sin(angle) * layerRadius;
            petal.position.y = layerHeight;

            petal.rotation.y = -angle + Math.PI / 2;
            petal.rotation.x = -0.3 - layer * 0.2;
            petal.rotation.z = (Math.random() - 0.5) * 0.2;

            roseGroup.add(petal);
        }
    }

    // Outer petals
    for (let layer = 0; layer < 3; layer++) {
        const petalsInLayer = 8 + layer * 2;
        const layerRadius = 0.5 + layer * 0.3;
        const layerHeight = -layer * 0.15;

        for (let i = 0; i < petalsInLayer; i++) {
            const angle = (i / petalsInLayer) * Math.PI * 2 + layer * 0.2;
            const petalGeometry = createPetal(0.6 + layer * 0.15, 0.2 + layer * 0.1);
            const petal = new THREE.Mesh(petalGeometry, petalMaterial);

            petal.position.x = Math.cos(angle) * layerRadius;
            petal.position.z = Math.sin(angle) * layerRadius;
            petal.position.y = layerHeight;

            petal.rotation.y = -angle + Math.PI / 2;
            petal.rotation.x = -0.8 - layer * 0.3;
            petal.rotation.z = (Math.random() - 0.5) * 0.3;

            roseGroup.add(petal);
        }
    }

    // Stem
    const stemGeometry = new THREE.CylinderGeometry(0.05, 0.08, 2, 16);
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    stem.position.y = -1.2;
    roseGroup.add(stem);

    // Position rose
    roseGroup.rotation.x = 0.3;
    roseGroup.position.y = 0.3;

    // Interaction
    let mouseX = 0;
    let mouseY = 0;
    container.addEventListener('mousemove', (event) => {
        const rect = container.getBoundingClientRect();
        mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    });

    function animate() {
        requestAnimationFrame(animate);
        const time = Date.now() * 0.001;

        roseGroup.rotation.y += (mouseX * 0.6 - roseGroup.rotation.y) * 0.03;
        roseGroup.rotation.x += (0.3 + mouseY * 0.4 - roseGroup.rotation.x) * 0.03;

        roseGroup.position.y = 0.3 + Math.sin(time) * 0.08;
        roseGroup.rotation.y += 0.003;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

function initFloatingPetals() {
    const container = document.getElementById('petals-container');
    if (!container) return;
    for (let i = 0; i < 25; i++) {
        const heart = document.createElement('div');
        heart.className = 'floating-petal';
        heart.style.left = `${Math.random() * 100}%`;
        heart.style.animationDelay = `${Math.random() * 20}s`;
        heart.style.animationDuration = `${8 + Math.random() * 12}s`;
        container.appendChild(heart);
    }
}

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('active');
        });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initButtonEffects() {
    const sendRoseBtn = document.getElementById('send-rose-btn');
    if (sendRoseBtn) {
        sendRoseBtn.addEventListener('click', () => {
            createRoseBurst(sendRoseBtn);
            const messageSection = document.getElementById('message');
            if (messageSection) {
                messageSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    const playBtn = document.getElementById('play-song-btn');
    const audio = document.getElementById('song-audio');
    if (playBtn && audio) {
        playBtn.addEventListener('click', () => {
            const playIcon = playBtn.querySelector('.play-icon');
            if (audio.paused) {
                audio.play();
                playBtn.classList.add('playing');
                playIcon.textContent = '⏸';
                playBtn.style.animation = 'pulse 1s ease-in-out infinite';
            } else {
                audio.pause();
                playBtn.classList.remove('playing');
                playIcon.textContent = '▶';
                playBtn.style.animation = 'none';
            }
        });

        audio.addEventListener('ended', () => {
            const playIcon = playBtn.querySelector('.play-icon');
            playBtn.classList.remove('playing');
            playIcon.textContent = '▶';
            playBtn.style.animation = 'none';
        });
    }
}

function createRoseBurst(originEl) {
    const container = document.getElementById('rose-burst-container');
    if (!container) return;

    const burstCount = 22;
    const rect = originEl ? originEl.getBoundingClientRect() : null;
    const startX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const startY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    for (let i = 0; i < burstCount; i++) {
        setTimeout(() => {
            const rose = document.createElement('span');
            rose.className = 'rose-burst';
            rose.textContent = '🌹';

            const angle = Math.random() * Math.PI * 2;
            const distance = 120 + Math.random() * 140;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance - 80;
            const scale = 0.6 + Math.random() * 0.9;
            const rotation = `${Math.random() * 140 - 70}deg`;

            rose.style.left = `${startX}px`;
            rose.style.top = `${startY}px`;
            rose.style.setProperty('--x', `${x}px`);
            rose.style.setProperty('--y', `${y}px`);
            rose.style.setProperty('--scale', scale);
            rose.style.setProperty('--rotation', rotation);

            container.appendChild(rose);

            setTimeout(() => rose.remove(), 1700);
        }, i * 35);
    }
}

function initCardAnimations() {
    document.querySelectorAll('.memory-card').forEach((card, i) => {
        card.style.transitionDelay = `${i * 0.1}s`;
    });
}
