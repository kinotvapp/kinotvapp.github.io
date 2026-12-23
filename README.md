# kinotvapp.github.io

Public landing page for Kino, published at https://kinoverse.app/ (and https://kinotvapp.github.io/). kinoverse.app shows this repo through the Worker in kinoverse-web; its /tv/ is the Kino TV web.

Source lives in `index.html` (Spanish) and `en/index.html` (English), sharing `styles.css` and
`assets/`. No build step — GitHub Actions deploys the files as they are.

`instalar/` and `en/install/` are the install guide. The Windows, Linux, LG and Samsung links carry a version in the file name: when one is
released, update it in the four pages (the commands on the guide too). `node .github/check.mjs` fails if they differ.
