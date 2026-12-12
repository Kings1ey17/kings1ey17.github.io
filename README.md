# Kingsley Liu

[Portfolio](https://kingsley-liu.kingsleyliu518.chatgpt.site) · [Selected work](https://kingsley-liu.kingsleyliu518.chatgpt.site/#work) · [Contact](https://kingsley-liu.kingsleyliu518.chatgpt.site/#connect)

I study commerce at UBC and build tools for golfers and PC gamers. This bilingual portfolio brings together Fairway Club, SIDE COMMS, and two studies on convertible bond valuation and media sentiment.

The homepage draws the characters **十七** in a grid of squares. Moving the pointer or touching the page sends a ripple through the grid. Six objects flip to reveal stories, and the résumé downloads directly. The site respects the system preference for reduced motion.

## Development

The site uses HTML, CSS, and JavaScript. No build step is required. To run it locally from the repository root, use

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:3000). The publishing source for GitHub Pages is the root of the `main` branch.

| File | Purpose |
| --- | --- |
| [content.js](content.js) | English and Simplified Chinese project descriptions, experience, object captions and contact information |
| [app.js](app.js) | Object flips, project previews, language switching and contact card |
| [halftone.js](halftone.js) | Canvas rendering and pointer interaction |
| [figures.js](figures.js) | SVG charts and illustrative simulated price paths |
| [assets/](assets/) | Product demos, object images and the downloadable résumé |
| [fonts/](fonts/) | Locally hosted fonts with their licenses |

The contact card is a visual interaction. Everything in this repository is public, including the résumé. If you adapt the code, replace the personal content and media with your own before publishing.

## Checks

The test scripts use Python, Playwright and Chromium. They serve local files through an in-memory fixture. Run each script from the repository root.

```sh
python3 tests/layout.py
python3 tests/interactions.py
python3 tests/motion.py
python3 tests/ripple.py
```
