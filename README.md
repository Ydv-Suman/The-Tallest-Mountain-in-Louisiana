# The Tallest Mountain in Louisiana

I’m Suman Yadav, a computer science student from Nepal studying in Louisiana. The highest point in my new home state is just 535 feet above sea level, so I built a mountain of my own. This interactive portfolio tells the story of my 2026, one camp at a time.

The trail starts in Monroe, where I learned to build AI tools. Along the way, my team made the hackathon finals, my research went to Hawaii without me, and internship rejections kept coming. The dotted line beyond December leads to my next goal, graduation in May 2027.

## Explore the climb

Scroll, use the arrow keys, or select a month to explore the trail. On phones, the story stays below the mountain as the portrait moves. The site respects the system’s reduced motion setting.

## Run locally

Use Node.js 22.12+ and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The site runs entirely in the browser.

## Check and publish

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with Oxlint |
| `npm run build` | Create the production site in `dist/` |
| `npm run preview` | Serve the latest production build locally |

To deploy, publish the contents of `dist/` to a static host.

## Update the site

- Edit chapter text and project links in `STOPS` in `src/App.jsx`. Keep each chapter after the introduction paired with a matching entry in `route`.
- Adjust the layout and animations in `src/App.css`. Global styles and reduced motion rules live in `src/index.css`.
- The two images live in `src/assets/`. The trail coordinates follow the 1672 × 941 landscape in `ridge.png`. The introduction and moving marker share `portrait.png`.
# The-Tallest-Mountain-in-Louisiana
