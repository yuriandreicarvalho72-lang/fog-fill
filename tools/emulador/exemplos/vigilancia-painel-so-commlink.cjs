// Exemplo: Vigilância 1.10 — painel: caixa "Só quem tem commlink vê esta câmera" troca a imagem pela transparente e devolve ao desmarcar.
// Uso: tools/emulador/run.sh vigilancia &  e depois  NODE_PATH=$(npm root -g) node tools/emulador/exemplos/vigilancia-painel-so-commlink.cjs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const ok = (n, v, e) => console.log((JSON.stringify(v) === JSON.stringify(e) ? 'ok  ' : 'ERRO') + ' ' + n + ': ' + JSON.stringify(v));
  await p.goto('http://localhost:8001/index.html');
  await p.evaluate(() => {
    const img = (id, name, x, md = {}) => ({ id, name, type: 'IMAGE', layer: 'PROP', visible: true, locked: false, createdUserId: 'gm', position: { x, y: 0 }, rotation: 0, scale: { x: 1, y: 1 }, image: { width: 100, height: 100, url: 'camera.webp', mime: 'image/webp' }, grid: { dpi: 100, offset: { x: 50, y: 50 } }, text: { plainText: name, richText: [], style: {} }, metadata: md });
    window.items = [img('cam', 'Câmera 1', 0, { 'vigilancia/camera': { angle: 90, range: 5 }, 'vigilancia/no': { name: 'Câmera 1', type: 'camera', state: 'ativo' } })];
    window.meta = {}; window.local = []; window.pmeta = {};
    const apply = (d) => { for (const u of d.updates) { const it = window.items.find((i) => i.id === u.id); for (const [k, v] of Object.entries(u)) { if (k !== 'id') it[k] = JSON.parse(JSON.stringify(v)); } } };
    Object.assign(window.responders, {
      OBR_PLAYER_GET_ROLE: () => ({ role: 'GM' }), OBR_PLAYER_GET_ID: () => ({ id: 'gm' }), OBR_PLAYER_GET_CONNECTION_ID: () => ({ connectionId: 'c1' }),
      OBR_PARTY_GET_PLAYERS: () => ({ players: [] }), OBR_SCENE_IS_READY: () => ({ ready: true }), OBR_SCENE_GRID_GET_DPI: () => ({ dpi: 100 }),
      OBR_SCENE_GET_METADATA: () => ({ metadata: window.meta }), OBR_ROOM_GET_METADATA: () => ({ metadata: {} }),
      OBR_SCENE_ITEMS_GET_ALL_ITEMS: () => ({ items: window.items }), OBR_SCENE_ITEMS_GET_ITEMS: (d) => ({ items: window.items.filter((i) => !d.ids || d.ids.includes(i.id)) }),
      OBR_SCENE_ITEMS_UPDATE_ITEMS: (d) => { apply(d); setTimeout(() => window.emit('OBR_SCENE_ITEMS_EVENT_CHANGE', { items: JSON.parse(JSON.stringify(window.items)) }), 5); return {}; },
      OBR_SCENE_LOCAL_GET_ALL_ITEMS: () => ({ items: window.local }), OBR_SCENE_LOCAL_ADD_ITEMS: (d) => { window.local.push(...d.items); return {}; },
      OBR_SCENE_LOCAL_DELETE_ITEMS: () => ({}), OBR_SCENE_LOCAL_UPDATE_ITEMS: () => ({}),
      OBR_PLAYER_GET_SELECTION: () => ({ selection: ['cam'] }), OBR_BROADCAST_SEND_MESSAGE: () => ({}),
      OBR_PLAYER_GET_METADATA: () => ({ metadata: window.pmeta }), OBR_PLAYER_SET_METADATA: () => ({}),
      OBR_THEME_GET_THEME: () => ({ theme: { mode: 'DARK', primary: { main: '#bb99ff' }, secondary: { main: '#ee99ff' }, background: { default: '#222', paper: '#333' }, text: { primary: '#fff', secondary: '#ccc', disabled: '#999' } } }),
    });
  });
  const ref = Buffer.from('http://localhost:8001 room').toString('base64');
  await p.evaluate((u) => window.load(u), `http://localhost:8002/vigilancia/index.html?obrref=${ref}`); await p.waitForTimeout(1200);
  const fr = p.frames()[1];
  await fr.click('#camRA'); await p.waitForTimeout(700);
  ok('marcar a caixa: opção ligada e imagem da cena transparente', await p.evaluate(() => { const c = window.items[0]; return [c.metadata['vigilancia/camera'].soRA, c.image.url.endsWith('/transparente.png'), c.metadata['vigilancia/imagem-real'].url]; }), [true, true, 'camera.webp']);
  ok('campo de alcance aparece', await fr.evaluate(() => !!document.querySelector('[data-cam="raAlcance"]')), true);
  await fr.fill('[data-cam="raAlcance"]', '5'); await fr.dispatchEvent('[data-cam="raAlcance"]', 'change'); await p.waitForTimeout(500);
  ok('alcance salvo', await p.evaluate(() => window.items[0].metadata['vigilancia/camera'].raAlcance), 5);
  await fr.click('#camRA'); await p.waitForTimeout(700);
  ok('desmarcar: imagem original volta', await p.evaluate(() => [window.items[0].image.url, window.items[0].image.mime, window.items[0].metadata['vigilancia/imagem-real']]), ['camera.webp', 'image/webp', undefined]);
  await fr.click('#camRA'); await p.waitForTimeout(700); await fr.click('#camDel'); await p.waitForTimeout(700);
  ok('deixar de ser câmera com a opção ligada: imagem original volta', await p.evaluate(() => [window.items[0].image.url, !!window.items[0].metadata['vigilancia/camera']]), ['camera.webp', false]);
  console.log('erros:', JSON.stringify(errs));
  await b.close();
})();
