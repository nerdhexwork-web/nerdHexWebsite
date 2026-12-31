# nerdhexworld guides

The website for the guides that go with the nerdhexworld videos. One page per video.

## Add a guide for a new video
1. Copy `content/_template.json` to `content/<word>.json` and fill it in. `slug` becomes the page address and `word` is the comment word.
2. Put a square thumbnail in `content/thumbs/` and name it in `thumb`. `video` is the title under it, and `reel` is the Instagram link of the video (leave it empty to use the profile).
3. Push to `main`. The site rebuilds and publishes itself.

Block types: `text`, `steps`, `list`, `table`, `warning`, `emergency`, `levels` (the game layout, see `content/cyber.json`).
Text fields accept `**bold**` and `[link](https://...)`.
Keep mission order in a published `levels` guide: visitors' saved progress follows it.

## Change the logo
Set `logo` in `site.json` to another file from `brand/` (`nerdhexworld-logo-n.svg` is ready).

## Look at it before publishing
`node build.mjs` writes the site to `docs/` and a one-file copy to `preview.html`. Nothing to install.

## The Instagram step
The first click on a thumbnail asks the visitor to like and follow, with a link to skip. Keep the skip link: Meta's spam policy does not allow pages that require a like or follow before showing content.
