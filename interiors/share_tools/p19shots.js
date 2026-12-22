// Phase 19: one 1200x630 preview shot per place (UI hidden) + its intro caption text
const { chromium } = require('playwright');
const fs = require('fs');
const O = '/tmp/claude-0/s/246383619282/scratchpad/p19/raw/';
fs.mkdirSync(O, { recursive: true });
const PLACES = (process.argv[2] || 'campus,mosque,lobby,lobbyA,lobby3,lobbyA3,roofB,dorm,classroom,teachers,owner,library,science,computer,dining,common,prayer,study,warden,laundry,sickbay,admin,exam,medical').split(',');
const AT = { campus: '&at=100,-150,0' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const meta = fs.existsSync(O + 'meta.json') ? JSON.parse(fs.readFileSync(O + 'meta.json')) : {};
  for (const k of PLACES) {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    await p.goto('http://127.0.0.1:8771/tour.html?q=high&place=' + k + (AT[k] || ''));
    await p.waitForSelector('#start', { state: 'visible', timeout: 240000 });
    await p.click('#start', { noWaitAfter: true });
    await p.waitForTimeout(2500);
    const cap = await p.evaluate(() => ({ t: document.querySelector('#caption h3').textContent, d: document.querySelector('#caption p').textContent, sel: document.querySelector('#bPlace option:checked')?.textContent }));
    await p.addStyleTag({ content: 'body > *:not(#view){display:none!important}' });
    await p.waitForTimeout(4000);
    await p.screenshot({ path: O + k + '.png' });
    meta[k] = cap; console.log(k, '|', cap.sel, '|', cap.t);
    await p.close();
  }
  fs.writeFileSync(O + 'meta.json', JSON.stringify(meta, null, 1));
  await b.close();
})();
