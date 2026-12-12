# Xuan Yao · Academic homepage

[Visit the site](https://xuanwuji.github.io/)

English is the default. The language switch saves the reader’s choice in local storage. The profile uses Xuan Yao and the bibliography follows the published author name Yao Xuan.

## Editing

- `index.html` contains bilingual text, profile links, the bibliography, separate education and work histories and a short contact footer. Keep each BibTeX entry in sync with its DOI.
- `styles.css` uses the reader’s local Times New Roman and Song typefaces, with serif fallbacks. The site uses normal document scrolling.
- `script.js` handles language choice, the phone menu, citations and copying. Readers can access the English text and links without JavaScript.
- `mountain.webp` and `mountain-small.webp` serve two resolutions of the supplied landscape. The portrait and illustrations also load locally.

Keep the obfuscated email as displayed, including when copied. Keep phone numbers, raw addresses, mail links and private CV files out of the site.

## Preview and deployment

Run `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root and open [the local preview](http://127.0.0.1:4173/). GitHub Pages publishes the root of `main` directly.
