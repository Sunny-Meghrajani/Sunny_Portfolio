// Contact: particle Earth beside the form; the form changes its shape and colour
(function () {
    // Web app address from the Google Sheet's Apps Script (ends with /exec)
    const SHEET_URL = "https://script.google.com/macros/s/AKfycbwoQ_jCsOjbxxwXtGC97lEfO4bHUmWPRjIB8g7faNh6rXvC-8Ui0Pm89593VkOfO_9Sfg/exec";

    const section = document.getElementById("contact");
    const stage = section.querySelector(".contact-stage");
    const form = section.querySelector("form");
    const stacked = window.matchMedia("(max-width: 1024px)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!window.gsap) return;

    const globe = { start() {}, leave() {}, done() {} };   // filled in when the globe is ready

    // Inside a button: label -> dots -> paper plane -> loop and out -> tick
    function buttonPlane(button) {
        const text = button.textContent;
        button.innerHTML = "<span></span><canvas aria-hidden=\"true\"></canvas>";
        const label = button.querySelector("span");
        const canvas = button.querySelector("canvas");
        const pen = canvas.getContext("2d");
        label.textContent = text;
        const COUNT = 900;
        let width, height, dots;

        // Dots cover whatever is drawn, in button pixels
        function sample(draw) {
            const paper = document.createElement("canvas");
            paper.width = width;
            paper.height = height;
            const ink = paper.getContext("2d");
            ink.lineCap = ink.lineJoin = "round";
            draw(ink);
            const data = ink.getImageData(0, 0, width, height).data;
            const list = [];
            for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 110) list.push([x, y]);
            return list;
        }
        const send = (list, moveX = 0) => dots.forEach((dot) => {
            const [x, y] = list[Math.floor(Math.random() * list.length)];
            dot.tx = x + Math.random() - 0.5 + moveX;
            dot.ty = y + Math.random() - 0.5;
        });

        function play({ result, onLeave, onFail, onDone }) {
            const ratio = Math.min(2, devicePixelRatio);
            width = button.clientWidth;
            height = button.clientHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            pen.setTransform(ratio, 0, 0, ratio, 0, 0);
            const size = height * 0.3;
            const words = sample((ink) => {
                ink.font = `700 ${getComputedStyle(label).fontSize} Archivo, sans-serif`;
                ink.textAlign = "center"; ink.textBaseline = "middle";
                ink.fillText(text, width / 2, height / 2);
            });
            // Folded paper: far wing, dark fold, near wing
            const FOLDS = [["#ffffff", [1.1, 0, -0.95, -0.82, -0.5, -0.1]], ["#6f7a85", [1.1, 0, -0.5, -0.1, -0.7, 0.42, -0.4, 0.16]], ["#c3ced8", [1.1, 0, -0.4, 0.16, -0.85, 0.78]]];
            const paperPlane = (ink, x, y, angle, bank = 1) => {
                ink.save();
                ink.translate(x, y); ink.rotate(angle); ink.scale(size, size * bank);
                FOLDS.forEach(([colour, p]) => {
                    ink.fillStyle = colour;
                    ink.beginPath();
                    for (let n = 0; n < p.length; n += 2) ink.lineTo(p[n], p[n + 1]);
                    ink.fill();
                });
                ink.restore();
            };
            const shape = sample((ink) => paperPlane(ink, width / 2, height / 2, -0.12));

            // Flight path: a dip, one loop, then up and out on the right
            const startX = width * 0.16;
            const loopX = width * 0.5;
            const radius = height * 0.2;
            const road = [];
            const ease = (k) => (1 - Math.cos(k * Math.PI)) / 2;
            for (let k = 0; k < 1; k += 0.01) road.push([startX + (loopX - startX) * k, height / 2 + radius * ease(k)]);
            for (let k = 0; k < 1; k += 0.01) road.push([loopX + Math.sin(k * 6.283) * radius * 1.25 + k * radius * 1.6, height / 2 + Math.cos(k * 6.283) * radius]);
            const outX = loopX + radius * 1.6;
            for (let k = 0; k <= 1; k += 0.01) road.push([outX + (width + size * 2 - outX) * k, height / 2 + radius - radius * 2 * ease(k)]);
            const metres = [0];
            for (let n = 1; n < road.length; n++) metres.push(metres[n - 1] + Math.hypot(road[n][0] - road[n - 1][0], road[n][1] - road[n - 1][1]));
            const whole = metres[metres.length - 1];
            const at = (distance) => {
                let n = metres.findIndex((value) => value >= distance);
                n = Math.min(road.length - 2, Math.max(0, n < 0 ? road.length : n));
                return { x: road[n][0], y: road[n][1], angle: Math.atan2(road[n + 1][1] - road[n][1], road[n + 1][0] - road[n][0]) };
            };

            dots = Array.from({ length: COUNT }, () => {
                const [x, y] = words[Math.floor(Math.random() * words.length)];
                return { x, y, vx: 0, vy: 0, tx: x, ty: y, pull: 60 + Math.random() * 130, size: 0.8 + Math.random() * 0.9 };
            });
            const show = { dots: 1, plane: 0, back: 0, flight: 0, tick: 0, burst: 0 };
            const trail = [];
            let last = performance.now();
            let trailed = 0;
            pen.font = `700 ${getComputedStyle(label).fontSize} Archivo, sans-serif`;
            const tickX = width / 2 - pen.measureText("Message sent").width / 2 - 8;

            function draw() {
                const now = performance.now();
                const seconds = Math.min(0.033, (now - last) / 1000);
                last = now;
                pen.clearRect(0, 0, width, height);
                if (show.dots > 0) {
                    const drag = Math.exp(-seconds * 13);
                    pen.fillStyle = "#ebf3ff";
                    dots.forEach((dot) => {
                        dot.vx = (dot.vx + (dot.tx - dot.x) * dot.pull * seconds * 2) * drag;
                        dot.vy = (dot.vy + (dot.ty - dot.y) * dot.pull * seconds * 2) * drag;
                        dot.x += dot.vx * seconds;
                        dot.y += dot.vy * seconds;
                        pen.globalAlpha = show.dots * (0.45 + dot.size * 0.3);
                        pen.fillRect(dot.x, dot.y, dot.size, dot.size);
                    });
                }
                const distance = show.flight * whole;
                while (show.flight > 0 && trailed < distance - size) {
                    trail.push({ ...at(trailed), born: now });
                    trailed += 7;
                }
                trail.forEach((spot, n) => {
                    const age = (now - spot.born) / 1100;
                    if (age >= 1) return;
                    pen.globalAlpha = (1 - age) * 0.9;
                    pen.fillStyle = n % 2 ? "#8fb4ff" : "#ffffff";
                    pen.beginPath(); pen.arc(spot.x, spot.y, 1.7 * (1 - age * 0.6), 0, 7); pen.fill();
                });
                if (show.plane > 0) {
                    pen.globalAlpha = show.plane;
                    if (show.flight > 0) {
                        const { x, y, angle } = at(distance);
                        paperPlane(pen, x, y, angle, 1 - 0.25 * Math.sin(show.flight * 9));
                    } else {
                        // Pulls back with its nose up, like a hand about to throw
                        paperPlane(pen, width / 2 + (startX - width / 2) * show.back, height / 2 + Math.sin(now / 220) * 2.5 * show.back, -0.12 - 0.3 * Math.sin(show.back * Math.PI));
                    }
                }
                if (show.tick > 0) {
                    const r = height * 0.19;
                    pen.save();
                    pen.translate(tickX, height / 2);
                    pen.globalAlpha = 1;
                    pen.strokeStyle = "#5feb9b"; pen.fillStyle = "#5feb9b";
                    pen.lineWidth = 2.4; pen.lineCap = pen.lineJoin = "round";
                    pen.beginPath(); pen.arc(0, 0, r, -1.57, -1.57 + 6.283 * Math.min(1, show.tick * 1.6)); pen.stroke();
                    const mark = r * 1.45;
                    pen.setLineDash([mark, mark]); pen.lineDashOffset = mark * (1 - Math.max(0, show.tick * 2 - 1));
                    if (show.tick > 0.5) { pen.beginPath(); pen.moveTo(-r * 0.42, r * 0.04); pen.lineTo(-r * 0.1, r * 0.36); pen.lineTo(r * 0.46, -r * 0.3); pen.stroke(); }
                    pen.globalAlpha = 1 - show.burst;
                    if (show.burst > 0) for (let n = 0; n < 10; n++) {
                        const way = r * (1.2 + show.burst * 0.9);
                        pen.beginPath(); pen.arc(Math.cos(n * 0.628) * way, Math.sin(n * 0.628) * way, 1.6, 0, 7); pen.fill();
                    }
                    pen.restore();
                }
                pen.globalAlpha = 1;
            }
            gsap.ticker.add(draw);
            button.classList.add("is-busy");
            gsap.set(label, { opacity: 0 });
            const story = gsap.timeline({ onComplete() { gsap.ticker.remove(draw); pen.clearRect(0, 0, width, height); onDone(); } })
                .add(() => send(shape), 0.12)
                .to(show, { plane: 1, duration: 0.3 }, 0.75)
                .to(show, { dots: 0, duration: 0.3 }, 0.85)
                .to(show, { back: 1, duration: 0.55, ease: "power2.inOut" }, 1.1)
                // The plane waits here until the sheet has answered
                .addPause("+=0", () => result.then((ok) => (ok ? story.play() : comeBack())))
                .to(show, { flight: 1, duration: 1.7, ease: "power1.in" })
                .add(onLeave)
                .set(show, { plane: 0 })
                .add(() => {
                    label.textContent = "Message sent";
                    gsap.set(label, { x: 34, color: "#e9fff2" });
                })
                .to(show, { tick: 1, duration: 0.7, ease: "power2.out" }, "+=0.1")
                .to(label, { opacity: 1, x: 18, duration: 0.5, ease: "power2.out" }, "<0.15")
                .to(show, { burst: 1, duration: 0.6, ease: "power2.out" }, "<0.2")
                .to([label, canvas], { opacity: 0, duration: 0.35 }, "+=2")
                .add(() => {
                    button.classList.remove("is-busy");
                    label.textContent = text;
                    gsap.set(label, { x: 0, color: "" });
                })
                .to(label, { opacity: 1, duration: 0.35 })
                .set(canvas, { opacity: 1 });

            function comeBack() {
                story.kill();
                gsap.to(show, { plane: 0, duration: 0.3, onComplete() {
                    gsap.ticker.remove(draw);
                    pen.clearRect(0, 0, width, height);
                    button.classList.remove("is-busy");
                    gsap.to(label, { opacity: 1, duration: 0.3 });
                    onFail();
                    onDone();
                } });
            }
        }
        return { play };
    }

    // --- Form: each message becomes a row in the Google Sheet ---
    const note = form.querySelector(".contact-note");
    const sender = buttonPlane(form.querySelector("button"));
    let sending = false;

    async function save(data) {
        // Local preview without an address only plays the animation
        if (!SHEET_URL) return /^(file:|http:\/\/(localhost|127\.))/.test(location.href);
        try {
            const answer = await fetch(SHEET_URL, { method: "POST", body: new URLSearchParams(data), signal: AbortSignal.timeout(20000) });
            return (await answer.json()).ok === true;
        } catch {
            return false;
        }
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (sending) return;
        sending = true;
        note.textContent = "";
        const result = save(new FormData(form));
        document.activeElement.blur();
        globe.start();
        sender.play({
            result,
            onLeave() { globe.leave(); form.reset(); },
            onFail() { note.textContent = "Message not sent. Please try again."; },
            onDone() { sending = false; globe.done(); }
        });
    });

    // Runs a loop only while its section is on screen
    function whileVisible(element, draw) {
        let frame = 0;
        let last = 0;
        function tick(now) {
            const seconds = Math.min(0.04, (now - last) / 1000);
            last = now;
            draw(now / 1000, seconds);
            frame = requestAnimationFrame(tick);
        }
        new IntersectionObserver((entries) => {
            cancelAnimationFrame(frame);
            if (!entries[entries.length - 1].isIntersecting) return;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        }).observe(element);
    }

    const NOISE = `
        vec3 flow(vec3 p, float t) {
            return vec3(
                sin(p.y * 2.3 + t) + cos(p.z * 1.7 - t * .7),
                sin(p.z * 2.1 - t * .8) + cos(p.x * 1.9 + t * .6),
                sin(p.x * 2.4 + t * .9) + cos(p.y * 1.6 - t)) * .5;
        }`;

    async function buildGlobe(THREE) {
        const RADIUS = 2;
        const RING = 2.56;
        // Globe and form are centred together with a small gap, on any screen
        const renderer = new THREE.WebGLRenderer({ canvas: stage.querySelector("canvas"), antialias: true });
        renderer.setClearColor("#050506");
        renderer.setPixelRatio(Math.min(1.75, devicePixelRatio));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        const view = { distance: 10, mouse: new THREE.Vector2(9, 9), world: new THREE.Vector3(99, 99, 0) };
        const side = section.querySelector(".contact-side");
        new ResizeObserver(() => {
            const width = stage.clientWidth;
            const height = stage.clientHeight;
            const wide = !stacked.matches;
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            const formWidth = wide ? side.offsetWidth : 0;
            const gap = wide ? 30 : 0;
            const room = wide ? Math.min(width * 0.94, 1480) - formWidth - gap : width * 0.96;
            const reach = Math.min(height * (wide ? 0.43 : 0.49), room / 2);   // ring radius in pixels
            view.distance = (RING * 0.9 * height) / (2 * Math.tan((17.5 * Math.PI) / 180) * reach);
            const left = (width - (reach * 2 + gap + formWidth)) / 2;
            const centre = wide ? left + reach : width / 2;
            Object.assign(view, { x: centre, y: height / 2, reach: reach * 0.95 });
            camera.setViewOffset(width, height, width / 2 - centre, 0, width, height);
            side.style.marginLeft = wide ? `${left + reach * 2 + gap}px` : "";
        }).observe(stage);
        const ray = new THREE.Raycaster();
        const flatPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        section.addEventListener("pointermove", (event) => {
            const box = stage.getBoundingClientRect();
            // The mouse works only on the globe and a little around it
            view.over = event.target.closest(".contact-stage") !== null
                && Math.hypot(event.clientX - box.left - view.x, event.clientY - box.top - view.y) < view.reach;
            stage.style.cursor = view.over ? "grab" : "";
            if (!view.over) { view.world.set(99, 99, 0); return; }
            view.mouse.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
            ray.setFromCamera(view.mouse, camera);
            ray.ray.intersectPlane(flatPlane, view.world);
        });
        section.addEventListener("pointerleave", () => view.world.set(99, 99, 0));
        const COUNT = innerWidth < 860 ? 12000 : 30000;
        const LAND = Math.floor(COUNT * 0.76);
        const world = new THREE.Group();   // everything, follows the mouse a little
        const earth = new THREE.Group();   // turns: dots, pin and signals
        scene.add(world);
        world.add(earth);

        const place = (lat, lon, radius = RADIUS) => {
            const up = (lat * Math.PI) / 180;
            const turn = (lon * Math.PI) / 180;
            return new THREE.Vector3(Math.cos(up) * Math.sin(turn), Math.sin(up), Math.cos(up) * Math.cos(turn)).multiplyScalar(radius);
        };
        const home = place(22.3, 71.5);
        const homeWay = home.clone().normalize();

        // --- Places for the dots: land from a map, other shapes from drawings ---
        const land = await new Promise((done) => {
            const map = new Image();
            map.crossOrigin = "anonymous";
            map.onerror = () => done([]);
            map.onload = () => {
                const paper = document.createElement("canvas");
                paper.width = 1440;
                paper.height = 720;
                const ink = paper.getContext("2d", { willReadFrequently: true });
                ink.drawImage(map, 0, 0, 1440, 720);
                const data = ink.getImageData(0, 0, 1440, 720).data;
                const list = [];
                for (let lat = -58; lat < 83; lat += 0.72) {
                    const step = 0.72 / Math.cos((lat * Math.PI) / 180);
                    for (let lon = -180; lon < 180; lon += step) {
                        if (data[(Math.floor((90 - lat) * 4) * 1440 + Math.floor((lon + 180) * 4)) * 4] < 90) list.push(place(lat, lon));
                    }
                }
                // Mixed order, so any part of the list covers the whole world
                for (let i = list.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [list[i], list[j]] = [list[j], list[i]];
                }
                done(list);
            };
            map.src = "https://unpkg.com/three-globe@2.31.1/example/img/earth-water.png";
        });

        function points(draw) {
            const paper = document.createElement("canvas");
            paper.width = paper.height = 300;
            const ink = paper.getContext("2d", { willReadFrequently: true });
            ink.translate(150, 150);
            ink.lineCap = ink.lineJoin = "round";
            draw(ink);
            const data = ink.getImageData(0, 0, 300, 300).data;
            const list = [];
            for (let y = 0; y < 300; y++) {
                for (let x = 0; x < 300; x++) if (data[(y * 300 + x) * 4 + 3] > 120) list.push((x - 150) / 74, (150 - y) / 74);
            }
            return list;
        }
        const drawings = {
            name: points((ink) => {
                ink.beginPath(); ink.arc(0, -50, 46, 0, 7); ink.fill();
                ink.beginPath(); ink.ellipse(0, 104, 96, 86, 0, Math.PI, 0); ink.fill();
            }),
            email: points((ink) => {
                ink.font = "700 262px Archivo, sans-serif";
                ink.textAlign = "center"; ink.textBaseline = "middle";
                ink.fillText("@", 0, 6);
            }),
            message: points((ink) => {
                ink.beginPath(); ink.roundRect(-122, -95, 244, 158, 46); ink.fill();
                ink.beginPath(); ink.moveTo(-70, 48); ink.lineTo(-84, 116); ink.lineTo(2, 54); ink.fill();
                ink.globalCompositeOperation = "destination-out";
                [-56, 0, 56].forEach((x) => { ink.beginPath(); ink.arc(x, -16, 17, 0, 7); ink.fill(); });
            })
        };

        function fill(name, target) {
            const list = drawings[name];
            for (let i = 0; i < COUNT; i++) {
                if (list) {
                    const pick = Math.floor(Math.random() * list.length / 2) * 2;
                    target[i * 3] = list[pick];
                    target[i * 3 + 1] = list[pick + 1];
                    target[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
                } else if (i < LAND && land.length) {
                    land[i % land.length].toArray(target, i * 3);
                } else {
                    const up = 1 - 2 * Math.random();
                    const turn = Math.random() * 6.283;
                    const ring = Math.sqrt(1 - up * up);
                    target[i * 3] = Math.cos(turn) * ring * RADIUS;
                    target[i * 3 + 1] = up * RADIUS;
                    target[i * 3 + 2] = Math.sin(turn) * ring * RADIUS;
                }
            }
        }

        const from = new Float32Array(COUNT * 3);
        const to = new Float32Array(COUNT * 3);
        const seed = new Float32Array(COUNT * 4).map(() => Math.random());
        const sea = new Float32Array(COUNT).map((_, i) => (i < LAND && land.length ? 0 : 1));
        fill("earth", to);
        for (let i = 0; i < from.length; i++) from[i] = (Math.random() - 0.5) * 14;
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(from, 3));
        geometry.setAttribute("to", new THREE.BufferAttribute(to, 3));
        geometry.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
        geometry.setAttribute("sea", new THREE.BufferAttribute(sea, 1));

        const silver = { value: 1 };       // 1 = the site's black, ice and gray
        const RIPPLES = 5;
        const values = {
            time: { value: 0 }, blend: { value: 0 }, flat_: { value: 0 }, mouse: { value: view.world },
            home: { value: homeWay }, ripples: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector2(9, 0)) },
            size: { value: 1 }, silver,
            colourA: { value: new THREE.Color("#4f7dff") }, colourB: { value: new THREE.Color("#d9e8ff") }
        };
        const cloud = new THREE.Points(geometry, new THREE.ShaderMaterial({
            uniforms: values, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: `
                attribute vec3 to; attribute vec4 seed; attribute float sea;
                uniform float time, blend, flat_, size, silver;
                uniform vec3 mouse, home, colourA, colourB;
                uniform vec2 ripples[${RIPPLES}];
                varying vec3 vColour; varying float vLight;
                ${NOISE}
                void main() {
                    // Each dot starts at its own moment and takes a swirling road
                    float k = clamp(blend * 1.7 - seed.x * .7, 0., 1.);
                    k = k * k * (3. - 2. * k);
                    float road = sin(k * 3.1416);
                    vec3 p = mix(position, to, k);
                    float a = road * (1.4 + seed.y);
                    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
                    p += flow(p * .8 + seed.yzw, time * 1.5) * road * 1.1;
                    p += flow(p * 1.6 + seed.xyz * .4, time * .8) * mix(.008, .03, flat_);
                    // Ripples run over the globe from India, or out from the middle of a shape
                    float far = mix(acos(clamp(dot(normalize(p + .001), home), -1., 1.)), length(p) * 1.25, flat_);
                    float lift = 0.;
                    for (int i = 0; i < ${RIPPLES}; i++) lift += exp(-pow((far - ripples[i].x) * 9., 2.)) * ripples[i].y;
                    lift = min(lift, 1.2);
                    p += normalize(p + .001) * lift * .32;
                    vec4 w = modelMatrix * vec4(p, 1.);
                    // The mouse gently pushes the closest dots aside
                    vec2 away = w.xy - mouse.xy;
                    float near = exp(-dot(away, away) * 16.) * smoothstep(-.4, .5, w.z + flat_);
                    w.xy += normalize(away + .001) * near * .11 + vec2(-away.y, away.x) * near * .5;
                    w.z += near * seed.z * .15;
                    vec4 eye = viewMatrix * w;
                    gl_Position = projectionMatrix * eye;
                    float land = mix(1. - sea * .3, 1., flat_);
                    gl_PointSize = size * (.62 + seed.z * seed.z * 1.1) * (1. + lift * .8) * land / -eye.z;
                    float shade = clamp(p.y * .27 + .5 + (seed.w - .5) * .5, 0., 1.);
                    vColour = mix(colourA, colourB, shade);
                    vColour = mix(vColour, vec3(1., .5, .95), exp(-far * far * 7.) * .85 * (1. - flat_));
                    vColour = mix(vColour, vec3(1.), clamp(lift + near * .25, 0., 1.));
                    vColour = mix(vColour, vec3(.93, .97, 1.) * min(1., dot(vColour, vec3(.3, .5, .3)) * 1.25), silver);
                    vLight = (.55 + .45 * seed.x) * (.78 + .22 * sin(time * 3. + seed.y * 40.));
                    vLight *= mix(1. - sea * .38, .72, flat_);
                }`,
            fragmentShader: `
                varying vec3 vColour; varying float vLight;
                void main() {
                    float light = smoothstep(.5, .06, length(gl_PointCoord - .5));
                    gl_FragColor = vec4(vColour, light * vLight * 1.35);
                }`
        }));
        cloud.frustumCulled = false;
        earth.add(cloud);

        // --- Dark core hides the far side; it shrinks away for the other shapes ---
        const core = new THREE.Mesh(new THREE.SphereGeometry(RADIUS * 0.975, 64, 48), new THREE.ShaderMaterial({
            uniforms: { silver },
            vertexShader: "varying vec3 n, v; void main() { vec4 e = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-e.xyz); gl_Position = projectionMatrix * e; }",
            fragmentShader: "uniform float silver; varying vec3 n, v; void main() { float g = pow(1. - max(dot(normalize(n), normalize(v)), 0.), 2.8); gl_FragColor = vec4(vec3(.016, .019, .035) + mix(mix(vec3(.12, .3, 1.), vec3(.7, .25, 1.), n.x * .5 + .5), vec3(.5, .55, .6), silver) * g * .9, 1.); }"
        }));
        const haloLight = { value: 1 };
        const halo = new THREE.Mesh(new THREE.SphereGeometry(RADIUS * 1.2, 64, 48), new THREE.ShaderMaterial({
            uniforms: { power: haloLight, silver }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: "varying vec3 n; void main() { n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
            fragmentShader: "uniform float power, silver; varying vec3 n; void main() { float g = pow(max(0., -n.z), 2.6); gl_FragColor = vec4(mix(mix(vec3(.2, .42, 1.), vec3(.75, .3, 1.), n.x * .5 + .5), vec3(.5, .55, .6), silver), g * 1.8 * power); }"
        }));
        world.add(core, halo);

        // --- Two text rings that cross each other ---
        function textRing(words, normal, radius, outlined, direction) {
            const paper = document.createElement("canvas");
            paper.width = 4096;
            paper.height = 164;
            const ink = paper.getContext("2d");
            ink.font = "800 122px Archivo, sans-serif";
            ink.textBaseline = "middle";
            ink.textAlign = "center";
            ink.fillStyle = ink.strokeStyle = "#fff";
            ink.lineWidth = 4;
            const REPEAT = 2;
            for (let i = 0; i < REPEAT; i++) {
                const middle = ((i + 0.5) * 4096) / REPEAT;
                if (outlined) ink.strokeText(words, middle, 88);
                else ink.fillText(words, middle, 88);
            }
            const map = new THREE.CanvasTexture(paper);
            map.anisotropy = 8;
            const shape = new THREE.CylinderGeometry(radius, radius, (radius * 6.283 * 164) / 4096, 160, 1, true);
            const band = new THREE.Group();
            // Bright in front, faint where it passes behind
            [[THREE.FrontSide, 1], [THREE.BackSide, 0.22]].forEach(([side, opacity]) => {
                band.add(new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ map, side, opacity, transparent: true, depthWrite: false })));
            });
            const holder = new THREE.Group();
            holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...normal).normalize());
            holder.add(band);
            world.add(holder);
            return { band, holder, direction };
        }
        const rings = [
            textRing("LET'S CONNECT", [-0.6, 0.77, 0.22], RING - 0.14, false, 1),
            textRing("LET'S BUILD", [0.6, 0.77, 0.22], RING, true, -1)
        ];
        // Timed so that where the rings cross, one text passes through the gap of the other
        const crossing = new THREE.Vector3(0, 1, 0).applyQuaternion(rings[0].holder.quaternion)
            .cross(new THREE.Vector3(0, 1, 0).applyQuaternion(rings[1].holder.quaternion));
        if (crossing.z < 0) crossing.negate();
        rings.forEach(({ band, holder }, i) => {
            const spot = crossing.clone().applyQuaternion(holder.quaternion.clone().invert());
            band.rotation.y = Math.atan2(spot.x, spot.z) - (i ? 0 : Math.PI / 2);
        });
        const REST = 0.55;   // normal speed of the texts
        const ringSpeed = { v: REST };

        // --- Soft lights, pin and signals ---
        const lamp = document.createElement("canvas");
        lamp.width = lamp.height = 64;
        const lampInk = lamp.getContext("2d");
        const glow = lampInk.createRadialGradient(32, 32, 0, 32, 32, 32);
        glow.addColorStop(0, "#fff"); glow.addColorStop(0.25, "#ffffffaa"); glow.addColorStop(1, "#fff0");
        lampInk.fillStyle = glow;
        lampInk.fillRect(0, 0, 64, 64);
        const lampTexture = new THREE.CanvasTexture(lamp);
        const signals = new THREE.Group();
        earth.add(signals);
        const light = (colour, size) => {
            const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampTexture, color: colour, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
            sprite.scale.setScalar(size);
            signals.add(sprite);
            return sprite;
        };
        const pin = light("#ff9ce8", 0.5);
        pin.position.copy(home).multiplyScalar(1.02);
        const stars = new THREE.BufferGeometry();
        stars.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 2700 }, (_, i) => (i % 3 === 2 ? -8 - Math.random() * 14 : (Math.random() - 0.5) * 50)), 3));
        const sky = new THREE.Points(stars, new THREE.PointsMaterial({ color: "#b9c8e6", size: 0.06, transparent: true, opacity: 0.7 }));
        scene.add(sky);

        const cities = [[40.7, -74], [51.5, 0], [35.7, 139.7], [-33.9, 151.2], [25.2, 55.3], [1.35, 103.8], [52.5, 13.4], [-1.3, 36.8], [55.7, 37.6], [-23.5, -46.6], [37.8, -122.4], [-33.9, 18.4]];
        const colours = ["#ffffff", "#7fb0ff", "#ff8fe0", "#ffc27a"];
        let turn = 0;
        function signal() {
            const end = place(...cities[turn % cities.length]);
            const colour = silver.value > 0.5 ? ["#ffffff", "#c9d3da"][turn++ % 2] : colours[turn++ % colours.length];
            const height = 0.05 + home.distanceTo(end) * 0.045;   // stays inside the text rings
            const whole = new THREE.Quaternion().setFromUnitVectors(homeWay, end.clone().normalize());
            const curve = new THREE.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => {
                const step = new THREE.Quaternion().slerp(whole, i / 25);
                return homeWay.clone().applyQuaternion(step).multiplyScalar(RADIUS * (1.01 + Math.sin((i / 25) * Math.PI) * height));
            }));
            const tube = new THREE.TubeGeometry(curve, 80, 0.012, 6);
            const line = new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ color: colour, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
            signals.add(line);
            const head = light(colour, 0.32);
            const total = tube.index.count;
            const draw = { from: 0, to: 0 };
            const update = () => {
                const start = Math.floor(draw.from * total / 36) * 36;
                tube.setDrawRange(start, Math.floor(draw.to * total / 36) * 36 - start);
                head.position.copy(curve.getPoint(draw.to));
            };
            update();
            gsap.timeline({ onUpdate: update, onComplete() { signals.remove(line, head); tube.dispose(); line.material.dispose(); head.material.dispose(); } })
                .to(draw, { to: 1, duration: 1.2, ease: "power2.inOut" })
                .to(head.scale, { x: 0.9, y: 0.9, duration: 0.18 })
                .to(head.scale, { x: 0, y: 0, duration: 0.5 })
                .to(draw, { from: 1, duration: 1.1, ease: "power2.inOut" }, 0.9);
        }
        let nextRipple = 0;
        function ripple(power, seconds = 2.2) {
            const wave = values.ripples.value[nextRipple++ % RIPPLES];
            gsap.killTweensOf(wave);
            gsap.fromTo(wave, { x: 0 }, { x: 3.4, duration: seconds, ease: "power1.out" });
            gsap.fromTo(wave, { y: power }, { y: 0, duration: seconds, ease: "power1.in" });
        }

        // --- Changing shape ---
        const COLOURS = {
            earth: ["#4f7dff", "#d9e8ff"], name: ["#8b5cff", "#7fd4ff"], email: ["#ff5a8a", "#ffc36b"],
            message: ["#22c7a9", "#c8fff0"]
        };
        let current = "earth";
        function become(name, duration = 1.5) {
            if (name === current) return;
            current = name;
            // Freeze where the dots are now, then travel from there
            for (let i = 0; i < COUNT; i++) {
                let k = Math.min(1, Math.max(0, values.blend.value * 1.7 - seed[i * 4] * 0.7));
                k = k * k * (3 - 2 * k);
                for (let n = i * 3; n < i * 3 + 3; n++) from[n] += (to[n] - from[n]) * k;
            }
            fill(name, to);
            geometry.attributes.position.needsUpdate = geometry.attributes.to.needsUpdate = true;
            gsap.fromTo(values.blend, { value: 0 }, { value: 1, duration, ease: "none", overwrite: true });
            const globe = name === "earth";
            gsap.to(values.flat_, { value: globe ? 0 : 1, duration: globe ? duration : 0.8, overwrite: true });
            // The dark core grows back only when the dots have almost arrived
            gsap.to(core.scale, { x: globe ? 1 : 0.001, y: globe ? 1 : 0.001, z: globe ? 1 : 0.001, duration: globe ? 0.9 : 0.45, delay: globe ? duration * 0.55 : 0, ease: "power2.out", overwrite: true });
            gsap.to(haloLight, { value: globe ? 1 : 0, duration: 0.8, delay: globe ? duration * 0.6 : 0, overwrite: true });
            COLOURS[name].forEach((colour, i) => {
                const { r, g, b } = new THREE.Color(colour);
                gsap.to(values[i ? "colourB" : "colourA"].value, { r, g, b, duration });
            });
        }
        core.scale.setScalar(0.001);
        haloLight.value = 0;
        gsap.to(core.scale, { x: 1, y: 1, z: 1, duration: 1, delay: 1.3, ease: "power2.out" });
        gsap.to(haloLight, { value: 1, duration: 1, delay: 1.5 });
        gsap.to(values.blend, { value: 1, duration: 2.4, ease: "none" });

        let busy = false;
        // Silver at rest, full colour while the form is used
        const PINK = new THREE.Color("#ff9ce8");
        const ICE = new THREE.Color("#f2f6f8");
        const inUse = () => busy || form.contains(document.activeElement);
        // On its own, Earth turns into a person, an @ and a chat bubble by turns
        const SHOW = ["name", "email", "message"];
        let showing = 0;
        let changeAt = 0;
        function changeAlone(time) {
            if (!changeAt || inUse() || held) { changeAt = time + 4; return; }
            if (time < changeAt) return;
            const back = current !== "earth";
            become(back ? "earth" : SHOW[showing++ % SHOW.length], 1.8);
            changeAt = time + (back ? 5.5 : 4.5);
        }
        const rest = () => { if (!busy && !form.contains(document.activeElement)) become("earth", 1.8); };
        form.addEventListener("focusin", (event) => { if (event.target.name && !busy) become(event.target.name); });
        form.addEventListener("focusout", () => setTimeout(rest, 150));   // leaving the form brings Earth back
        form.addEventListener("input", () => {
            ripple(1, 1.1);
            gsap.fromTo(ringSpeed, { v: 1.7 }, { v: REST, duration: 1.2, overwrite: true });
        });
        globe.start = () => {
            busy = true;
            become("earth", 1.6);
            gsap.to(ringSpeed, { v: 1.9, duration: 1.2, ease: "power2.in", overwrite: true });
        };
        // The plane has left the button: the globe passes the message on
        globe.leave = () => {
            ripple(1.1);
            gsap.to(ringSpeed, { v: REST, duration: 2 });
            cities.forEach((_, n) => gsap.delayedCall(n * 0.07, signal));
        };
        globe.done = () => { busy = false; };

        // --- Turning and drawing ---
        let spin = -1.5;                   // India starts in front
        let speed = 0.12;
        let held = false;
        stage.style.touchAction = "pan-y";
        stage.addEventListener("pointerdown", (event) => {
            const box = stage.getBoundingClientRect();
            held = Math.hypot(event.clientX - box.left - view.x, event.clientY - box.top - view.y) < view.reach;
        });
        ["pointerup", "pointercancel", "blur"].forEach((name) => addEventListener(name, () => { held = false; }));
        addEventListener("pointermove", (event) => { if (held) speed = event.movementX * 0.35; });
        let next = 0;
        whileVisible(stage, (time, seconds) => {
            const flat = values.flat_.value;
            changeAlone(time);
            // The empty Pacific side passes by faster
            const ocean = Math.max(0, Math.cos(spin - 2.8));
            speed += (0.12 + ocean * ocean * 0.55 - speed) * (1 - Math.exp(-seconds * 2.2));
            spin = ((spin + speed * seconds + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
            earth.rotation.y = spin * (1 - flat) + Math.sin(time * 0.9) * 0.4 * flat;
            rings.forEach(({ band, direction }) => { band.rotation.y -= direction * ringSpeed.v * seconds; });
            const lookX = Math.max(-1, Math.min(1, view.world.x > 50 ? 0 : view.mouse.x));
            const lookY = Math.max(-1, Math.min(1, view.world.x > 50 ? 0 : view.mouse.y));
            world.rotation.x += (0.12 - lookY * 0.12 - world.rotation.x) * 0.04;
            world.rotation.y += (lookX * 0.16 - world.rotation.y) * 0.04;
            sky.rotation.y += seconds * 0.008;
            signals.visible = flat < 0.05 && values.blend.value > 0.95;
            if (signals.visible && time > next) {
                signal();
                ripple(0.4);
                next = time + 1.3;
            }
            silver.value += ((inUse() ? 0 : 1) - silver.value) * (1 - Math.exp(-seconds * 3));
            pin.material.color.lerpColors(PINK, ICE, silver.value);
            pin.scale.setScalar(0.28 + Math.sin(time * 4) * 0.06);
            values.time.value = time;
            values.size.value = Math.max(renderer.domElement.height * 0.036, 20 * renderer.getPixelRatio()) * (view.distance / 10);
            camera.position.set(0, 0, view.distance);
            renderer.render(scene, camera);
        });
    }

    // Three.js loads only when the visitor comes near this section
    if (reduceMotion) { section.classList.add("no-globe"); return; }
    new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        Promise.all([
            import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"),
            document.fonts.load("800 100px Archivo")
        ]).then(([THREE]) => buildGlobe(THREE)).catch(() => section.classList.add("no-globe"));
    }, { rootMargin: "1200px 0px" }).observe(section);
})();
