// Exemplo: Vigilância 1.10 — câmera só para quem tem commlink: a imagem da cena fica transparente; quem tem RA vê uma cópia local
// (acima da névoa quando o commlink está ao alcance); quem não tem não vê nada (nem o cone). A câmera continua vendo e avisando.
// Uso: tools/emulador/run.sh vigilancia &  e depois  NODE_PATH=$(npm root -g) node tools/emulador/exemplos/vigilancia-camera-so-commlink.cjs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ok = (n, v, e) => console.log((JSON.stringify(v) === JSON.stringify(e) ? 'ok  ' : 'ERRO') + ' ' + n + ': ' + JSON.stringify(v));
  const errs = [];
  const T = 'http://localhost:8002/vigilancia/transparente.png';
  async function open(role, id, conn, { access, pronta = true, deckX = 0, recusaPreso = false } = {}) {
    const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://localhost:8001/index.html');
    await p.evaluate(([role, id, conn, access, pronta, T, deckX, recusaPreso]) => {
      const img = (id, name, x, y, md = {}, extra = {}) => ({ id, name, type: 'IMAGE', layer: 'PROP', visible: true, locked: false, createdUserId: 'gmU', zIndex: 1, position: { x, y }, rotation: 0, scale: { x: 1, y: 1 }, image: { width: 100, height: 100, url: 'real.png', mime: 'image/png' }, grid: { dpi: 100, offset: { x: 50, y: 50 } }, metadata: md, ...extra });
      const camMd = { 'vigilancia/camera': { angle: 90, range: 8, showAll: true, soRA: true }, 'vigilancia/no': { name: 'Câmera 3', type: 'camera', state: 'ativo', hidden: false } };
      const cam = pronta
        ? img('cam', 'Câmera 3', 600, 0, { ...camMd, 'vigilancia/imagem-real': { url: 'camera.webp', mime: 'image/webp' } }, { image: { width: 100, height: 100, url: T, mime: 'image/png' } })
        : img('cam', 'Câmera 3', 600, 0, camMd, { image: { width: 100, height: 100, url: 'camera.webp', mime: 'image/webp' } });
      window.items = [
        img('ana1', 'Ana', deckX, 0, { 'vigilancia/commlink': true }, { layer: 'CHARACTER', createdUserId: 'ana' }),
        cam,
        img('rex', 'Rex', 900, 0, {}, { layer: 'CHARACTER', createdUserId: 'bob' }),
      ];
      window.meta = { 'vigilancia/acesso': { players: access || [], autoApprove: false } };
      window.sent = []; window.local = []; window.localUpd = 0; window.rejectErrors = recusaPreso;
      const apply = (list, d) => { for (const u of d.updates) { const it = list.find((i) => i.id === u.id); if (!it) continue; for (const [k, v] of Object.entries(u)) { if (k === 'id') continue; if (v === undefined) delete it[k]; else it[k] = JSON.parse(JSON.stringify(v)); } } };
      window.change = () => window.emit('OBR_SCENE_ITEMS_EVENT_CHANGE', { items: JSON.parse(JSON.stringify(window.items)) });
      Object.assign(window.responders, {
        OBR_PLAYER_GET_ROLE: () => ({ role }), OBR_PLAYER_GET_ID: () => ({ id }), OBR_PLAYER_GET_CONNECTION_ID: () => ({ connectionId: conn }),
        OBR_PARTY_GET_PLAYERS: () => ({ players: [{ connectionId: 'gm1', role: 'GM', id: 'gmU' }, { connectionId: 'p1', role: 'PLAYER', id: 'ana' }, { connectionId: 'p2', role: 'PLAYER', id: 'bob' }] }),
        OBR_SCENE_IS_READY: () => ({ ready: true }), OBR_SCENE_GRID_GET_DPI: () => ({ dpi: 100 }),
        OBR_SCENE_GET_METADATA: () => ({ metadata: window.meta }),
        OBR_SCENE_SET_METADATA: (d) => { Object.assign(window.meta, d.update); return {}; },
        OBR_SCENE_ITEMS_GET_ALL_ITEMS: () => ({ items: window.items }),
        OBR_SCENE_ITEMS_GET_ITEMS: (d) => ({ items: window.items.filter((i) => !d.ids || d.ids.includes(i.id)) }),
        OBR_SCENE_ITEMS_UPDATE_ITEMS: (d) => { apply(window.items, d); setTimeout(window.change, 5); return {}; },
        OBR_SCENE_LOCAL_GET_ALL_ITEMS: () => ({ items: window.local }),
        OBR_SCENE_LOCAL_GET_ITEMS: (d) => ({ items: window.local.filter((i) => !d.ids || d.ids.includes(i.id)) }),
        OBR_SCENE_LOCAL_ADD_ITEMS: (d) => { if (recusaPreso && d.items.some((i) => i.attachedTo && i.id.includes('-cra-'))) throw new Error('recusado'); window.local.push(...JSON.parse(JSON.stringify(d.items))); return {}; },
        OBR_SCENE_LOCAL_DELETE_ITEMS: (d) => { if (d.ids.includes('vigilancia-cra-cam')) window.craDel = (window.craDel || 0) + 1; window.local = window.local.filter((i) => !d.ids.includes(i.id)); return {}; },
        OBR_SCENE_LOCAL_UPDATE_ITEMS: (d) => { window.localUpd++; apply(window.local, d); return {}; },
        OBR_PLAYER_GET_SELECTION: () => ({ selection: [] }),
        OBR_PLAYER_GET_METADATA: () => ({ metadata: {} }),
        OBR_BROADCAST_SEND_MESSAGE: (d) => { window.sent.push([d.channel, d.data]); return {}; },
      });
    }, [role, id, conn, access, pronta, T, deckX, recusaPreso]);
    const ref = Buffer.from('http://localhost:8001 room').toString('base64');
    await p.evaluate((u) => window.load(u), `http://localhost:8002/vigilancia/background.html?obrref=${ref}`);
    await p.waitForTimeout(1200);
    return p;
  }
  const copia = (p) => p.evaluate(() => { const c = window.local.find((i) => i.id === 'vigilancia-cra-cam'); return c ? { url: c.image.url, mime: c.image.mime, layer: c.layer, preso: c.attachedTo, hit: c.disableHit, vis: c.visible, pos: c.position } : null; });
  const cone = (p) => p.evaluate(() => !!window.local.find((i) => i.id === 'vigilancia-cone-cam'));

  // mestre líder abre a cena com a câmera recém-marcada (imagem ainda normal): ele troca pela transparente e guarda a original
  const gm = await open('GM', 'gmU', 'gm1', { pronta: false });
  const cena = await gm.evaluate(() => { const c = window.items.find((i) => i.id === 'cam'); return [c.image.url.endsWith('/transparente.png'), c.image.mime, c.metadata['vigilancia/imagem-real']]; });
  ok('mestre líder: imagem da cena vira transparente e a original fica guardada', cena, [true, 'image/png', { url: 'camera.webp', mime: 'image/webp' }]);
  let c = await copia(gm);
  ok('mestre vê a câmera (cópia local com a imagem real, camada normal, presa ao item)', c && [c.url, c.mime, c.layer, c.preso, c.hit], ['camera.webp', 'image/webp', 'PROP', 'cam', true]);
  const viu = await gm.evaluate(() => window.sent.filter(([ch]) => ch === 'vigilancia/viu').map(([, d]) => d.camera));
  await gm.evaluate(() => { const r = window.items.find((i) => i.id === 'rex'); r.position = { x: 950, y: 10 }; window.change(); });
  await gm.waitForTimeout(800);
  await gm.evaluate(() => { const r = window.items.find((i) => i.id === 'rex'); r.position = { x: 2900, y: 10 }; window.change(); });
  await gm.waitForTimeout(800);
  await gm.evaluate(() => { const r = window.items.find((i) => i.id === 'rex'); r.position = { x: 1000, y: 0 }; window.change(); });
  await gm.waitForTimeout(900);
  const viu2 = await gm.evaluate(() => window.sent.filter(([ch]) => ch === 'vigilancia/viu').map(([, d]) => d.tokens));
  ok('a câmera transparente continua vendo: Rex sai e volta ao cone → aviso "viu"', viu2.flat().includes('rex'), true);

  // mover a câmera: a cópia acompanha sem ser apagada e recriada (atualização no lugar)
  const antes = await gm.evaluate(() => window.craDel || 0);
  await gm.evaluate(() => { const k = window.items.find((i) => i.id === 'cam'); k.position = { x: 650, y: 50 }; window.change(); });
  await gm.waitForTimeout(500);
  c = await copia(gm);
  ok('mover a câmera: cópia segue no lugar (update, sem recriar)', [c.pos, (await gm.evaluate(() => window.craDel || 0)) === antes], [{ x: 650, y: 50 }, true]);

  // Trocador troca a imagem depois: o líder guarda a nova como real e volta a transparente
  await gm.evaluate(() => { const k = window.items.find((i) => i.id === 'cam'); k.image = { ...k.image, url: 'camera-quebrada.png', mime: 'image/png' }; window.change(); });
  await gm.waitForTimeout(600);
  const tr = await gm.evaluate(() => { const k = window.items.find((i) => i.id === 'cam'); return [k.image.url.endsWith('/transparente.png'), k.metadata['vigilancia/imagem-real'].url]; });
  ok('imagem trocada depois (Trocador): vira a nova real, cena continua transparente', tr, [true, 'camera-quebrada.png']);
  c = await copia(gm);
  ok('cópia do mestre passa a mostrar a imagem nova', c.url, 'camera-quebrada.png');

  // desligar a opção: a imagem original volta
  await gm.evaluate(() => { const k = window.items.find((i) => i.id === 'cam'); k.metadata['vigilancia/camera'] = { ...k.metadata['vigilancia/camera'], soRA: false }; window.change(); });
  await gm.waitForTimeout(600);
  const off = await gm.evaluate(() => { const k = window.items.find((i) => i.id === 'cam'); return [k.image.url, k.metadata['vigilancia/imagem-real']]; });
  ok('desligar: imagem original volta e a cópia some', [off, await copia(gm)], [['camera-quebrada.png', null], null]);

  // jogadora com commlink ao lado (6 quadrados): vê a câmera acima da névoa e o cone
  const ana = await open('PLAYER', 'ana', 'p1');
  c = await copia(ana);
  ok('Ana (commlink a 6 quadrados): vê a câmera ACIMA da névoa (POINTER), imagem real, sem clique', c && [c.url, c.layer, c.hit, c.vis], ['camera.webp', 'POINTER', true, true]);
  ok('Ana vê o cone (Jogadores também veem o cone)', await cone(ana), true);
  const anaLonge = await open('PLAYER', 'ana', 'p1', { deckX: -3000 });
  c = await copia(anaLonge);
  ok('Ana com o commlink longe (36 quadrados): vê a câmera na camada normal (a névoa cobre)', c && c.layer, 'PROP');

  // jogador sem commlink: não vê a câmera nem o cone (a imagem da cena é transparente)
  const bob = await open('PLAYER', 'bob', 'p2');
  ok('Bob sem commlink: sem cópia e sem cone; na cena só a imagem transparente', [await copia(bob), await cone(bob), await bob.evaluate(() => window.items.find((i) => i.id === 'cam').image.url.endsWith('/transparente.png'))], [null, false, true]);
  const bobLib = await open('PLAYER', 'bob', 'p2', { access: ['bob'] });
  c = await copia(bobLib);
  ok('Bob liberado pelo mestre (sem token de commlink): vê a câmera na camada normal', c && c.layer, 'PROP');
  const ruim = await open('PLAYER', 'ana', 'p1', { recusaPreso: true });
  c = await copia(ruim);
  ok('Owlbear recusa a cópia presa: cria solta (câmera aparece mesmo assim) e o resto continua', [c && c.url, c && c.preso, c && c.layer, await cone(ruim)], ['camera.webp', null, 'POINTER', true]);
  console.log('erros:', JSON.stringify(errs));
  await b.close();
})();
