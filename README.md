# Rituraj Singh: portfolio

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Files
- `index.html`  the home page (text, sections, links)
- `projects.html`  the full Projects page (opened by "More projects")
- `writing.html`  the full Writing page (opened by "More writing")
- `data.js`  the project list, shared by the home page and projects.html
- `mandala.png`  the line-art flower behind the photo stack
- `styles.css`  all colors, fonts and layout
- `script.js`   the project list and the interactive behavior

## Where to edit what
| I want to change...                    | Open this file | Look for |
|----------------------------------------|----------------|----------|
| Name, headline, intro text             | index.html     | `HERO` comment |
| Photos in the stack                    | put `photo1.jpg`, `photo2.jpg`, `photo3.jpg` next to index.html | `.pc` cards in `HERO` |
| Resume link                            | index.html     | search `drive.google.com` (2 places) |
| Work / education entries               | index.html     | `.ex` blocks inside `EXPERIENCE` |
| Experience heading                     | index.html     | `The current chapter,` |
| Projects (title, text, links, tags)    | data.js        | the `P` list |
| Research cards and their links         | index.html     | `RESEARCH` comment |
| Article cards (X links, titles)        | index.html and writing.html | `WRITING` comment (keep both in sync) |
| The name in the top bar                | index.html, projects.html, writing.html | `class="brand"` ; size is `nav a.brand` in styles.css |
| Closing statement and social icons     | index.html     | `CLOSING STATEMENT` comment |
| Colors and fonts                       | styles.css     | the `:root` block at the top |

## Adding a project
Copy one entry in the `P` list in `data.js`, change the `id`, title, description and links.
To make it appear in the Research cards, add a link in `index.html` with `href="#your-id"`.

## Publishing on GitHub Pages
1. Create a repo named `RiturajSingh2004.github.io`.
2. Upload these files (and your photos) to the repo root.
3. Settings, Pages, deploy from the `main` branch. The site goes live at https://RiturajSingh2004.github.io
