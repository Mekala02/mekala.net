# mekala.net

Personal website of Mehmet Eren Kala, served by GitHub Pages. Plain HTML, CSS and JavaScript, no build step.

## Layout

- `index.html` - all content
- `404.html` - page GitHub Pages shows for unknown URLs
- `css/master.css` - styles; colours and sizes are variables at the top
- `js/main.js` - photo carousels, clip autoplay, the scroll pill
- `fonts/` - self-hosted Lexend
- `images/` - WebP photos, each with a `_480` copy for phones
- `videos/` - short muted clips
- `robots.txt`, `sitemap.xml`, `llms.txt` - for search engines and AI tools; update `lastmod` and `llms.txt` when content changes

## Adding a project

Copy one `<article class="project">` block in `index.html`. A gallery with two or more
`.slide` images becomes a carousel automatically; a single image stays static.
For a video slide use `<video class="slide clip" ... muted loop playsinline>`.

## Cache busting

After changing CSS or JS, bump the `?v=` number on the links in `index.html`.

## Local preview

    python3 -m http.server 8000
