// Renders the drawn Android screens and both install guide pictures. The iPhone screens are
// real captures (public/install/iphone-*.webp) and need a new recording to change. Needs Playwright with Chromium.
// Usage: node docs/install/source/render.cjs [address shown in the phone screens]
//   e.g. node docs/install/source/render.cjs glilot.app
const { chromium } = require('playwright');
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');

const root = join(__dirname, '../../..');
const address = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  const open = async (file, width) => {
    const page = await browser.newPage({ viewport: { width, height: 1500 }, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(join(root, file)).href);
    await page.evaluate(() => document.fonts.ready);
    return page;
  };

  const screens = await open('docs/install/source/screens.html', 1560);
  if (address) {
    await screens.evaluate((to) => {
      for (const el of document.querySelectorAll('bdi'))
        if (el.textContent.startsWith('glilot-nayedet.onrender.com')) el.textContent = to;
    }, address);
  }
  for (const el of await screens.locator('.s').all()) {
    const png = (await el.screenshot()).toString('base64');
    const webp = await screens.evaluate(async (data) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const canvas = Object.assign(document.createElement('canvas'), {
        width: img.width,
        height: img.height,
      });
      canvas.getContext('2d').drawImage(img, 0, 0);
      return canvas.toDataURL('image/webp', 0.85).split(',')[1];
    }, png);
    const name = await el.getAttribute('data-name');
    writeFileSync(join(root, `public/install/${name}.webp`), Buffer.from(webp, 'base64'));
  }

  const guide = await open('public/install.html', 560);
  await guide.addStyleTag({ content: 'nav, .open, #share { display: none }' });
  await guide.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  for (const phone of ['iphone', 'android'])
    await guide
      .locator(`[data-phone=${phone}]`)
      .screenshot({ path: join(root, `docs/install/${phone}.png`) });
  await browser.close();
})();
