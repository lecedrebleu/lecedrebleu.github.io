const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");
const sharp = require("sharp");

const root = __dirname;
const outputDirectory = path.join(root, "exports");
const filenames = [
  "01-couverture.png",
  "02-semaine.png",
  "03-saxophone.png",
  "04-fanfare.png",
  "05-prepajam.png",
  "06-guitare-en-ensemble.png",
  "07-chant-interieur.png",
  "08-conclusion.png",
];

async function render() {
  fs.mkdirSync(outputDirectory, { recursive: true });

  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });
  const page = await browser.newPage({
    deviceScaleFactor: 1,
    viewport: { width: 1200, height: 1400 },
  });

  await page.goto(pathToFileURL(path.join(root, "index.html")).href, {
    waitUntil: "load",
  });
  await page.evaluate(() => document.fonts.ready);

  const slides = page.locator(".slide");
  const count = await slides.count();
  if (count !== filenames.length) {
    throw new Error(`Expected ${filenames.length} slides, found ${count}.`);
  }

  for (let index = 0; index < count; index += 1) {
    const slide = slides.nth(index);
    const box = await slide.boundingBox();
    if (!box || Math.round(box.width) !== 1080 || Math.round(box.height) !== 1350) {
      throw new Error(`Unexpected dimensions for slide ${index + 1}.`);
    }

    await slide.screenshot({
      path: path.join(outputDirectory, filenames[index]),
      type: "png",
    });
  }

  await browser.close();

  const thumbnailWidth = 250;
  const thumbnailHeight = 313;
  const gap = 24;
  const sheetWidth = thumbnailWidth * 4 + gap * 5;
  const sheetHeight = thumbnailHeight * 2 + gap * 3;
  const composites = [];

  for (let index = 0; index < filenames.length; index += 1) {
    const input = path.join(outputDirectory, filenames[index]);
    const thumbnail = await sharp(input)
      .resize(thumbnailWidth, thumbnailHeight, { fit: "fill" })
      .png()
      .toBuffer();
    composites.push({
      input: thumbnail,
      left: gap + (index % 4) * (thumbnailWidth + gap),
      top: gap + Math.floor(index / 4) * (thumbnailHeight + gap),
    });
  }

  await sharp({
    create: {
      width: sheetWidth,
      height: sheetHeight,
      channels: 3,
      background: "#f7f4ea",
    },
  })
    .composite(composites)
    .png()
    .toFile(path.join(outputDirectory, "apercu-carrousel.png"));

  console.log(`Rendered ${count} slides to ${outputDirectory}`);
}

render().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
