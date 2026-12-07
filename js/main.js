"use strict";

document.documentElement.classList.add("js");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Carousel: native scroll-snap for touch and trackpad, plus mouse drag,
// arrow buttons, arrow keys and dots for galleries with more than one slide
function initCarousel(gallery) {
    const slides = [...gallery.querySelectorAll(".slide")];
    slides.forEach(slide => { slide.draggable = false; });
    if (slides.length < 2) return;

    const media = document.createElement("div");
    const carousel = document.createElement("div");
    const dots = document.createElement("div");
    media.className = "media";
    carousel.className = "carousel";
    dots.className = "dots";
    dots.setAttribute("role", "group");
    dots.setAttribute("aria-label", "Choose photo");
    gallery.replaceWith(media);
    carousel.append(gallery);
    media.append(carousel, dots);

    gallery.tabIndex = 0;
    gallery.setAttribute("role", "region");
    gallery.setAttribute("aria-roledescription", "carousel");
    gallery.setAttribute("aria-label", (slides[0].alt || slides[0].getAttribute("aria-label")) + " photos");

    const last = slides.length - 1;
    const index = () => {
        const width = gallery.clientWidth;
        return width ? Math.max(0, Math.min(last, Math.round(gallery.scrollLeft / width))) : 0;
    };
    const go = (i, behavior = reducedMotion ? "instant" : "smooth") =>
        gallery.scrollTo({ left: Math.max(0, Math.min(last, i)) * gallery.clientWidth, behavior });

    const button = (className, label, onClick, parent) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = className;
        b.setAttribute("aria-label", label);
        b.addEventListener("click", onClick);
        parent.append(b);
        return b;
    };
    slides.filter(s => s.matches("video.clip")).forEach(video => {
        const b = button("playpause", "Pause video", () => toggleVideo(video, b), carousel);
        b.video = video;
        b.setAttribute("aria-pressed", "false");
    });
    const prev = button("arrow prev", "Previous photo", () => go(index() - 1), carousel);
    const next = button("arrow next", "Next photo", () => go(index() + 1), carousel);
    const dotButtons = slides.map((_, i) =>
        button("", `Photo ${i + 1} of ${slides.length}`, () => go(i), dots));

    let current = 0;
    const update = () => {
        const i = index();
        current = i;
        dotButtons.forEach((d, j) => d.setAttribute("aria-current", String(i === j)));
        prev.disabled = i === 0;
        next.disabled = i === last;
        carousel.querySelectorAll(".playpause").forEach(b => { b.hidden = slides[i] !== b.video; });
    };
    gallery.addEventListener("scroll", update, { passive: true });
    update();

    gallery.addEventListener("keydown", e => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!step) return;
        e.preventDefault();
        go(index() + step);
    });

    // Touch and pen scroll natively; only the mouse needs drag handling
    let drag = null;
    gallery.addEventListener("pointerdown", e => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag = { x: e.clientX, left: gallery.scrollLeft, start: index(), moved: false };
        gallery.setPointerCapture(e.pointerId);
    });
    gallery.addEventListener("pointermove", e => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) > 4) {
            drag.moved = true;
            gallery.classList.add("dragging");
        }
        if (drag.moved) gallery.scrollLeft = drag.left - dx;
    });
    const endDrag = e => {
        if (!drag) return;
        const { x, start, moved } = drag;
        drag = null;
        gallery.classList.remove("dragging");
        if (!moved) return;
        const dx = e.clientX - x;
        const threshold = gallery.clientWidth * 0.15;
        go(start + (dx < -threshold ? 1 : dx > threshold ? -1 : 0));
    };
    gallery.addEventListener("pointerup", endDrag);
    gallery.addEventListener("pointercancel", endDrag);
    gallery.addEventListener("lostpointercapture", () => {
        drag = null;
        gallery.classList.remove("dragging");
    });

    // Keep the current slide aligned when the layout width changes
    let resizeFrame = 0;
    new ResizeObserver(() => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => go(current, "instant"));
    }).observe(gallery);
}

document.querySelectorAll(".gallery").forEach(initCarousel);

// Clips play only while mostly on screen and not paused by the visitor;
// reduced motion keeps the poster until the visitor presses play
function toggleVideo(video, b) {
    const paused = video.dataset.userPaused !== "true";
    video.dataset.userPaused = String(paused);
    b.setAttribute("aria-pressed", String(paused));
    b.setAttribute("aria-label", paused ? "Play video" : "Pause video");
    if (paused) video.pause();
    else video.play().catch(() => {});
}

const clips = new IntersectionObserver(entries => {
    entries.forEach(({ target, intersectionRatio }) => {
        if (intersectionRatio > 0.5 && target.dataset.userPaused !== "true") target.play().catch(() => {});
        else target.pause();
    });
}, { threshold: [0, 0.5] });
document.querySelectorAll("video.clip").forEach(video => {
    if (reducedMotion) {
        video.dataset.userPaused = "true";
        const b = video.closest(".carousel")?.querySelector(".playpause");
        b?.setAttribute("aria-pressed", "true");
        b?.setAttribute("aria-label", "Play video");
    }
    clips.observe(video);
});

// The "Featured Completed Projects" pill hides once the projects heading is on screen or passed
const more = document.querySelector(".more");
const projectsHeading = document.querySelector("#projects > h2");
if (more && projectsHeading) {
    new IntersectionObserver(([entry]) => {
        more.classList.toggle("gone", entry.isIntersecting || entry.boundingClientRect.top < 0);
    }, { rootMargin: "0px 0px -20% 0px" }).observe(projectsHeading);
    // Move focus with the jump, so a keyboard user is not left on the hidden pill
    more.addEventListener("click", () => setTimeout(() => projectsHeading.focus({ preventScroll: true })));
}
