# Shivani Gelera Couture — Homepage

High-fashion Indian couture homepage. Semantic HTML5 + modular CSS + vanilla JavaScript, no build step and no runtime dependencies beyond Google Fonts.

## Run locally

```powershell
cd C:\Users\sarth\shivanigeleracouture-homepage
python -m http.server 4173
```

Open `http://127.0.0.1:4173/`. Do not open `index.html` with `file://` — dialogs and module behavior are safer over HTTP.

## Structure

```
index.html          semantic markup, landmarks, dialogs, inline SVG icon sprite
styles.css          tokens → base → layout → components → responsive/reduced-motion
main.js             navigation, overlays, craft pins, gallery, forms, cursor, reveals
assets/images/      original photography supplied by the operator
```

## Photography to supply

Place original, rights-cleared files in `assets/images/` using these exact names. Until a file is present, the layout shows a framed "IMAGE AWAITED" panel instead of a broken image icon.

| File | Use | Suggested crop |
|---|---|---|
| `hero.jpg` + `hero-960.jpg` | 100vh full-bleed hero poster/still | 1920w and 960w derivatives of the seated-bride original; `object-position: center 25%` keeps the maang tikka in frame |
| `edit-crimson.jpg` | The Crimson Bridal Edit | 3:4 vertical |
| `edit-gilded.jpg` | Gilded Twilight | 3:4 vertical |
| `edit-pastel.jpg` | Pastel Reverie | 3:4 vertical |
| `edit-groom.jpg` | The Groom's Atelier | 3:4 vertical |
| `craft-garment.jpg` | Craft video poster | Seated-bride still shown before playback, off-screen, and under reduced motion |
| `assets/video/craft-atelier.mp4` | Craft split-screen main canvas | Muted atelier lace-sewing loop, `object-position: 45% 50%`; pins sit on the visible fabric/machine zones |
| `craft-neckline.jpg` | Reference crop for pin 01 | macro, not yet supplied |
| `craft-border.jpg` | Reference crop for pin 02 | macro, not yet supplied |
| `craft-dupatta.jpg` | Reference crop for pin 03 | macro, not yet supplied |
| `bride-01.jpg` … `bride-04.jpg` | Brides rail + ensemble lightbox | 3:4 vertical portraits, not yet supplied |
| `concierge-poster.jpg` | Concierge video poster | Frame from the ambient clip |
| `assets/video/concierge-ambient.mp4` | Concierge split banner ambient loop | Muted, looping, dark-graded; paused off-screen and under reduced motion |

The sewing-machine clip now lives in the Craft & Detail split canvas. `assets/video/hero-craft.mp4` is unused; the hero stays on the seated-bride still.

The three `craft-*.jpg` macro files are kept in the asset set for future pin imagery; the current panel uses `craft-garment.jpg` with the numbered pins.

## Implemented behavior

- Sticky header: transparent → alabaster on scroll; hamburger, search, currency preference, wishlist count, appointment pill.
- Full-screen navigation drawer with focus-trapped `<dialog>`, Esc close, backdrop close, focus restore.
- Search overlay filters edits, craft techniques, brides, and concierge; results jump to the matching section and pin.
- Craft spotlight: three numbered pins with `aria-pressed`, animated info-panel swap.
- Brides rail: scroll-snap, arrow buttons, mouse drag, keyboard arrows, ensemble lightbox, wishlist saved in `localStorage`.
- Currency and wishlist preferences persist in `localStorage`.
- Appointment and newsletter forms validate in the browser and report their state inline.
- Custom cursor with contextual labels on fine pointers only; parallax, reveals, and motion disabled under `prefers-reduced-motion`.
- Semantic landmarks, skip link, visible focus rings, accessible names on all icon buttons, meaningful image alt text.

## Known limits

- **No backend.** The appointment and newsletter forms validate and confirm locally; they do not send data. Wire them to a concierge inbox or mailing-list endpoint before launch.
- **Photography awaits delivery.** The generated-image provider was unavailable, so the operator chose to supply originals. Every image slot is wired and labeled.
- Google Fonts are an external dependency with `font-display: swap` and Georgia/system fallbacks; the page remains readable offline.
- Currency selection changes the displayed preference only — there are no prices on this homepage to convert.
