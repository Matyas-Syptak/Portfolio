# Attribution and provenance inventory

Reviewed 2026-12-09 against the current working tree. The entries below identify known resources and unresolved questions. Public accessibility or a file's presence here is not proof of ownership or permission.

## Fonts

- **Playfair Display** — Google Fonts, https://github.com/google/fonts/tree/main/ofl/playfairdisplay; Claus Eggers Sørensen and contributors; SIL Open Font License 1.1, https://github.com/google/fonts/blob/main/ofl/playfairdisplay/OFL.txt. Used in styles/site.css and portfolio HTML pages. Font files are remotely served, not bundled. OFL permits use, modification and redistribution subject to its conditions, including preservation of copyright and license notices in redistributed copies. No font modifications identified. License verified; exact served version is controlled by Google Fonts.
- **DM Sans** — https://github.com/google/fonts/tree/main/ofl/dmsans; Colophon Foundry and DM font contributors; SIL Open Font License 1.1, https://github.com/google/fonts/blob/main/ofl/dmsans/OFL.txt. Used in styles/site.css, portfolio HTML pages, and standalone game footers. Remote font, no local copy or modification identified. Same OFL conditions apply. License verified.
- **Inter** — games/get-slimed.html lists Inter as a local system font fallback. No font file or remote font import was identified in that game. Inter project: https://github.com/rsms/inter, SIL OFL 1.1. A visitor's installed font remains subject to its own license.

## Bundled libraries

- **three.js** — games/nightshift.html, bundled and minified; three.js authors, copyright © 2010–2025; MIT License, https://github.com/mrdoob/three.js/blob/dev/LICENSE. Complete copyright and permission notice preserved inside the HTML file. MIT permits use, modification and redistribution subject to preservation of the copyright and permission notice. Source version and modifications to the bundled build are unresolved.
- **esbuild** — games/nightshift.html; Evan Wallace, copyright © 2020; MIT License, https://github.com/evanw/esbuild/blob/main/LICENSE.md. Complete notice preserved inside that HTML. MIT permits use, modification and redistribution subject to preservation of notice. The exact bundled build and version require confirmation.

## Site code, effects and game content

- index.html, biology.html, about.html, projects.html, resume.html, contact.html, scripts/, styles/site.css, preview.mjs, games/get-slimed.html and the non-library parts of games/nightshift.html include work developed or modified with Codex assistance in this chat. Earlier authorship, any external inspiration translated into code, and independently copyrightable contributions are not established. Do not assume sole human authorship or exclusive rights to generated code. No claim is made that a provenance audit can identify every borrowed fragment.
- scripts/ink-marbling.js, scripts/name.js and scripts/word-effects.js contain procedural canvas/SVG/animation implementations. No external shader source was identified in the reviewed source; independent origin is unresolved. The inline game bundle contains shaders associated with its libraries and game code.
- Game models, audio, textures, branding, and any bundled dependencies in both games require detailed creator and license verification. Their specific provenance cannot be established from the current inventory alone.
- CSS and inline SVG shapes and lettering appear in the site; no external icon package was identified. Source and ownership of any creative design elements not independently documented remain unresolved.

## Photographs and research

- images/contact-portrait.jpg — supplied by the user from a local photo; photographer, rights holder, publishing and AI-processing permissions unresolved. Original file copied without metadata changes. A basic metadata tag check did not find standard EXIF Artist or Copyright tags; other metadata and ownership remain unverified. Confirm rights before publication.
- images/baobab-and-cacao.jpg — existing image, currently not displayed; photographer and rights unresolved. A basic metadata tag check did not find standard EXIF Artist or Copyright tags; other metadata and ownership remain unverified. Confirm rights before future publication.
- Biology descriptions refer to Kuang Lab and CReAtE Lab work; research, data, results, institutional names, and contributions may involve institutions, supervisors and collaborators. Ownership and disclosure permissions are unresolved. Review unpublished or confidential content with relevant rights holders before publication.
- Scientific references are linked by DOI on biology.html with author/year information. These are citations, not licenses or source code. No ownership of referenced papers is claimed.
- No institutional logos were identified in the active portfolio pages. Institutional names and marks remain with their owners; use does not imply endorsement.

## TDM and hosting

HTML metadata reserves rights only to the extent Matyas Syptak can legally exercise them and links to the scoped copyright policy. The separate game HTML files contain mixed third-party material and have no blanket TDM meta reservation. This does not alter third-party licenses or statutory exceptions. GitHub Pages is hosted at /Portfolio/, so a file at /Portfolio/robots.txt is not a domain-root robots.txt. A /.well-known/tdmrep.json file likewise requires origin-root control. HTTP headers cannot be configured by this static checkout. No crawler block is claimed. The original image files have not been assigned copyright metadata because authorship is unverified.
