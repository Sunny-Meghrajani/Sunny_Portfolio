// New 2027 design: navbar and hero behaviour
(function () {
    // --- Navbar: sliding glass pill ---
    const nav = document.getElementById("site-nav");
    const linkBox = nav.querySelector(".nav-links");
    const pill = nav.querySelector(".nav-pill");
    const links = [...nav.querySelectorAll(".nav-link")];
    const menuLinks = [...document.querySelectorAll("#site-menu a")];
    let activeLink = null;
    let pillLink = null;

    function movePill(link) {
        if (!link) {
            pill.style.opacity = "0";
            pillLink = null;
            return;
        }
        pill.style.width = `${link.offsetWidth}px`;
        pill.style.transform = `translateX(${link.offsetLeft}px)`;
        pill.style.opacity = "1";

        if (link !== pillLink) {
            // Restart the light reflection
            pill.classList.remove("is-shining");
            void pill.offsetWidth;
            pill.classList.add("is-shining");
        }
        pillLink = link;
    }

    function setActive(id) {
        activeLink = links.find((link) => link.getAttribute("href") === `#${id}`) || null;
        links.forEach((link) => link.classList.toggle("is-active", link === activeLink));
        menuLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`));
        movePill(activeLink);
    }

    links.forEach((link) => {
        link.addEventListener("mouseenter", () => movePill(link));
        link.addEventListener("focus", () => movePill(link));
        link.addEventListener("blur", () => movePill(activeLink));
    });
    linkBox.addEventListener("mouseleave", () => movePill(activeLink));
    window.addEventListener("resize", () => movePill(activeLink));
    if (document.fonts) document.fonts.ready.then(() => movePill(activeLink));

    // The section crossing the middle of the screen is active
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) setActive(entry.target.id);
        });
    }, { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));

    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // --- Mobile menu ---
    const menu = document.getElementById("site-menu");
    const menuOpen = document.getElementById("menu-open");
    const menuClose = document.getElementById("menu-close");

    function toggleMenu(open) {
        menu.classList.toggle("is-open", open);
        menuOpen.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
        (open ? menuClose : menuOpen).focus({ preventScroll: true });
    }

    menuOpen.addEventListener("click", () => toggleMenu(true));
    menuClose.addEventListener("click", () => toggleMenu(false));
    menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => toggleMenu(false)));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("is-open")) toggleMenu(false);
    });

    // --- Hero: copy the name into the SVG outline and the photo clip ---
    const hero = document.getElementById("hero");
    const stage = hero.querySelector(".hero-stage");
    const name = hero.querySelector(".hero-name");
    const lines = [...name.children].map((line) => {
        const makeText = (parentId) => {
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.textContent = line.textContent.trim();
            document.getElementById(parentId).appendChild(text);
            return text;
        };
        // Zero-size marker sits on the text baseline
        const marker = document.createElement("i");
        marker.style.cssText = "display:inline-block;width:0;height:0";
        line.appendChild(marker);
        return { line, marker, copies: [makeText("hero-lines"), makeText("hero-clip"), makeText("hero-letters")] };
    });

    function layoutName() {
        lines.forEach(({ line, marker, copies }) => {
            const baseline = name.offsetTop + line.offsetTop + marker.offsetTop + marker.offsetHeight;
            copies.forEach((text) => {
                text.setAttribute("x", stage.clientWidth / 2);
                text.setAttribute("y", baseline);
                text.style.fontSize = getComputedStyle(line).fontSize;
            });
        });
    }
    layoutName();
    window.addEventListener("resize", layoutName);
    if (document.fonts) document.fonts.ready.then(layoutName);

    // --- Hero: draw soft ice-gray clouds from layered noise ---
    const clamp = (value) => Math.min(1, Math.max(0, value));
    const smooth = (from, to, value) => {
        const t = clamp((value - from) / (to - from));
        return t * t * (3 - 2 * t);
    };

    function hash(x, y, seed) {
        let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177);
        n = Math.imul(n ^ (n >>> 13), 1274126177);
        return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    }

    function noise(x, y, seed) {
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const u = smooth(0, 1, x - x0);
        const v = smooth(0, 1, y - y0);
        const top = hash(x0, y0, seed) * (1 - u) + hash(x0 + 1, y0, seed) * u;
        const bottom = hash(x0, y0 + 1, seed) * (1 - u) + hash(x0 + 1, y0 + 1, seed) * u;
        return top * (1 - v) + bottom * v;
    }

    function layeredNoise(x, y, seed) {
        let total = 0;
        let strength = 0.5;
        for (let i = 0; i < 5; i++) {
            total += noise(x, y, seed + i) * strength;
            x *= 2;
            y *= 2;
            strength /= 2;
        }
        return total / 0.96875;
    }

    function drawCloud(canvas) {
        const seed = Number(canvas.dataset.seed);
        const isBank = canvas.dataset.cloud === "bank";
        const width = isBank ? 640 : 420;
        const height = 210;
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        const image = context.createImageData(width, height);

        for (let py = 0; py < height; py++) {
            for (let px = 0; px < width; px++) {
                const x = px / 70;
                const y = py / 52;
                // Bend the noise so edges curl like smoke
                const bend = noise(x + 9, y + 4, seed + 20) * 1.6;
                const n = layeredNoise(x + bend, y + bend * 0.6, seed);

                // 1 in the thick part, 0 at the edge
                const shape = isBank
                    ? clamp((py / height) * 1.7)
                    : clamp(1 - Math.hypot((px / width - 0.5) * 2, (py / height - 0.5) * 2));
                const alpha = smooth(0, 0.6, n * 0.9 + shape * 0.7 - 0.55) * smooth(0, 0.35, shape);
                const light = clamp((n - 0.3) / 0.4);

                const i = (py * width + px) * 4;
                image.data[i] = 118 + light * 116;
                image.data[i + 1] = 124 + light * 116;
                image.data[i + 2] = 132 + light * 114;
                image.data[i + 3] = alpha * 255;
            }
        }
        context.putImageData(image, 0, 0);
    }
    hero.querySelectorAll("canvas[data-cloud]").forEach(drawCloud);

    // --- Hero motion ---
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    hero.classList.add("has-motion");

    // Load: photo rises, name slides in, outline draws itself
    function playIntro() {
        layoutName();
        const outlines = lines.map(({ copies }) => copies[0]);
        const dash = (index, el) => parseFloat(getComputedStyle(el).fontSize) * 10;

        gsap.timeline({ defaults: { ease: "expo.out", duration: 1.6 } })
            .to(stage, { opacity: 1, duration: 0.6, ease: "none" }, 0)
            .from(".hero-photo img", { y: 90, opacity: 0 }, 0.1)
            .from(lines[0].line, { x: -120, opacity: 0 }, 0.2)
            .from(lines[1].line, { x: 120, opacity: 0 }, 0.2)
            .fromTo(outlines,
                { strokeDasharray: dash, strokeDashoffset: dash },
                { strokeDashoffset: 0, duration: 2.4, ease: "power1.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, 0.4)
            .from(".cloud", { y: 180, opacity: 0, stagger: 0.12, duration: 3 }, 0.1)
            .from(".hero-info > *", { y: 30, opacity: 0, stagger: 0.12, duration: 1 }, 0.9);
    }

    gsap.set(stage, { opacity: 0 });
    const fontReady = document.fonts ? document.fonts.load("40px Lobster") : Promise.resolve();
    const timeLimit = new Promise((resolve) => setTimeout(resolve, 1500));
    Promise.race([fontReady, timeLimit]).then(playIntro, playIntro);

    // Scroll: photo grows, then stays visible only inside the letters
    gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.4,
            invalidateOnRefresh: true
        }
    })
        .to(".hero-photo", { scale: 1.1, duration: 1 }, 0)
        .to(".cloud--back-left", { xPercent: -18, duration: 1 }, 0)
        .to(".cloud--back-right", { xPercent: 18, duration: 1 }, 0)
        .to(".cloud--front-left", { xPercent: -34, duration: 1 }, 0)
        .to(".cloud--front-right", { xPercent: 34, duration: 1 }, 0)
        .to(".cloud--bank", { yPercent: -42, duration: 0.45 }, 0.55)
        .to(".hero-glow", { yPercent: 12, opacity: 0.35, duration: 1 }, 0)
        .to(".hero-info", { autoAlpha: 0, y: 40, duration: 0.2 }, 0)
        .to(".hero-composite", { opacity: 1, duration: 0.2 }, 0.35)
        .to(".hero-photo--main", { opacity: 0, duration: 0.2 }, 0.45);

    // Clouds never stand completely still
    gsap.utils.toArray(".cloud canvas").forEach((canvas, i) => {
        gsap.to(canvas, {
            xPercent: i % 2 ? -7 : 7,
            yPercent: i % 2 ? 3 : -3,
            duration: 11 + i * 2,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true
        });
    });

    // Photo drifts slightly with a real mouse
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const movers = gsap.utils.toArray(".hero-photo")
            .map((el) => gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }));

        stage.addEventListener("mousemove", (event) => {
            const offset = event.clientX / window.innerWidth - 0.5;
            movers.forEach((move) => move(offset * 24));
        });
    }
})();

// Skills: small glass cards on a gentle curve, moving right to left, draggable
(function () {
    const section = document.getElementById("skills");
    const list = section.querySelector(".skills-list");
    const cards = [...list.querySelectorAll(".skill")];

    // --- Name on hover, or for a moment after a tap ---
    let activeCard = null;
    let touchTimer = 0;
    let dragging = false;

    function setActive(card) {
        if (activeCard) activeCard.classList.remove("is-on");
        activeCard = card;
        if (card) card.classList.add("is-on");
    }

    cards.forEach((card) => {
        card.addEventListener("pointerenter", (event) => {
            if (dragging) return;
            clearTimeout(touchTimer);
            setActive(card);
            if (event.pointerType === "touch") touchTimer = setTimeout(() => setActive(null), 1800);
        });
        card.addEventListener("pointerleave", (event) => {
            if (event.pointerType !== "touch" && activeCard === card) setActive(null);
        });
    });

    // Without motion the cards stay in a simple grid
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    section.classList.add("has-motion");

    const SIDE_SCALE = 0.62;    // size at the sides compared to the centre
    const FOCUS = 2.2;          // how wide the bigger area is, in cards
    const GAP = 1.22;
    const AUTO_SPEED = 0.55;    // cards per second
    const ENTRY_SECONDS = 2.2;

    let half = 0;
    let size = 0;
    let curve = 0;
    let edgeSlot = 0;
    let position = 0;
    let speed = AUTO_SPEED;
    let entry = 0;
    let entered = false;

    const scaleAt = (slot) => SIDE_SCALE + (1 - SIDE_SCALE) / (1 + (slot / FOCUS) ** 2);
    // Sum of the sizes up to a slot, so gaps stay even
    const xAt = (slot) => size * GAP * (SIDE_SCALE * slot + (1 - SIDE_SCALE) * FOCUS * Math.atan(slot / FOCUS));

    function measure() {
        half = list.clientWidth / 2;
        size = Math.min(230, Math.max(96, list.clientWidth * 0.105));
        curve = size * 0.42;
        list.style.setProperty("--size", `${size}px`);
        edgeSlot = 0;
        while (xAt(edgeSlot) < half + size) edgeSlot += 0.25;
    }

    function render() {
        const count = cards.length;
        // First visit: the whole row starts beyond the right edge
        const push = Math.pow(1 - entry, 3) * edgeSlot * 2;

        cards.forEach((card, i) => {
            const home = ((((i - position + count / 2) % count) + count) % count) - count / 2;
            const slot = home + push;
            const x = xAt(slot);
            const hidden = Math.abs(x) > half + size || (entry < 1 && home < -edgeSlot);

            card.style.visibility = hidden ? "hidden" : "visible";
            if (hidden) return;
            const side = x / half;
            const scale = scaleAt(slot);
            const lean = Math.atan((2 * curve * side) / half);
            card.style.transform =
                `translate(${x}px, ${curve * side * side}px) rotate(${lean}rad) scale(${scale})`;
            card.style.zIndex = card === activeCard ? 200 : 100 - Math.round(Math.abs(slot) * 5);
            card.style.setProperty("--lift", 1.06 / scale);
        });
    }

    // --- Drag by mouse or finger; the row keeps gliding after release ---
    let pointerId = null;
    let lastX = 0;
    let lastMove = 0;
    let startX = 0;

    list.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || pointerId !== null) return;
        pointerId = event.pointerId;
        startX = lastX = event.clientX;
        lastMove = performance.now();
    });

    window.addEventListener("pointermove", (event) => {
        if (event.pointerId !== pointerId) return;
        if (!dragging) {
            if (Math.abs(event.clientX - startX) < 5) return;
            dragging = true;
            setActive(null);
            list.classList.add("is-dragging");
        }
        const now = performance.now();
        const moved = (lastX - event.clientX) / (size * GAP);
        const seconds = Math.max(0.008, (now - lastMove) / 1000);
        position += moved;
        speed = speed * 0.6 + Math.max(-12, Math.min(12, moved / seconds)) * 0.4;
        lastX = event.clientX;
        lastMove = now;
    });

    function release(event) {
        if (event.pointerId !== pointerId) return;
        pointerId = null;
        // Held still before letting go: no glide
        if (dragging && performance.now() - lastMove > 100) speed = 0;
        dragging = false;
        list.classList.remove("is-dragging");
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    // --- Loop, running only while the row is on screen ---
    let frame = 0;
    let lastTime = 0;

    function tick(now) {
        const seconds = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (entered) entry = Math.min(1, entry + seconds / ENTRY_SECONDS);
        if (!dragging) {
            const target = activeCard ? 0 : AUTO_SPEED;
            speed += (target - speed) * Math.min(1, seconds * (activeCard ? 8 : 2.5));
            position += speed * seconds;
        }
        render();
        frame = requestAnimationFrame(tick);
    }

    measure();
    render();
    window.addEventListener("resize", () => {
        measure();
        render();
    });

    new IntersectionObserver((entries) => {
        const latest = entries[entries.length - 1];
        cancelAnimationFrame(frame);
        if (!latest.isIntersecting) return;
        if (latest.intersectionRatio >= 0.4) entered = true;
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
    }, { threshold: [0, 0.4] }).observe(list);
})();

// About: photo card flies in from the right, text rises word by word
(function () {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;

    function splitWords(element) {
        const words = element.textContent.trim().split(/\s+/).map((part) => {
            const word = document.createElement("span");
            word.className = "word";
            word.textContent = part;
            return word;
        });
        element.textContent = "";
        words.forEach((word, i) => element.append(i ? " " : "", word));
        return words;
    }

    const titleWords = splitWords(document.querySelector(".section-title"));
    const bodyWords = [...document.querySelectorAll(".about-body p")].flatMap(splitWords);

    // clamp() lets both finish even when About is the last section
    gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
            trigger: "#about",
            start: "top 75%",
            end: "clamp(top 20%)",
            scrub: 1
        }
    })
        .from(".about-label", { x: -60, opacity: 0, duration: 0.3 }, 0)
        .from(titleWords, { y: 80, rotation: 8, opacity: 0, stagger: 0.08, duration: 0.4 }, 0.05)
        .from(bodyWords, { y: 26, opacity: 0, stagger: { amount: 0.5 }, duration: 0.3 }, 0.2);

    // The photo follows its own place on screen, so its flight is always seen
    const photo = document.querySelector(".about-photo");
    gsap.timeline({
        scrollTrigger: { trigger: photo, start: "top 92%", end: "center 52%", scrub: 0.8, invalidateOnRefresh: true }
    })
        .fromTo(".about-fly",
            { x: () => Math.min(500, photo.offsetWidth * 1.1), rotationY: -60, scale: 0.5, opacity: 0 },
            { x: 0, rotationY: 0, scale: 1, opacity: 1, duration: 1, ease: "sine.out" })
        .fromTo(".about-block", { x: 0, y: 0 }, { x: 22, y: 22, duration: 0.25, ease: "power2.out" });
})();

// Projects: glass folders that open into a scrollable deck of cards
(function () {
    const FIRST = 6;            // folders shown before "View more"
    const section = document.getElementById("projects");
    const more = section.querySelector(".folder-more");
    const moreGrid = more.querySelector(".folder-grid");
    const toggle = section.querySelector(".folder-toggle");
    const grid = section.querySelector(".folder-grid");
    const viewer = document.querySelector(".viewer");
    const shade = viewer.querySelector(".viewer-shade");
    const deck = viewer.querySelector(".deck");
    const bar = viewer.querySelector(".viewer-bar");
    const count = viewer.querySelector(".viewer-count");
    const closeButton = viewer.querySelector(".viewer-close");
    const canMove = Boolean(window.gsap) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function make(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text) element.textContent = text;
        return element;
    }

    function makeImage(src, alt) {
        const image = make("img");
        image.src = src;
        image.alt = alt;
        image.draggable = false;
        image.decoding = "async";
        return image;
    }

    // --- Folders ---
    const folders = PROJECTS.map((project, i) => {
        const folder = make("button", "folder");
        folder.type = "button";
        const back = make("span", "folder-back");
        const fileBehind = make("span", "folder-file");
        const fileFront = make("span", "folder-file");
        const front = make("span", "folder-front");
        const name = make("span", "folder-name", project.title);
        name.append(make("small", "", project.tags.join(", ")));

        back.append(makeImage(project.images[0], ""));
        if (project.images[1]) fileBehind.append(makeImage(project.images[1], ""));
        fileFront.append(makeImage(project.images[0], ""));
        front.innerHTML = '<svg class="folder-edge" viewBox="0 0 300 170" preserveAspectRatio="none" aria-hidden="true"><use href="#folder-front-path"/></svg>';
        front.append(name);
        folder.append(back, fileBehind, fileFront, front);
        folder.addEventListener("click", () => open(project, folder));
        folder.querySelectorAll("img").forEach((image) => { image.loading = "lazy"; });
        (i < FIRST ? grid : moreGrid).append(folder);
        return folder;
    });

    if (canMove && window.ScrollTrigger) {
        gsap.from(folders.slice(0, FIRST), {
            y: 90,
            scale: 0.8,
            rotation: (i) => [-8, 0, 8][i % 3],
            opacity: 0,
            duration: 1,
            ease: "back.out(1.4)",
            stagger: 0.08,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: grid, start: "top 82%", once: true }
        });
    }

    // --- View more: the section grows and the other folders pop in ---
    const extra = folders.slice(FIRST);

    function showMore(open, animate) {
        toggle.setAttribute("aria-expanded", String(open));
        toggle.firstElementChild.textContent = open ? "View less" : "View more";
        try {
            sessionStorage.setItem("more-projects", open ? "1" : "");
        } catch { /* storage is blocked: a refresh just closes them */ }

        const finish = () => {
            more.hidden = !open;
            more.style.cssText = "";
            document.documentElement.style.overflowAnchor = "";
            if (window.ScrollTrigger) ScrollTrigger.refresh();
        };
        stopMotion();
        if (!animate || !canMove) {
            finish();
            return;
        }

        const from = more.hidden ? 0 : more.offsetHeight;
        more.hidden = false;
        more.style.cssText = "";
        const full = more.offsetHeight;
        more.style.overflow = "hidden";
        document.documentElement.style.overflowAnchor = "none";
        // While closing, the button stays under the finger instead of jumping up
        const buttonTop = toggle.getBoundingClientRect().top;
        gsap.fromTo(more, { height: from }, {
            height: open ? full : 0,
            duration: open ? 0.7 : 0.55,
            ease: "power3.inOut",
            onUpdate() {
                if (!open) scrollBy({ top: toggle.getBoundingClientRect().top - buttonTop, behavior: "instant" });
            },
            onComplete: finish
        });
        if (open) {
            gsap.fromTo(extra,
                { y: 70, scale: 0.8, rotation: (i) => [-8, 0, 8][i % 3], opacity: 0 },
                { y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.9, ease: "back.out(1.4)", stagger: 0.09, delay: 0.2, clearProps: "transform,opacity" });
        }
    }

    function stopMotion() {
        if (!window.gsap) return;
        gsap.killTweensOf([more, ...extra]);
        gsap.set(extra, { clearProps: "transform,opacity" });
    }

    if (extra.length) {
        toggle.hidden = false;
        toggle.addEventListener("click", () => showMore(toggle.getAttribute("aria-expanded") !== "true", true));
        // After a refresh the section stays as the visitor left it
        const visit = performance.getEntriesByType("navigation")[0];
        try {
            if (visit && visit.type !== "navigate" && sessionStorage.getItem("more-projects")) showMore(true, false);
        } catch { /* nothing saved */ }
    }

    // --- A random folder on screen opens a little, then closes, until one is used ---
    if (canMove) {
        let last = null;
        let timer = 0;

        function peek() {
            const free = folders.filter((folder) => {
                const box = folder.getBoundingClientRect();
                return folder !== last && box.top > 60 && box.bottom < innerHeight;
            });
            const inUse = viewer.open || section.querySelector(".folder:hover, .folder:focus-visible");
            if (free.length && !inUse) {
                const folder = last = free[Math.floor(Math.random() * free.length)];
                folder.classList.add("is-peek");
                setTimeout(() => folder.classList.remove("is-peek"), 1500);
            }
            timer = setTimeout(peek, 2000 + Math.random() * 900);
        }

        new IntersectionObserver((entries) => {
            clearTimeout(timer);
            if (entries[entries.length - 1].isIntersecting) timer = setTimeout(peek, 1400);
        }).observe(section);
    }

    // --- Deck ---
    const state = { at: 0 };   // which card is in front; fractions are mid-flip
    let cards = [];
    let current = 0;
    let source = null;         // folder in the page
    let flyer = null;          // its copy inside the viewer
    let busy = false;

    function buildDeck(project) {
        const info = make("div", "deck-info");
        const tags = make("div", "deck-tags");
        project.tags.forEach((tag) => tags.append(make("span", "", tag)));
        info.append(make("h3", "", project.title), make("p", "", project.text), tags);
        if (project.link) {
            const link = make("a", "btn btn-solid", project.linkText);
            link.href = project.link;
            link.target = "_blank";
            link.rel = "noopener";
            info.append(link);
        }

        const contents = project.images.map((src, i) => makeImage(src, `${project.title}, screenshot ${i + 1}`));
        contents.push(info);
        deck.textContent = "";
        cards = contents.map((content) => {
            const card = make("div", "deck-card");
            const inner = make("div", "deck-inner");
            inner.append(content);
            card.append(inner);
            deck.append(card);
            return card;
        });
    }

    function render() {
        cards.forEach((card, i) => {
            const depth = i - state.at;
            let transform;
            let opacity;
            if (depth >= 0) {
                // Waiting cards stand behind, each a little higher and smaller
                transform = `translateY(${depth * -7.5}%) scale(${Math.max(0.5, 1 - depth * 0.075)})`;
                opacity = Math.max(0, Math.min(1, 3.2 - depth));
            } else {
                // Scrolled card lifts off, turns and vanishes
                const gone = Math.min(1, -depth);
                const side = i % 2 ? 1 : -1;
                transform = `translate(${side * gone * 22}%, ${gone * -95}%) rotateX(${gone * 38}deg) rotate(${side * gone * 13}deg) scale(${1 - gone * 0.18})`;
                opacity = 1 - gone * gone;
            }
            card.style.transform = transform;
            card.style.opacity = opacity;
            card.style.zIndex = cards.length - i;
            card.style.filter = depth > 0 ? `brightness(${Math.max(0.35, 1 - depth * 0.3)})` : "none";
            card.style.visibility = opacity <= 0 ? "hidden" : "visible";
            card.inert = i !== current;
        });
        count.textContent = `${current + 1} of ${cards.length}`;
    }

    function goTo(index) {
        if (busy) return;
        current = Math.max(0, Math.min(cards.length - 1, index));
        if (!canMove) {
            state.at = current;
            render();
            return;
        }
        // Past either end the deck leans a little and springs back
        const beyond = index - current;
        const settle = { at: current, duration: 0.8, ease: "power3.out", onUpdate: render, overwrite: true };
        if (beyond) gsap.to(state, { at: current + beyond * 0.1, duration: 0.15, onUpdate: render, overwrite: true, onComplete: () => gsap.to(state, settle) });
        else gsap.to(state, settle);
    }

    // Where the folder rests: peeking up from the bottom edge
    function restPosition(box) {
        const scale = Math.min(1.5, 430 / box.width, (window.innerWidth * 0.7) / box.width);
        return {
            scale,
            centerX: window.innerWidth / 2 - (box.left + box.width / 2),
            centerY: window.innerHeight / 2 - (box.top + box.height / 2),
            bottomY: window.innerHeight + box.height * scale * 0.24 - (box.top + box.height / 2)
        };
    }

    function open(project, folder) {
        if (busy || viewer.open) return;
        source = folder;
        current = 0;
        state.at = 0;
        wheelTotal = 0;
        buildDeck(project);
        viewer.setAttribute("aria-label", project.title);
        const box = folder.getBoundingClientRect();
        viewer.showModal();
        render();
        if (!canMove) return;

        busy = true;
        flyer = folder.cloneNode(true);
        flyer.setAttribute("aria-hidden", "true");
        flyer.tabIndex = -1;
        Object.assign(flyer.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px` });
        viewer.insertBefore(flyer, deck);
        folder.style.visibility = "hidden";

        const rest = restPosition(box);
        const inners = cards.map((card) => card.firstElementChild);
        gsap.set(inners, { clearProps: "all" });
        gsap.timeline({ onComplete: () => { busy = false; } })
            .fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
            .fromTo(flyer, { x: 0, y: 0, scale: 1, rotation: 0 }, { x: rest.centerX, y: rest.centerY, scale: rest.scale, duration: 0.75, ease: "power3.inOut" }, 0)
            .to(flyer, { rotation: -5, duration: 0.35, ease: "sine.out" }, 0)
            .to(flyer, { rotation: 0, duration: 0.4, ease: "sine.inOut" }, 0.35)
            .add(() => flyer.classList.add("is-open"), 0.6)
            .from(inners, { y: 120, scale: 0.28, rotation: (i) => (i % 2 ? 9 : -9), opacity: 0, duration: 0.85, ease: "back.out(1.25)", stagger: 0.1 }, 0.95)
            .to(flyer, { y: rest.bottomY, duration: 0.8, ease: "power3.inOut" }, 0.95)
            .fromTo([bar, closeButton], { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.4);
    }

    function close() {
        if (busy || !viewer.open) return;
        if (!canMove || !flyer) {
            viewer.close();
            return;
        }
        busy = true;
        gsap.killTweensOf(state);
        const rest = restPosition({
            left: parseFloat(flyer.style.left),
            top: parseFloat(flyer.style.top),
            width: flyer.offsetWidth,
            height: flyer.offsetHeight
        });
        // The page may have been resized while the viewer was open
        const home = source.getBoundingClientRect();
        const homeX = home.left - parseFloat(flyer.style.left);
        const homeY = home.top - parseFloat(flyer.style.top);

        gsap.timeline({
            onComplete: () => {
                viewer.close();
                source.style.visibility = "";
                flyer.remove();
                flyer = null;
                busy = false;
                source.focus({ preventScroll: true });
            }
        })
            .to([bar, closeButton], { opacity: 0, duration: 0.2 }, 0)
            .to(flyer, { y: rest.centerY, duration: 0.55, ease: "power3.inOut" }, 0)
            .to(cards.map((card) => card.firstElementChild), { y: 120, scale: 0.28, opacity: 0, duration: 0.45, ease: "power3.in", stagger: 0.04 }, 0)
            .add(() => flyer.classList.remove("is-open"), 0.5)
            .to(flyer, { x: homeX, y: homeY, scale: 1, duration: 0.65, ease: "power3.inOut" }, 0.55)
            .to(shade, { opacity: 0, duration: 0.45 }, 0.7);
    }

    // --- Controls: scroll, drag, keys and buttons ---
    let wheelTotal = 0;
    let wheelLast = 0;
    let wheelLocked = 0;

    viewer.addEventListener("wheel", (event) => {
        event.preventDefault();
        const now = performance.now();
        if (now - wheelLast > 180) wheelTotal = 0;
        wheelLast = now;
        if (busy || now < wheelLocked) return;
        wheelTotal += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
        if (Math.abs(wheelTotal) < 50) return;
        // One card per scroll, so nothing gets skipped
        goTo(current + Math.sign(wheelTotal));
        wheelTotal = 0;
        wheelLocked = now + 550;
    }, { passive: false });

    let dragFrom = null;
    deck.addEventListener("pointerdown", (event) => {
        if (busy || event.button !== 0 || event.target.closest("a")) return;
        dragFrom = { x: event.clientX, y: event.clientY };
        deck.setPointerCapture(event.pointerId);
        if (canMove) gsap.killTweensOf(state);
    });
    const dragAmount = (event) => {
        const x = dragFrom.x - event.clientX;
        const y = dragFrom.y - event.clientY;
        return (Math.abs(x) > Math.abs(y) ? x : y) / (deck.offsetHeight * 0.8);
    };
    deck.addEventListener("pointermove", (event) => {
        if (!dragFrom) return;
        const amount = Math.max(-1, Math.min(1, dragAmount(event)));
        state.at = Math.max(-0.1, Math.min(cards.length - 0.9, current + amount));
        render();
    });
    deck.addEventListener("pointerup", (event) => {
        if (!dragFrom) return;
        const amount = dragAmount(event);
        dragFrom = null;
        goTo(current + (Math.abs(amount) > 0.15 ? Math.sign(amount) : 0));
    });
    deck.addEventListener("pointercancel", () => {
        if (!dragFrom) return;
        dragFrom = null;
        goTo(current);
    });

    viewer.addEventListener("keydown", (event) => {
        const step = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        goTo(current + step);
    });
    viewer.querySelector("[data-step='-1']").addEventListener("click", () => goTo(current - 1));
    viewer.querySelector("[data-step='1']").addEventListener("click", () => goTo(current + 1));
    closeButton.addEventListener("click", close);
    shade.addEventListener("click", close);
    viewer.addEventListener("cancel", (event) => {
        event.preventDefault();
        close();
    });
    // If the browser closes it by itself, put the folder back
    viewer.addEventListener("close", () => {
        if (!flyer) return;
        gsap.killTweensOf([flyer, shade, state]);
        flyer.remove();
        flyer = null;
        busy = false;
        source.style.visibility = "";
    });
})();

// From Ideas to Reality: one open row at a time, then the numbers roll in
(function () {
    const box = document.querySelector(".process-box");
    const cut = box.querySelector(".process-cut");
    const rows = [...box.querySelectorAll(".process-row")];
    const real = box.querySelector(".process-real");
    const end = box.querySelector(".process-end");
    const edge = box.querySelector(".process-edge path");
    const canvas = end.querySelector("canvas");
    const pen = canvas.getContext("2d");
    const canMove = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Each digit becomes a reel that turns one full round before it stops
    end.querySelectorAll("b").forEach((number, i) => {
        const text = number.textContent;
        number.setAttribute("role", "img");
        number.setAttribute("aria-label", text);
        number.innerHTML = [...text].map((digit, d) => {
            const stop = 10 + Number(digit);
            const faces = Array.from({ length: stop + 1 }, (_, n) => `<i>${n % 10}</i>`).join("");
            return `<span class="process-reel" aria-hidden="true" style="--stop: ${stop}; --wait: ${i * 0.14 + d * 0.12}s">${faces}</span>`;
        }).join("");
    });

    // The row on the reading line is the only open one; the last stays open for the numbers
    function update() {
        // On tall screens the line sits lower, so the last row is open before the numbers show
        const line = Math.max(innerHeight * 0.56, innerHeight - rows[3].offsetHeight - end.offsetHeight * 0.6);
        const tops = rows.map((row) => row.getBoundingClientRect().top);
        const open = tops.filter((top) => top <= line).length - 1;
        rows.forEach((row, i) => row.classList.toggle("is-on", i === open));
        const done = (line - tops[0]) / (tops[3] - tops[0]);
        real.style.setProperty("--done", Math.min(1, Math.max(0, done)).toFixed(3));

        const { top, bottom, height } = end.getBoundingClientRect();
        if (open === 3 && top + height * 0.55 < innerHeight) end.classList.add("is-live");
        else if (top > innerHeight || bottom < 0) end.classList.remove("is-live");
    }
    addEventListener("scroll", update, { passive: true });

    // One outline around the growing rows, with every corner rounded
    function drawEdge() {
        const base = cut.getBoundingClientRect();
        const r = innerWidth < 640 ? 18 : 30;
        const sizes = rows.map((row) => row.getBoundingClientRect());
        let path = `M0 ${r}Q0 0 ${r} 0`;
        sizes.forEach((size, i) => {
            const right = size.right - base.left;
            const bottom = size.bottom - base.top;
            const next = sizes[i + 1];
            path += `H${right - r}Q${right} ${size.top - base.top} ${right} ${size.top - base.top + r}`;
            if (next) path += `V${bottom - r}Q${right} ${bottom} ${right + Math.min(r, (next.right - size.right) / 2)} ${bottom}`;
        });
        path += `V${base.height - r}Q${base.width} ${base.height} ${base.width - r} ${base.height}H${r}Q0 ${base.height} 0 ${base.height - r}Z`;
        cut.style.clipPath = `path("${path}")`;
        edge.setAttribute("d", path);
        edge.setAttribute("transform", `translate(0 ${base.top - box.getBoundingClientRect().top})`);
    }

    // Far dots are smaller and closer; the wave jumps while the numbers roll
    let width = 0;
    let height = 0;
    let columns = 0;
    let push = 0;
    let frame = 0;

    function drawWave(time) {
        push += ((end.classList.contains("is-live") ? 1 : 0) - push) * 0.025;
        const lift = 0.05 + push * 0.1 + Math.sin(push * Math.PI) * 0.16;
        pen.clearRect(0, 0, width, height);
        for (let row = 32; row >= 0; row--) {
            const depth = 1 + row * 0.16;
            const size = Math.max(1, 3 / Math.sqrt(depth));
            for (let column = 0; column <= columns; column++) {
                const side = (column / columns - 0.5) * 2;
                const x = side * depth;
                const wave = Math.sin(x * 2.4 + time) * 0.5 + Math.cos(depth * 2.1 + time * 0.8 + x) * 0.5;
                const light = (wave + 1) / 2;
                pen.globalAlpha = (0.1 + 0.7 * light * light) * Math.min(1, 1.5 / depth);
                pen.fillRect(width / 2 + side * width * 0.56, height * 0.3 + (height * 0.64 - wave * height * lift) / depth, size, size);
            }
        }
    }

    function measure() {
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        width = end.clientWidth;
        height = end.clientHeight;
        columns = Math.round(Math.min(90, Math.max(34, width / 14)));
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
        pen.fillStyle = "#e3ecf3";
        drawWave(performance.now() / 1400);
        drawEdge();
        update();
    }
    new ResizeObserver(measure).observe(cut);
    if (!canMove) return;

    function tick(now) {
        drawWave(now / 1400);
        frame = requestAnimationFrame(tick);
    }
    new IntersectionObserver((entries) => {
        cancelAnimationFrame(frame);
        if (entries[entries.length - 1].isIntersecting) frame = requestAnimationFrame(tick);
    }).observe(end);
})();

// Experience: the original timeline, drawn down while cards slide in
(function () {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = document.getElementById("experience");
    const timeline = section.querySelector(".timeline");
    section.classList.add("has-motion");

    // The tip stays at 60% of the screen, where the dots appear
    const line = section.querySelector(".timeline-line");
    gsap.to(line, {
        height: "100%",
        ease: "none",
        // At the end the light goes out and the line fades away
        onUpdate() {
            line.classList.toggle("is-done", this.progress() > 0.97);
        },
        scrollTrigger: { trigger: timeline, start: "top 60%", end: "bottom 60%", scrub: 0.4 }
    });

    const phone = window.matchMedia("(max-width: 768px)").matches;
    section.querySelectorAll(".timeline-item").forEach((item, i) => {
        gsap.from(item.querySelector(".timeline-dot"), {
            scale: 0,
            scrollTrigger: { trigger: item, start: "top 60%", end: "top 50%", scrub: true }
        });
        gsap.from(item.querySelector(".timeline-card"), {
            opacity: 0,
            x: phone ? 40 : (i % 2 ? -80 : 80),
            ease: "expo.out",
            scrollTrigger: { trigger: item, start: "top 70%", end: "top 40%", scrub: 1 }
        });
    });
})();

// Services: photo cards on a turning wheel, the top card's text in the middle
(function () {
    const view = document.querySelector(".wheel-view");
    const items = [...view.querySelectorAll(".wheel-item")];
    const buttons = items.map((item) => item.querySelector(".wheel-card"));
    const ring = view.querySelector(".wheel-ring");
    const hub = view.querySelector(".wheel-hub");
    const text = hub.querySelector(".wheel-text");
    const tech = hub.querySelector(".wheel-tech");
    const canMove = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const count = items.length;
    const STEP = 360 / count;
    const SPEED = 0.42;         // cards per second
    const HOLD = 2.5;           // seconds a chosen card stays on top

    let position = 0;
    let target = 0;
    let spread = canMove ? 0 : 1;   // 0 = one pile, 1 = open fan
    let opened = !canMove;
    let active = -1;
    let hold = 0;
    let direction = 1;
    let hovering = false;
    let dragging = false;

    // Shortest way around the wheel, in cards
    const around = (value) => ((((value + count / 2) % count) + count) % count) - count / 2;

    function render() {
        items.forEach((item, i) => {
            const offset = around(i - position);
            const hidden = Math.abs(offset) > 4;
            item.style.visibility = hidden ? "hidden" : "visible";
            if (hidden) return;
            item.style.transform = `rotate(${offset * STEP * spread}deg) translateY(calc(var(--radius) * -1))`;
            item.style.zIndex = 100 - Math.round(Math.abs(offset) * 10);
        });
        ring.style.setProperty("--turn", `${-position * STEP}deg`);

        const top = ((Math.round(position) % count) + count) % count;
        if (top === active) return;
        active = top;
        items.forEach((item, i) => item.classList.toggle("is-active", i === top));
        text.textContent = buttons[top].dataset.text;
        tech.textContent = buttons[top].dataset.tech;
        if (canMove) {
            hub.animate(
                [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
                { duration: 450, easing: "ease-out" }
            );
        }
    }

    function goTo(value) {
        target = value;
        hold = HOLD;
        if (canMove) return;
        position = target;
        render();
    }

    // --- Click, keyboard and drag ---
    let pointerId = null;
    let startX = 0;
    let startTarget = 0;
    let lastX = 0;
    let lastMove = 0;
    let flick = 0;
    let ignoreClick = false;

    buttons.forEach((button, i) => {
        const bringUp = () => goTo(Math.round(target) + around(i - Math.round(target)));
        button.addEventListener("click", (event) => {
            // detail is 0 when the keyboard pressed it
            if (!ignoreClick || event.detail === 0) bringUp();
        });
        button.addEventListener("focus", () => {
            if (button.matches(":focus-visible")) bringUp();
        });
    });

    view.addEventListener("keydown", (event) => {
        const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!move) return;
        event.preventDefault();
        const next = Math.round(target) + move;
        goTo(next);
        buttons[((next % count) + count) % count].focus({ preventScroll: true });
    });

    view.addEventListener("dragstart", (event) => event.preventDefault());

    view.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || pointerId !== null) return;
        pointerId = event.pointerId;
        startX = lastX = event.clientX;
        startTarget = position;
        flick = 0;
        ignoreClick = false;
    });

    window.addEventListener("pointermove", (event) => {
        if (event.pointerId !== pointerId) return;
        if (!dragging) {
            if (Math.abs(event.clientX - startX) < 6) return;
            dragging = true;
            ignoreClick = true;
            view.classList.add("is-dragging");
        }
        // One card of travel along the wheel's edge
        const cardPixels = items[0].offsetWidth * 2.15 * (STEP * Math.PI / 180);
        const now = performance.now();
        const speed = (lastX - event.clientX) / cardPixels / Math.max(0.008, (now - lastMove) / 1000);
        flick = flick * 0.6 + speed * 0.4;
        lastX = event.clientX;
        lastMove = now;
        position = target = startTarget + (startX - event.clientX) / cardPixels;
        if (!canMove) render();
    });

    function release(event) {
        if (event.pointerId !== pointerId) return;
        pointerId = null;
        if (!dragging) return;
        dragging = false;
        view.classList.remove("is-dragging");
        // The wheel glides on, then keeps turning the way it was pushed
        const glide = performance.now() - lastMove > 100 ? 0 : Math.max(-3, Math.min(3, flick * 0.3));
        if (Math.abs(target - startTarget) > 0.15) direction = Math.sign(target - startTarget);
        goTo(canMove ? target + glide : Math.round(target));
        hold = 0.6;
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    view.addEventListener("pointerenter", (event) => { hovering = event.pointerType === "mouse"; });
    view.addEventListener("pointerleave", () => { hovering = false; });

    render();
    if (!canMove) return;

    // --- Loop, running only while the wheel is on screen ---
    let frame = 0;
    let lastTime = 0;

    function tick(now) {
        const seconds = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (opened) spread += (1 - spread) * (1 - Math.exp(-seconds * 3.2));

        // Always turning: slow while a card is on top, quicker in between, half speed under the mouse
        if (!dragging && spread > 0.98 && !view.querySelector(":focus-visible")) {
            hold = Math.max(0, hold - seconds);
            const pace = 0.35 + 1.3 * Math.sin(Math.PI * target) ** 2;
            if (!hold) target += direction * SPEED * pace * (hovering ? 0.5 : 1) * seconds;
        }

        if (!dragging) position += (target - position) * (1 - Math.exp(-seconds * 5));
        render();
        frame = requestAnimationFrame(tick);
    }

    new IntersectionObserver((entries) => {
        const latest = entries[entries.length - 1];
        cancelAnimationFrame(frame);
        if (!latest.isIntersecting) return;
        if (latest.intersectionRatio >= 0.35) opened = true;
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
    }, { threshold: [0, 0.35] }).observe(view);
})();

// Refresh: come back to the same spot of the same section
(function () {
    const KEY = "last-spot";
    const sections = [...document.querySelectorAll("main > section")];
    const visit = performance.getEntriesByType("navigation")[0];
    let settling = false;

    function save() {
        if (settling) return;
        const middle = innerHeight / 2;
        const index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= middle);
        if (index < 0) return;
        const box = sections[index].getBoundingClientRect();
        try {
            sessionStorage.setItem(KEY, JSON.stringify({ index, part: (middle - box.top) / box.height }));
        } catch { /* storage is blocked: the page just starts at the top */ }
    }

    function restore(spot) {
        const box = sections[spot.index].getBoundingClientRect();
        const top = Math.max(0, Math.round(box.top + scrollY + box.height * spot.part - innerHeight / 2));
        if (Math.abs(top - scrollY) > 1) scrollTo({ top, behavior: "instant" });
    }

    let spot = null;
    try {
        spot = JSON.parse(sessionStorage.getItem(KEY));
    } catch { /* nothing saved */ }

    if (spot && sections[spot.index] && visit && visit.type !== "navigate") {
        // Hold the spot while fonts and images settle, or until the visitor moves
        settling = true;
        const inputs = ["wheel", "touchstart", "pointerdown", "keydown"];
        let timer = 0;
        const finish = () => {
            clearInterval(timer);
            inputs.forEach((name) => removeEventListener(name, finish));
            settling = false;
            save();
        };
        inputs.forEach((name) => addEventListener(name, finish, { passive: true }));
        restore(spot);
        timer = setInterval(() => restore(spot), 60);
        const later = () => setTimeout(() => settling && finish(), 1200);
        if (document.readyState === "complete") later();
        else addEventListener("load", later, { once: true });
    }

    addEventListener("scroll", save, { passive: true });
    addEventListener("pagehide", save);
})();
