# nerdhexworld guides

The website for the guides that go with the nerdhexworld videos. One page per video.

## Add a guide for a new video
1. Copy `content/_template.json` to `content/<word>.json` and fill it in. `slug` becomes the page address and `word` is the comment word.
2. Put a square thumbnail in `content/thumbs/` and name it in `thumb`. `video` is the title under it, and `reel` is the Instagram link of the video (leave it empty to use the profile).
3. Run `node pdf.mjs` to make the PDF in `content/pdf/` (needs Google Chrome). Or put your own PDF there, named `<slug>.pdf`.
4. Push to `main`. The site rebuilds and publishes itself.

Block types: `text`, `steps`, `list`, `table`, `warning`, `emergency`, `levels` (the game layout, see `content/cyber.json`).
Text fields accept `**bold**` and `[link](https://...)`.
Keep mission order in a published `levels` guide: visitors' saved progress follows it.

## Change the logo
Set `logo` in `site.json` to another file from `brand/` (`nerdhexworld-logo-n.svg` is ready).

## Look at it before publishing
`node build.mjs` writes the site to `docs/` and a one-file copy to `preview.html`. Nothing to install.

## The Instagram step
A thumbnail opens the video's PDF. Android phones inside Instagram's own browser get the web page instead, because that browser cannot show PDFs.

The first PDF a visitor opens sends them to Instagram to follow and like, and opens when they come back. The site cannot check whether they did. The owner chose this step knowing that Meta's spam policy does not allow pages that require engagement before content; to make it optional again, add a link with class `go` to the first step in `build.mjs`.

All text on the site and in the PDFs is in English. After changing a guide, run `node pdf.mjs` again so its PDF matches.
