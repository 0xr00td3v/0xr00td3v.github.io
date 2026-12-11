(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const STIFFNESS = 170;
    const DAMPING = 26;
    const WHEEL_MULTIPLIER = 1;
    const REST = 0.1;

    let position = window.scrollY;
    let target = position;
    let velocity = 0;
    let running = false;
    let last = 0;

    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clamp = (value) => Math.min(Math.max(value, 0), maxScroll());

    function normalize(event) {
        if (event.deltaMode === 1) return event.deltaY * 16;
        if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
        return event.deltaY;
    }

    function step(now) {
        const dt = Math.min((now - last) / 1000, 1 / 30);
        last = now;

        const force = STIFFNESS * (target - position) - DAMPING * velocity;
        velocity += force * dt;
        position += velocity * dt;

        if (Math.abs(target - position) < REST && Math.abs(velocity) < REST) {
            position = target;
            velocity = 0;
            running = false;
        }

        window.scrollTo(0, position);

        if (running) requestAnimationFrame(step);
    }

    function start() {
        if (running) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(step);
    }

    window.addEventListener("wheel", (event) => {
        if (document.querySelector("dialog[open]")) return;
        if (event.ctrlKey || event.deltaX && Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        event.preventDefault();
        if (!running) {
            position = target = window.scrollY;
            velocity = 0;
        }
        target = clamp(target + normalize(event) * WHEEL_MULTIPLIER);
        start();
    }, { passive: false });

    window.addEventListener("scroll", () => {
        if (!running) position = target = window.scrollY;
    }, { passive: true });

    document.addEventListener("click", (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute("href").slice(1);
        const element = id ? document.getElementById(id) : document.body;
        if (!element) return;
        event.preventDefault();
        position = window.scrollY;
        target = clamp(element.getBoundingClientRect().top + window.scrollY);
        start();
        history.pushState(null, "", `#${id}`);
    });

    window.addEventListener("resize", () => {
        target = clamp(target);
    });
})();
