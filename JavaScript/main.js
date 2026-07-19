// Image sliders: dots and swipe, wired up from the images in each container
document.querySelectorAll(".project_image_container").forEach(container => {
    const images = [...container.querySelectorAll(".project_image")];
    if (images.length < 2) return;

    let current = Math.max(0, images.findIndex(img => img.classList.contains("active")));

    const nav = document.createElement("div");
    nav.className = "slider-nav";
    const dots = images.map((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Image " + (i + 1) + " of " + images.length);
        dot.addEventListener("click", () => show(i));
        nav.appendChild(dot);
        return dot;
    });
    container.appendChild(nav);

    function show(i) {
        i = (i + images.length) % images.length;
        images[current].classList.remove("active");
        dots[current].classList.remove("active");
        current = i;
        images[current].classList.add("active");
        dots[current].classList.add("active");
    }
    show(current);

    // Swipe between slides on touch screens
    let touch_start_x = null;
    container.addEventListener("touchstart", e => {
        touch_start_x = e.changedTouches[0].clientX;
    }, { passive: true });
    container.addEventListener("touchend", e => {
        if (touch_start_x === null) return;
        const dx = e.changedTouches[0].clientX - touch_start_x;
        touch_start_x = null;
        if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
});

// Scroll-down arrows
document.getElementById("about_anchor").addEventListener("click", () => {
    document.getElementById("about_container").scrollIntoView(true);
});

document.getElementById("projects_anchor").addEventListener("click", () => {
    document.getElementById("car_container").scrollIntoView(true);
});
