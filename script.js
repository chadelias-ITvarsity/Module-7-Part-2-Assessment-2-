let cities = [
    { name: "Auckland", country: "New Zealand", timezone: "Pacific/Auckland", flag: "🇳🇿", lat: -36.8, lon: 174.8 },
    { name: "Buenos Aires", country: "Argentina", timezone: "America/Argentina/Buenos_Aires", flag: "🇦🇷", lat: -34.6, lon: -58.4 },
    { name: "Cairo", country: "Egypt", timezone: "Africa/Cairo", flag: "🇪🇬", lat: 30.0, lon: 31.2 },
    { name: "Dubai", country: "United Arab Emirates", timezone: "Asia/Dubai", flag: "🇦🇪", lat: 25.2, lon: 55.3 },
    { name: "Johannesburg", country: "South Africa", timezone: "Africa/Johannesburg", flag: "🇿🇦", lat: -26.2, lon: 28.0 },
    { name: "London", country: "United Kingdom", timezone: "Europe/London", flag: "🇬🇧", lat: 51.5, lon: -0.1 },
    { name: "Los Angeles", country: "United States", timezone: "America/Los_Angeles", flag: "🇺🇸", lat: 34.0, lon: -118.2 },
    { name: "New York", country: "United States", timezone: "America/New_York", flag: "🇺🇸", lat: 40.7, lon: -74.0 },
    { name: "Paris", country: "France", timezone: "Europe/Paris", flag: "🇫🇷", lat: 48.9, lon: 2.3 },
    { name: "São Paulo", country: "Brazil", timezone: "America/Sao_Paulo", flag: "🇧🇷", lat: -23.5, lon: -46.6 },
    { name: "Sydney", country: "Australia", timezone: "Australia/Sydney", flag: "🇦🇺", lat: -33.9, lon: 151.2 },
    { name: "Tokyo", country: "Japan", timezone: "Asia/Tokyo", flag: "🇯🇵", lat: 35.7, lon: 139.7 }
];

let popupInterval = null;

// ==========================
// CITY LIST (UPDATED CLASSES)
// ==========================

function renderCities() {

    const container = document.getElementById('cities-list');

    container.innerHTML = '';

    cities.forEach(city => {

        const div = document.createElement('div');

        // NEW semantic class instead of Tailwind-heavy string
        div.className = "city-card";

        div.onclick = () => showPopup(city);

        div.innerHTML = `
            <div class="city-card-content">

                <div class="city-flag">
                    ${city.flag}
                </div>

                <div class="city-details">
                    <div class="city-name">${city.name}</div>
                    <div class="city-country">${city.country}</div>
                </div>

                <div class="city-time">
                    <div id="time-${city.name}" class="city-time-text"></div>
                </div>

            </div>
        `;

        container.appendChild(div);
    });
}

// ==========================
// TIME UPDATES
// ==========================

function updateTimes() {

    const now = new Date();

    document.getElementById('local-time').textContent =
        new Intl.DateTimeFormat('en-US', {
            timeZone: 'Africa/Johannesburg',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).format(now);

    document.getElementById('local-date').textContent =
        new Intl.DateTimeFormat('en-US', {
            timeZone: 'Africa/Johannesburg',
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        }).format(now);

    cities.forEach(city => {

        const el = document.getElementById(`time-${city.name}`);

        if (el) {
            el.textContent =
                new Intl.DateTimeFormat('en-US', {
                    timeZone: city.timezone,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false
                }).format(now);
        }
    });
}

// ==========================
// POPUP (UPDATED CLASSES)
// ==========================

function showPopup(city) {

    if (popupInterval) clearInterval(popupInterval);

    document.getElementById('popup-flag').textContent = city.flag;
    document.getElementById('popup-name').textContent = city.name;
    document.getElementById('popup-country').textContent = city.country;

    const timeEl = document.getElementById('popup-time');

    const updateTime = () => {
        timeEl.textContent =
            new Intl.DateTimeFormat('en-US', {
                timeZone: city.timezone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            }).format(new Date());
    };

    updateTime();

    popupInterval = setInterval(updateTime, 1000);

    document.getElementById('city-popup').classList.remove('hidden');
}

function closePopup() {

    if (popupInterval) clearInterval(popupInterval);

    popupInterval = null;

    document.getElementById('city-popup').classList.add('hidden');
}

// ==========================
// 3D GLOBE (UNCHANGED)
// ==========================

let scene,
    camera,
    renderer,
    controls,
    earthMesh,
    cloudsMesh,
    cityMarkers = [];

function latLonToVector(lat, lon, r = 1.02) {

    const phi = (90 - lat) * Math.PI / 180;
    const theta = (lon + 180) * Math.PI / 180;

    return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
    );
}

function initGlobe() {

    const container = document.getElementById('globe-container');

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
        48,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    camera.position.set(0, 0, 3.3);

    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.enableZoom = false;
    controls.zoomSpeed = 0;

    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(5, 3, 5);
    scene.add(sun);

    const loader = new THREE.TextureLoader();

    const earthGeometry = new THREE.SphereGeometry(1, 128, 128);

    const earthMaterial = new THREE.MeshPhongMaterial({
        shininess: 18,
        specular: new THREE.Color(0x333333)
    });

    earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    scene.add(earthMesh);

    loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
        (texture) => {
            earthMaterial.map = texture;
            earthMaterial.needsUpdate = true;
        }
    );

    loader.load('https://threejs.org/examples/textures/planets/earth_bump_2048.jpg',
        (texture) => {
            earthMaterial.bumpMap = texture;
            earthMaterial.bumpScale = 0.04;
            earthMaterial.needsUpdate = true;
        }
    );

    loader.load('https://threejs.org/examples/textures/planets/earth_specular_2048.jpg',
        (texture) => {
            earthMaterial.specularMap = texture;
            earthMaterial.needsUpdate = true;
        }
    );

    const cloudMaterial = new THREE.MeshPhongMaterial({
        transparent: true,
        opacity: 0.35,
        depthWrite: false
    });

    cloudsMesh = new THREE.Mesh(
        new THREE.SphereGeometry(1.01, 128, 128),
        cloudMaterial
    );

    scene.add(cloudsMesh);

    loader.load(
        'https://threejs.org/examples/textures/planets/earth_clouds_1024.png',
        (texture) => {
            cloudMaterial.map = texture;
            cloudMaterial.needsUpdate = true;
        }
    );

    cities.forEach(city => {

        const pos = latLonToVector(city.lat, city.lon);

        const marker = new THREE.Mesh(
            new THREE.SphereGeometry(0.024, 20, 20),
            new THREE.MeshBasicMaterial({ color: 0xff2255 })
        );

        marker.position.copy(pos);
        marker.userData = city;

        earthMesh.add(marker);
        cityMarkers.push(marker);
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    container.addEventListener('click', (e) => {

        const rect = container.getBoundingClientRect();

        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(cityMarkers);

        if (intersects.length > 0) {
            showPopup(intersects[0].object.userData);
        }
    });

    function animate() {

        requestAnimationFrame(animate);

        controls.update();

        earthMesh.rotation.y += 0.0009;
        cloudsMesh.rotation.y += 0.001;

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {

        camera.aspect =
            container.clientWidth / container.clientHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

function initialize() {
    renderCities();
    initGlobe();
    updateTimes();
    setInterval(updateTimes, 1000);
}

window.onload = initialize;