// Exemplo: Vigilância 1.8 — enquanto um jogador assiste a uma câmera hackeada, o mestre líder liga a visão do Smoke (hasVision) nela.
// Uso: tools/emulador/run.sh vigilancia &  e depois  NODE_PATH=$(npm root -g) node tools/emulador/exemplos/vigilancia-smoke-camera.cjs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ok = (n, v, e) => console.log((JSON.stringify(v) === JSON.stringify(e) ? 'ok  ' : 'ERRO') + ' ' + n + ': ' + JSON.stringify(v));
  const errs = [];
  const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8001/index.html');
  await p.evaluate(() => {
    const img = (id, x, md = {}) => ({ id, name: id, type: 'IMAGE', layer: 'PROP', visible: true, locked: false, createdUserId: 'gmU', position: { x, y: 0 }, rotation: 0, scale: { x: 1, y: 1 }, image: { width: 100, height: 100, url: 'real.png' }, grid: { dpi: 100, offset: { x: 50, y: 50 } }, metadata: md });
    window.items = [
      img('cam1', 0, { 'vigilancia/camera': { smoke: true }, 'vigilancia/no': { name: 'Cam 1', type: 'camera', state: 'hackeado' } }),
      img('cam2', 500, { 'vigilancia/camera': { smoke: true }, 'vigilancia/no': { name: 'Cam 2', type: 'camera', state: 'ativo' } }),
      img('cam3', 900, { 'vigilancia/camera': {}, 'vigilancia/no': { name: 'Cam 3', type: 'camera', state: 'hackeado' } }),
    ];
    window.meta = {}; window.local = []; window.sent = [];
    window.players = [{ connectionId: 'gm1', role: 'GM', id: 'gmU', metadata: {} }, { connectionId: 'p1', role: 'PLAYER', id: 'ana', metadata: {} }];
    const apply = (d) => { for (const u of d.updates) { const it = window.items.find((i) => i.id === u.id); for (const [k, v] of Object.entries(u)) { if (v === undefined) delete it[k]; else it[k] = JSON.parse(JSON.stringify(v)); } } };
    window.change = () => window.emit('OBR_SCENE_ITEMS_EVENT_CHANGE', { items: JSON.parse(JSON.stringify(window.items)) });
    Object.assign(window.responders, {
      OBR_PLAYER_GET_ROLE: () => ({ role: 'GM' }), OBR_PLAYER_GET_ID: () => ({ id: 'gmU' }), OBR_PLAYER_GET_CONNECTION_ID: () => ({ connectionId: 'gm1' }),
      OBR_PARTY_GET_PLAYERS: () => ({ players: window.players }),
      OBR_SCENE_IS_READY: () => ({ ready: true }), OBR_SCENE_GRID_GET_DPI: () => ({ dpi: 100 }),
      OBR_SCENE_GET_METADATA: () => ({ metadata: window.meta }), OBR_SCENE_SET_METADATA: (d) => { Object.assign(window.meta, d.update); return {}; },
      OBR_SCENE_ITEMS_GET_ALL_ITEMS: () => ({ items: window.items }),
      OBR_SCENE_ITEMS_GET_ITEMS: (d) => ({ items: window.items.filter((i) => !d.ids || d.ids.includes(i.id)) }),
      OBR_SCENE_ITEMS_UPDATE_ITEMS: (d) => { apply(d); setTimeout(window.change, 5); return {}; },
      OBR_SCENE_LOCAL_GET_ALL_ITEMS: () => ({ items: window.local }),
      OBR_SCENE_LOCAL_ADD_ITEMS: (d) => { window.local.push(...d.items); return {}; },
      OBR_SCENE_LOCAL_DELETE_ITEMS: (d) => { window.local = window.local.filter((i) => !d.ids.includes(i.id)); return {}; },
      OBR_SCENE_LOCAL_UPDATE_ITEMS: () => ({}), OBR_PLAYER_GET_SELECTION: () => ({ selection: [] }),
      OBR_BROADCAST_SEND_MESSAGE: (d) => { window.sent.push([d.channel, d.data]); return {}; },
    });
  });
  const ref = Buffer.from('http://localhost:8001 room').toString('base64');
  await p.evaluate((u) => window.load(u), `http://localhost:8002/vigilancia/background.html?obrref=${ref}`);
  await p.waitForTimeout(900);
  const K = 'com.battle-system.smoke/hasVision';
  const vis = () => p.evaluate((K) => Object.fromEntries(window.items.map((i) => [i.id, K in i.metadata ? i.metadata[K] : 'intocada'])), K);
  const setFeed = async (cam) => { await p.evaluate((cam) => { window.players[1].metadata = cam ? { 'vigilancia/assistindo': cam } : {}; window.emit('OBR_PARTY_EVENT_CHANGE', { players: JSON.parse(JSON.stringify(window.players)) }); }, cam); await p.waitForTimeout(700); };
  ok('ninguém assistindo: nada é escrito (já estavam desligadas)', await vis(), { cam1: 'intocada', cam2: 'intocada', cam3: 'intocada' });
  await setFeed('cam1');
  ok('Ana assiste a câmera hackeada: visão do Smoke ligada só nela', await vis(), { cam1: true, cam2: 'intocada', cam3: 'intocada' });
  await setFeed('cam2');
  ok('Ana aponta para uma câmera não hackeada: nada liga e a anterior desliga', await vis(), { cam1: false, cam2: 'intocada', cam3: 'intocada' });
  await setFeed('cam3');
  ok('câmera sem a opção "smoke" nunca é mexida', await vis(), { cam1: false, cam2: 'intocada', cam3: 'intocada' });
  await setFeed('cam1');
  await setFeed('');
  ok('Ana para de assistir: a visão volta a desligar', await vis(), { cam1: false, cam2: 'intocada', cam3: 'intocada' });
  console.log('erros:', JSON.stringify(errs));
  await b.close();
})();
