# CliDemy: Website Redesign

A playful, colourful, multi-page redesign of **CliDemy, The Climate Academy**, for children aged **3–8** and their parents.
Built with plain HTML, CSS and JavaScript, plus **Three.js** for the 3D scenes. There is no build step.

## Run locally
The pages use JavaScript modules, so serve the folder over HTTP. Opening the files directly with `file://` won't work.

```bash
cd clidemy-homepage
python3 -m http.server 5173      # or: npx serve .
# open http://localhost:5173
```

To deploy, upload the whole folder to any static host: Netlify Drop, Vercel or GitHub Pages.

## Pages
| Page | What's on it |
|---|---|
| `index.html` | **3D Earth hero.** A low-poly planet with trees, wind turbines, solar-roof houses and a driving EV. Drag to spin it, tap it for confetti; it twirls as you scroll. Also: age picker, world cards, Meet Riya, Watch-Play-Do, 30-second quiz, Shorts, parent section, mission, newsletter |
| `worlds.html` | **3D scroll flight.** The camera flies between three floating islands (Microbes Forest, Solar City, EV Street) as you scroll. Tap an island to visit it. Then world cards |
| `world.html?w=forest\|solar\|ev` | World page: episode list with Watch links and "I watched it!" ticks, progress ring, fun facts, world quiz, at-home missions, badge |
| `play.html` | Climate Quiz (by topic), Memory Match (easy and tricky), Sort It! waste-sorting game, Explorer Passport with 8 badges |
| `shorts.html` | Short of the day, Surprise me! picker, category filters |
| `parents.html` | Progress dashboard, explorer name, screen-time buddy, age guide, teacher prompts, printable mission cards, FAQ |
| `about.html` | Our story, pillars, 2030/2035 goals, Riya and Dr. Root, contact form |

## Features
- **Progress saved on the device.** Stars, episodes watched, missions and badges are stored in `localStorage`, with no account and no server. Parents can reset it.
- **Screen-time buddy.** A countdown that keeps running across pages and ends with a friendly "planet break" screen.
- **Read-aloud** 🔊 for pre-readers, using the browser's built-in speech synthesis.
- **Sounds** are off by default; the 🔇 button in the header turns them on.
- **Scroll animations:** reveal effects, staggered cards, parallax, number count-ups, a rainbow scroll-progress bar with a rocket, and animated page transitions.
- **Interactive cards:** 3D tilt and shine on world cards, flip cards in the memory game.
- **Accessibility:** semantic landmarks, skip link, ARIA states, visible focus rings. `prefers-reduced-motion` turns off all motion, including 3D animation.
- **Responsive** from 320px phones up, with a mobile menu. 3D scenes fall back to illustrations if WebGL is unavailable.

## Structure
```
index.html  worlds.html  world.html  play.html  shorts.html  parents.html  about.html
css/main.css            design system + all page styles
js/app.js               header/footer, progress store, sound, speech, scroll FX, confetti, quiz, timer
js/data.js              worlds, episodes, quizzes, facts, missions, badges (edit content here)
js/components.js        world scenes (SVG), world cards, tilt, character art
js/three-earth.js       Three.js home hero planet
js/three-islands.js     Three.js scroll-driven island flight
js/home.js, worlds.js, world.js, play.js, shorts.js, parents.js, about.js   per-page logic
vendor/three.module.min.js   Three.js r160 (MIT), bundled so the site works offline
assets/logo.svg, assets/favicon.svg
```

## Notes for the CliDemy team
- **Character art is placeholder.** Riya, Dr. Root and the world scenes are simple SVG stand-ins. Replace them with official artwork.
- **Watch links** open a search for each episode title on the CliDemy YouTube channel. Swap in direct video URLs in `js/data.js` when you have them.
- **Episode titles:** EP 2–5 of Microbes Forest are paraphrased from the current site. EV Street lists the two known titles plus a link to the channel.
- **Newsletter** (home page) is front-end only. **Contact form** (`about.html`) opens the visitor's email app addressed to hello@clidemy.com. Connect both to a form backend when going live.
- **Audience age:** the current Story page says 6–12; this redesign targets 3–8 as requested.

## Developer
Designed & developed by **Vanshika Munjal**.
