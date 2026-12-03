// Exemplo: Vigilância 1.7 — varredura do cyberdeck: nós hackeáveis ao alcance aparecem acima da névoa (camada POINTER).
// Uso: tools/emulador/run.sh vigilancia &  e depois  NODE_PATH=$(npm root -g) node tools/emulador/exemplos/vigilancia-varredura-cyberdeck.cjs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ok = (n, v, e) => console.log((JSON.stringify(v) === JSON.stringify(e) ? 'ok  ' : 'ERRO') + ' ' + n + ': ' + JSON.stringify(v));
  const errs = [];
  const setPrefs = async (p, pr) => { await p.evaluate((pr) => window.emit('OBR_BROADCAST_MESSAGE_vigilancia/prefs', { data: pr, connectionId: 'x' }), pr); await p.waitForTimeout(600); };
  async function open(role, id, conn, { access, prefs } = {}) {
    const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://localhost:8001/index.html');
    await p.evaluate(([role, id, conn, access, prefs]) => {
      const img = (id, name, x, y, md = {}, extra = {}) => ({ id, name, type: 'IMAGE', layer: 'PROP', visible: true, locked: false, createdUserId: 'gmU', position: { x, y }, rotation: 0, scale: { x: 1, y: 1 }, image: { width: 100, height: 100, url: 'real.png' }, grid: { dpi: 100, offset: { x: 50, y: 50 } }, metadata: md, ...extra });
      const nodo = (name, state = 'ativo', hidden = false) => ({ 'vigilancia/no': { name, type: 'painel', state, hidden } });
      window.items = [
        img('ana1', 'Ana', 0, 0, { 'vigilancia/commlink': true }, { layer: 'CHARACTER', createdUserId: 'ana' }),
        img('perto', 'Painel', 600, 0, nodo('Painel perto')),
        img('perto2', 'Camera', 0, 1100, { ...nodo('Camera', 'ativo'), 'vigilancia/camera': { angle: 90, range: 5 } }),
        img('borda', 'Servidor', 1300, 0, nodo('Servidor longe')),
        img('longe', 'Arquivo', 3000, 0, nodo('Arquivo longe')),
        img('oculto', 'Oculto na Matriz', 300, 300, nodo('Oculto', 'ativo', true)),
        img('invisivel', 'Escondido', 300, -300, nodo('Escondido'), { visible: false }),
        img('etq', 'Etiq', 0, -600, { ...nodo('Cofre'), 'vigilancia/etiqueta': { on: true, titulo: 'Cofre', linhas: '', alcance: 0 } }),
        img('semno', 'Mesa', 200, 200, {}),
      ];
      window.meta = { 'vigilancia/acesso': { players: access || [], autoApprove: false } };
      window.sent = []; window.local = [];
      const apply = (d) => { for (const u of d.updates) { const it = window.items.find((i) => i.id === u.id); for (const [k, v] of Object.entries(u)) { if (v === undefined) delete it[k]; else it[k] = JSON.parse(JSON.stringify(v)); } } };
      window.change = () => window.emit('OBR_SCENE_ITEMS_EVENT_CHANGE', { items: JSON.parse(JSON.stringify(window.items)) });
      Object.assign(window.responders, {
        OBR_PLAYER_GET_ROLE: () => ({ role }), OBR_PLAYER_GET_ID: () => ({ id }), OBR_PLAYER_GET_CONNECTION_ID: () => ({ connectionId: conn }),
        OBR_PARTY_GET_PLAYERS: () => ({ players: [{ connectionId: 'gm1', role: 'GM', id: 'gmU' }, { connectionId: 'p1', role: 'PLAYER', id: 'ana' }] }),
        OBR_SCENE_IS_READY: () => ({ ready: true }), OBR_SCENE_GRID_GET_DPI: () => ({ dpi: 100 }),
        OBR_SCENE_GET_METADATA: () => ({ metadata: window.meta }),
        OBR_SCENE_SET_METADATA: (d) => { Object.assign(window.meta, d.update); return {}; },
        OBR_SCENE_ITEMS_GET_ALL_ITEMS: () => ({ items: window.items }),
        OBR_SCENE_ITEMS_GET_ITEMS: (d) => ({ items: window.items.filter((i) => !d.ids || d.ids.includes(i.id)) }),
        OBR_SCENE_ITEMS_UPDATE_ITEMS: (d) => { apply(d); setTimeout(window.change, 5); return {}; },
        OBR_SCENE_LOCAL_GET_ALL_ITEMS: () => ({ items: window.local }),
        OBR_SCENE_LOCAL_ADD_ITEMS: (d) => { window.local.push(...d.items); return {}; },
        OBR_SCENE_LOCAL_DELETE_ITEMS: (d) => { window.local = window.local.filter((i) => !d.ids.includes(i.id)); return {}; },
        OBR_SCENE_LOCAL_UPDATE_ITEMS: () => ({}),
        OBR_PLAYER_GET_SELECTION: () => ({ selection: [] }),
        OBR_PLAYER_DESELECT: (d) => { window.deselected = (window.deselected || []).concat(d.items || []); return {}; },
        OBR_BROADCAST_SEND_MESSAGE: (d) => { window.sent.push([d.channel, d.data]); return {}; },
      });
    }, [role, id, conn, access, prefs]);
    const ref = Buffer.from('http://localhost:8001 room').toString('base64');
    await p.evaluate((u) => window.load(u), `http://localhost:8002/vigilancia/background.html?obrref=${ref}`);
    await p.waitForTimeout(900);
    if (prefs) { await setPrefs(p, prefs); }
    return p;
  }
  // [camada do rótulo do nó] por item, mais a lista de círculos de varredura
  const camadas = (p) => p.evaluate(() => {
    const ra = {}, ring = {};
    for (const i of window.local) {
      if (i.id.startsWith('vigilancia-ra-')) ra[i.id.replace('vigilancia-ra-', '')] = i.layer;
      if (i.id.startsWith('vigilancia-ring-')) ring[i.id.replace('vigilancia-ring-', '')] = i.layer;
    }
    return { ra, ring, varr: window.local.filter((i) => i.id.startsWith('vigilancia-varr-')).map((i) => [i.id.replace('vigilancia-varr-', ''), i.layer, i.width]), prende: window.local.filter((i) => i.id.startsWith('vigilancia-varr-')).map((i) => [i.attachedTo, (i.disableAttachmentBehavior || []).includes('SCALE'), (i.disableAttachmentBehavior || []).includes('POSITION')]) };
  });

  const ana = await open('PLAYER', 'ana', 'p1');
  let c = await camadas(ana);
  ok('Ana (cyberdeck, alcance padrão 12): painel e câmera ao alcance sobem acima da névoa; o servidor a 13 quadrados fica de fora', [c.ra.perto, c.ra.perto2, c.ra.borda], ['POINTER', 'POINTER', 'TEXT']);
  ok('nó longe (30 quadrados): continua na camada normal', [c.ra.longe, c.ring.longe], ['TEXT', 'DRAWING']);
  ok('o anel hexagonal também sobe', [c.ring.perto, c.ring.perto2], ['POINTER', 'POINTER']);
  ok('nó oculto na Matriz, item invisível e objeto sem nó não aparecem', [c.ra.oculto, c.ra.invisivel, c.ra.semno], [undefined, undefined, undefined]);
  ok('círculo do alcance (12 quadrados = 2400 px) só para o deck dela', c.varr, [['ana1', 'POINTER', 2400]]);
  ok('círculo do alcance preso ao token do deck (anda junto), sem escalar com ele, mas seguindo a posição', c.prende, [['ana1', true, false]]);
  const hit = await ana.evaluate(() => Object.fromEntries(window.local.filter((i) => /^vigilancia-(ra|ring)-(perto|longe)$/.test(i.id)).map((i) => [i.id.replace('vigilancia-', ''), i.disableHit])));
  ok('nó da varredura (ao alcance) é clicável; o fora do alcance continua sem clique', hit, { 'ra-perto': false, 'ring-perto': false, 'ra-longe': true, 'ring-longe': true });
  await ana.evaluate(() => window.emit('OBR_PLAYER_EVENT_CHANGE', { player: { id: 'ana', role: 'PLAYER', selection: ['vigilancia-ring-perto'] } }));
  await ana.waitForTimeout(500);
  ok('clicar no anel de um nó da varredura: solta a seleção (e abre o painel)', await ana.evaluate(() => window.deselected || []), ['vigilancia-ring-perto']);
  await ana.evaluate(() => { window.deselected = []; window.emit('OBR_PLAYER_EVENT_CHANGE', { player: { id: 'ana', role: 'PLAYER', selection: ['vigilancia-ring-longe'] } }); });
  await ana.waitForTimeout(400);
  ok('clicar num nó fora do alcance não faz nada', await ana.evaluate(() => window.deselected || []), []);
  const lbl = await ana.evaluate(() => window.local.filter((i) => i.id.includes('-etiq-')).map((i) => [i.id, i.layer]));
  ok('etiqueta de um nó ao alcance também sobe', lbl, [['vigilancia-etiq-etq', 'POINTER']]);

  // jogador troca o alcance para 40 quadrados (como no painel): o nó longe entra
  await setPrefs(ana, { raio: 40 });
  c = await camadas(ana);
  ok('alcance 40: o nó a 30 quadrados passa a ser visto através da névoa', [c.ra.longe, c.ra.borda], ['POINTER', 'POINTER']);

  const off = await open('PLAYER', 'ana', 'p1', { prefs: { varredura: false } });
  c = await camadas(off);
  ok('varredura desligada: tudo na camada normal e sem círculo', [c.ra.perto, c.ring.perto, c.varr.length], ['TEXT', 'DRAWING', 0]);

  const bob = await open('PLAYER', 'bob', 'p2', { access: ['bob'] });
  c = await camadas(bob);
  ok('Bob com acesso liberado pelo mestre, sem token de commlink: sem varredura, nós na camada normal', [c.ra.perto, c.ra.longe, c.varr.length], ['TEXT', 'TEXT', 0]);

  const gm = await open('GM', 'gmU', 'gm1');
  c = await camadas(gm);
  ok('mestre: sem mudança (camada normal), vê também o nó oculto e o invisível', [c.ra.perto, c.ra.oculto !== undefined, c.ra.invisivel !== undefined, c.varr.length], ['TEXT', true, true, 0]);
  console.log('erros:', JSON.stringify(errs));
  await b.close();
})();
