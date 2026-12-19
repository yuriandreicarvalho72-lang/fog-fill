import { revealItems, smokeSweepPlan, OLHAR, smokeChanges, SMOKE_HAS_VISION, inScan, nodesAround, canWatch, maskCommands, cmdsBounds, CAM, NODE, DECK, wallsFrom, rayDist, blocked, inCone, sees, coneDir, conePolygon, seenBy, camOn, nodeOf, hasAccess, nodeChanges, doorLock } from "../src/core.js";
const ok = (n, v, e) => console.log((JSON.stringify(v) === JSON.stringify(e) ? "ok  " : "ERRO") + " " + n + ": " + JSON.stringify(v));
const r1 = (v) => Math.round(v * 10) / 10;

const cell = 100;
const wall = { id: "w", type: "WALL", position: { x: 500, y: 0 }, rotation: 0, scale: { x: 1, y: 1 }, blocking: true, points: [{ x: 0, y: -1000 }, { x: 0, y: 1000 }] };
const walls = wallsFrom([wall, { ...wall, id: "w2", blocking: false, position: { x: 300, y: 0 } }]);
ok("parede da névoa dinâmica (as que não bloqueiam ficam de fora)", walls.length, 1);
ok("parede girada e deslocada", wallsFrom([{ ...wall, rotation: 90, position: { x: 0, y: 200 } }]).map((s) => [r1(s.a.x), r1(s.a.y), r1(s.b.x), r1(s.b.y)]), [[1000, 200, -1000, 200]]);
ok("linha de visão do Smoke & Spectre", wallsFrom([{ type: "LINE", position: { x: 0, y: 0 }, startPosition: { x: 0, y: 0 }, endPosition: { x: 10, y: 0 }, metadata: { "com.battle-system.smoke/isVisionLine": true } }]).length, 1);
ok("raio para na parede", r1(rayDist({ x: 0, y: 0 }, 1, 0, walls, 2000)), 500);
ok("raio sem parede vai até o alcance", rayDist({ x: 0, y: 0 }, -1, 0, walls, 800), 800);
ok("parede no meio bloqueia", blocked({ x: 0, y: 0 }, { x: 700, y: 0 }, walls), true);
ok("sem parede no meio", blocked({ x: 0, y: 0 }, { x: 400, y: 100 }, walls), false);

const cam = { angle: 90, range: 8, dir: 0, sweep: 0, period: 8 };
ok("dentro do cone", inCone({ x: 0, y: 0 }, 0, cam, { x: 300, y: 100 }, cell), true);
ok("fora do ângulo", inCone({ x: 0, y: 0 }, 0, cam, { x: 100, y: 300 }, cell), false);
ok("fora do alcance", inCone({ x: 0, y: 0 }, 0, cam, { x: 900, y: 0 }, cell), false);
ok("ângulo atravessando 180°", inCone({ x: 0, y: 0 }, 180, cam, { x: -300, y: -50 }, cell), true);
ok("360° vê em volta", inCone({ x: 0, y: 0 }, 0, { ...cam, angle: 360 }, { x: -300, y: 0 }, cell), true);
ok("vê através do vazio, não através da parede", [sees({ x: 0, y: 0 }, 0, cam, { x: 400, y: 0 }, walls, cell), sees({ x: 0, y: 0 }, 0, cam, { x: 600, y: 0 }, walls, cell)], [true, false]);

const it = (id, x, y, md = {}, extra = {}) => ({ id, type: "IMAGE", layer: "CHARACTER", visible: true, position: { x, y }, rotation: 0, metadata: md, ...extra });
ok("direção = rotação do item + direção", coneDir({ rotation: 90 }, { dir: 45, sweep: 0 }), 135);
ok("varredura: começa no meio, vai até metade da amplitude", [coneDir({ rotation: 0 }, { dir: 0, sweep: 90, period: 4 }, 0), r1(coneDir({ rotation: 0 }, { dir: 0, sweep: 90, period: 4 }, 1000))], [0, 45]);

const camera = it("c", 0, 0, { [CAM]: { angle: 90, range: 8 }, [NODE]: { name: "Saguão", type: "camera", state: "ativo" } }, { layer: "PROP" });
const tokens = [camera, it("a", 300, 0), it("b", 600, 0), it("h", 200, 0, {}, { visible: false }), it("g", 250, 50, {}), it("p", 300, 20, {}, { layer: "PROP" })];
ok("quem a câmera vê (atrás da parede, escondido e objetos não)", seenBy(camera, tokens, walls, cell), ["a", "g"]);
ok("ignora aliados", seenBy({ ...camera, metadata: { ...camera.metadata, [CAM]: { angle: 90, range: 8, ignore: ["g"] } } }, tokens, walls, cell), ["a"]);
const loop = { ...camera, metadata: { ...camera.metadata, [NODE]: { state: "loop", type: "camera" } } };
ok("em loop não vê", [camOn(loop), seenBy(loop, tokens, walls, cell)], [false, []]);

const poly = conePolygon(0, cam, walls, cell, { x: 0, y: 0 });
ok("cone começa na câmera e é cortado pela parede", [poly[0], Math.max(...poly.map((p) => r1(p.x)))], [{ x: 0, y: 0 }, 500]);
ok("cone 360° sem ponto central", conePolygon(0, { ...cam, angle: 360 }, [], cell, { x: 0, y: 0 }).length, 120);

ok("nó com padrão", nodeOf({ name: "Porta", metadata: { [NODE]: {} } }), { name: "Porta", type: "outro", state: "ativo", hidden: false });
ok("acesso: mestre", hasAccess("u1", "GM", [], {}), true);
ok("acesso: marcado pelo mestre", hasAccess("u1", "PLAYER", [], { players: ["u1"] }), true);
ok("acesso: dono de token com cyberdeck", hasAccess("u1", "PLAYER", [{ createdUserId: "u1", metadata: { [DECK]: true } }], {}), true);
ok("acesso: dono pelo Arsenal", hasAccess("u2", "PLAYER", [{ createdUserId: "gm", metadata: { [DECK]: true, "arsenal/dono": "u2" } }], {}), true);
ok("sem acesso", hasAccess("u3", "PLAYER", [{ createdUserId: "u1", metadata: { [DECK]: true } }], {}), false);

const prev = new Map([["c", "ativo"], ["d", "ativo"]]);
ok("mudança de estado de nó", nodeChanges(prev, [camera, it("d", 0, 0, { [NODE]: { name: "Porta", type: "porta", state: "hackeado" } })]).map((c) => [c.id, c.prev, c.state]), [["d", "ativo", "hackeado"]]);
ok("porta hackeada destrava, ativa trava, loop não mexe", [doorLock({ type: "porta", state: "hackeado" }), doorLock({ type: "porta", state: "ativo" }), doorLock({ type: "porta", state: "loop" }), doorLock({ type: "camera", state: "ativo" })], [false, true, null, null]);

// ---------- visão especial ----------
import { VISION, visionOf, activeModes, toggleVision, FLOOR, EST_DATA, presentVisible, sameFloor } from "../src/core.js";
const eye = (id, by, modes, on) => ({ id, type: "IMAGE", layer: "CHARACTER", createdUserId: by, metadata: { [VISION]: { modes, on } } });
ok("modos ligados do jogador", activeModes("p1", "PLAYER", [eye("a", "p1", ["termica", "baixa"], ["termica"]), eye("b", "p2", ["baixa"], ["baixa"])]), ["termica"]);
ok("token marcado como dele no Arsenal conta", activeModes("p2", "PLAYER", [{ ...eye("c", "gm", ["baixa"], ["baixa"]), metadata: { [VISION]: { modes: ["baixa"], on: ["baixa"] }, "arsenal/dono": "p2" } }]), ["baixa"]);
ok("mestre vê os originais (nenhum modo)", activeModes("gm", "GM", [eye("a", "gm", ["termica"], ["termica"])]), []);
ok("sem 'on' = tudo ligado", visionOf({ metadata: { [VISION]: { modes: ["termica"] } } }).on, ["termica"]);
ok("desligar térmica", toggleVision({ modes: ["termica", "baixa"], on: ["termica", "baixa"] }, "termica", false).on, ["baixa"]);
ok("ligar modo que não tem: nada muda", toggleVision({ modes: ["baixa"], on: [] }, "termica", true).on, []);
ok("desligar todos", toggleVision({ modes: ["termica", "baixa"], on: ["termica", "baixa"] }, "todos", false).on, []);

// ---------- andares ----------
const groups = [{ id: "pr", kind: "floors", current: "t", states: [{ id: "t" }, { id: "a1" }] }];
const up = { ...it("u", 300, 0), visible: false, metadata: { [FLOOR]: { g: "pr", f: "a1" }, [EST_DATA]: { pr: { t: { visible: false }, a1: { visible: true } } } } };
const camUp = { ...camera, metadata: { ...camera.metadata, [FLOOR]: { g: "pr", f: "a1" } } };
const camDown = { ...camera, metadata: { ...camera.metadata, [FLOOR]: { g: "pr", f: "t" } } };
ok("token escondido só porque o andar dele não é o mostrado: presente", presentVisible(up, groups), true);
ok("mesmo andar / outro andar / sem andar", [sameFloor(camUp, up), sameFloor(camDown, up), sameFloor(camera, up)], [true, false, true]);
ok("câmera do andar de cima vê o token de cima (mesmo com o térreo mostrado)", seenBy(camUp, [camUp, up], [], cell, 0, groups), ["u"]);
ok("câmera do térreo não vê quem está em cima", seenBy(camDown, [camDown, up], [], cell, 0, groups), []);

// ---- ver pela câmera ----
{
  const dk = { id: 'tk', metadata: { [DECK]: true }, createdUserId: 'p1' };
  const camH = { id: 'c1', position: { x: 100, y: 100 }, metadata: { [CAM]: {}, [NODE]: { state: 'hackeado' } } };
  const camA = { id: 'c2', position: { x: 0, y: 0 }, metadata: { [CAM]: {} } };
  const semCam = { id: 'x', metadata: {} };
  ok("ver pela câmera: jogador com commlink só vê câmera hackeada", [canWatch(camH, 'p1', 'PLAYER', [dk], {}), canWatch(camA, 'p1', 'PLAYER', [dk], {})], [true, false]);
  ok("ver pela câmera: sem commlink não vê", canWatch(camH, 'p2', 'PLAYER', [dk], {}), false);
  ok("ver pela câmera: item que não é câmera não serve; mestre vê qualquer câmera", [canWatch(semCam, 'p1', 'PLAYER', [dk], {}), canWatch(camA, 'gm', 'GM', [], {})], [false, true]);
  const m = maskCommands([[0, 0, 0], [1, 50, 0], [1, 0, 50], [5]], 1000);
  ok("máscara: retângulo grande + buraco do cone", [m.length, m[0], m[4], m[5]], [9, [0, -1000, -1000], [5], [0, 0, 0]]);
  ok("caixa do cone somada à posição da câmera", cmdsBounds([[0, 0, 0], [1, 50, 0], [1, 0, -20], [5]], { x: 100, y: 100 }), { min: { x: 100, y: 80 }, max: { x: 150, y: 100 } });
}

// ---- nós ao redor ----
{
  const n = (id, x) => ({ id, position: { x, y: 0 } });
  const r = nodesAround([n('a', 500), n('b', 100), n('c', 3000)], [{ x: 0, y: 0 }], 100, 10);
  ok("nós ao redor: ordenados por distância e com alcance", [r.perto.map((x) => [x.item.id, x.dist]), r.longe.map((i) => i.id), r.temDeck], [[['b', 1], ['a', 5]], ['c'], true]);
  ok("alcance 0 = todos", nodesAround([n('c', 3000)], [{ x: 0, y: 0 }], 100, 0).perto.length, 1);
  ok("sem commlink (acesso do mestre): todos, sem distância", nodesAround([n('a', 5)], [], 100, 10).perto.map((x) => x.dist), [null]);
}

// ---- guardas não ativam a câmera ----
{
  const cam = { id: 'c', layer: 'PROP', type: 'IMAGE', position: { x: 0, y: 0 }, metadata: { [CAM]: { angle: 360, range: 10 } } };
  const guarda = { id: 'g', type: 'IMAGE', layer: 'CHARACTER', position: { x: 100, y: 0 }, metadata: { [CAM]: { angle: 90, range: 5 } } };
  const pc = { id: 'p', type: 'IMAGE', layer: 'CHARACTER', position: { x: 0, y: 100 }, metadata: {} };
  ok("câmera não vê guarda por padrão, vê o jogador", seenBy(cam, [cam, guarda, pc], [], 100), ['p']);
  const cam2 = { ...cam, metadata: { [CAM]: { angle: 360, range: 10, verGuardas: true } } };
  ok("com 'vê guardas' ligado, vê os dois", seenBy(cam2, [cam2, guarda, pc], [], 100).sort(), ['g', 'p']);
}

// ---- lasers ----
{
  const { laserOf, laserOn, laserSegments, nearOnSegment, stepCrosses, laserTouched, laserWatchers, laserStep, LASER } = await import("../src/core.js");
  const lin = { id: 'l', type: 'LINE', position: { x: 0, y: 0 }, startPosition: { x: 0, y: 100 }, endPosition: { x: 300, y: 100 }, metadata: { [LASER]: {} } };
  const tk = (id, x, y, extra = {}) => ({ id, type: 'IMAGE', layer: 'CHARACTER', position: { x, y }, image: { width: 100 }, grid: { dpi: 100 }, scale: { x: 1, y: 1 }, metadata: {}, ...extra });
  ok("laser: segmento da linha", laserSegments(lin), [{ a: { x: 0, y: 100 }, b: { x: 300, y: 100 } }]);
  ok("laser: ativo por padrão; desativado/hackeado não dispara", [laserOn(lin), laserOn({ ...lin, metadata: { [LASER]: {}, [NODE]: { state: 'desativado' } } }), laserOn({ ...lin, metadata: { [LASER]: {}, [NODE]: { state: 'hackeado' } } })], [true, false, false]);
  ok("laser: caminho de retas e curva", [laserSegments({ type: 'PATH', position: { x: 10, y: 0 }, scale: { x: 1, y: 1 }, rotation: 0, commands: [[0, 0, 0], [1, 50, 0], [1, 50, 50], [5]] }).length, laserSegments({ type: 'CURVE', position: { x: 0, y: 0 }, points: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }], style: {} }).length], [3, 2]);
  ok("ponto mais perto no feixe", nearOnSegment({ x: 50, y: 130 }, { x: 0, y: 100 }, { x: 300, y: 100 }), { d: 30, q: { x: 50, y: 100 } });
  ok("passo que atravessa", [stepCrosses({ x: 50, y: 60 }, { x: 50, y: 140 }, { x: 0, y: 100 }, { x: 300, y: 100 }), stepCrosses({ x: 50, y: 60 }, { x: 50, y: 90 }, { x: 0, y: 100 }, { x: 300, y: 100 })], [true, false]);
  ok("encostar: token em cima do feixe sim, longe não", laserTouched(lin, [tk('a', 100, 110), tk('b', 100, 400)], null, 100).map((h) => h.id), ['a']);
  ok("atravessou rápido (pulou o feixe): pega pelo passo anterior", laserTouched(lin, [tk('a', 100, 300)], new Map([['a', { x: 100, y: -100 }]]), 100).map((h) => h.id), ['a']);
  const guarda = tk('g', 50, 100, { metadata: { [CAM]: {} } });
  ok("guarda/câmera não corta o laser (padrão), nem quem está na lista", [laserWatchers(lin, [lin, guarda, tk('a', 1, 1), tk('i', 2, 2)]).length, laserWatchers({ ...lin, metadata: { [LASER]: { ignore: ['i'] } } }, [tk('a', 1, 1), tk('i', 2, 2)]).map((t) => t.id)], [2, ['a']]);
  ok("com 'ignoraGuardas' desligado, o guarda corta", laserWatchers({ ...lin, metadata: { [LASER]: { ignoraGuardas: false } } }, [guarda]).length, 1);
  const s1 = laserStep(new Set(), ['a'], 0, 10000, 3);
  ok("entrou: dispara", [s1.fresh, s1.fire], [['a'], true]);
  const s2 = laserStep(s1.inside, ['a'], 10000, 10400, 3);
  ok("continua dentro: não repete", [s2.fresh, s2.fire], [[], false]);
  const s3 = laserStep(new Set(), ['a'], 10000, 11000, 3);
  ok("saiu e voltou dentro do cooldown: não dispara", s3.fire, false);
  ok("passado o cooldown: dispara de novo", laserStep(new Set(), ['a'], 10000, 13100, 3).fire, true);
}

// ---- varredura do cyberdeck (1.7) ----
{
  const d = [{ x: 0, y: 0 }, { x: 2000, y: 0 }];
  ok("varredura: dentro do alcance de um dos decks", [inScan({ x: 500, y: 0 }, d, 100, 10), inScan({ x: 1800, y: 100 }, d, 100, 10)], [true, true]);
  ok("varredura: fora do alcance de todos", inScan({ x: 1000, y: 0 }, d, 100, 5), false);
  ok("varredura: alcance 0 = tudo, sem deck = nada", [inScan({ x: 9999, y: 0 }, d, 100, 0), inScan({ x: 0, y: 0 }, [], 100, 10)], [true, false]);
  ok("varredura: na borda conta", inScan({ x: 1000, y: 0 }, [{ x: 0, y: 0 }], 100, 10), true);
}

// ---- visão do Smoke nas câmeras assistidas (1.8) ----
{
  const cam = (id, extra = {}, node = { state: 'hackeado' }, md = {}) => ({ id, type: 'IMAGE', position: { x: 0, y: 0 }, metadata: { [CAM]: { smoke: true, ...extra }, [NODE]: node, ...md } });
  const c1 = cam('c1'), c2 = cam('c2', {}, { state: 'ativo' }), c3 = { ...cam('c3'), metadata: { [CAM]: {}, [NODE]: { state: 'hackeado' } } };
  ok("smoke: jogador assistindo câmera hackeada liga a visão", smokeChanges([c1, c2, c3], [{ cam: 'c1', gm: false }]), [{ id: 'c1', on: true }]);
  ok("smoke: câmera não hackeada não liga para jogador; para o mestre liga", [smokeChanges([c2], [{ cam: 'c2', gm: false }]), smokeChanges([c2], [{ cam: 'c2', gm: true }])], [[], [{ id: 'c2', on: true }]]);
  ok("smoke: câmera sem a opção ligada nunca é tocada", smokeChanges([c3], [{ cam: 'c3', gm: true }]), []);
  const ligada = cam('c4', {}, { state: 'hackeado' }, { [SMOKE_HAS_VISION]: true });
  ok("smoke: ninguém assistindo desliga; já no estado certo não muda", [smokeChanges([ligada], []), smokeChanges([ligada], [{ cam: 'c4', gm: false }])], [[{ id: 'c4', on: false }], []]);
  ok("smoke: hack desfeito com jogador ainda apontando para ela desliga", smokeChanges([cam('c5', {}, { state: 'ativo' }, { [SMOKE_HAS_VISION]: true })], [{ cam: 'c5', gm: false }]), [{ id: 'c5', on: false }]);
}

// ---- câmera com varredura: o token gira junto enquanto alguém assiste (1.8.1) ----
{
  const cam = (id, extra = {}, rot = 30, md = {}) => ({ id, type: 'IMAGE', position: { x: 0, y: 0 }, rotation: rot, metadata: { [CAM]: { smoke: true, sweep: 60, period: 8, ...extra }, [NODE]: { state: 'hackeado' }, ...md } });
  const t = 2000; // seno(2π·2/8) = 1 → desvio +30
  const p1 = smokeSweepPlan([cam('a')], [{ cam: 'a', gm: false }], t);
  ok("varredura+smoke: assistindo guarda a base e gira o token", p1.map((u) => [u.id, u.olhar, Math.round(u.rotation)]), [['a', 30, 60]]);
  const girada = cam('a', {}, 60, { [OLHAR]: 30 });
  ok("varredura+smoke: já no ângulo certo não muda", smokeSweepPlan([girada], [{ cam: 'a', gm: false }], t), []);
  ok("varredura+smoke: parou de assistir restaura a rotação-base", smokeSweepPlan([girada], [], t), [{ id: 'a', rotation: 30, olhar: null }]);
  ok("varredura+smoke: sem varredura, sem opção ou em ronda nunca gira", [smokeSweepPlan([cam('b', { sweep: 0 })], [{ cam: 'b', gm: true }], t), smokeSweepPlan([cam('c', { smoke: false })], [{ cam: 'c', gm: true }], t), smokeSweepPlan([cam('d')], [{ cam: 'd', gm: true }], t, () => true)], [[], [], []]);
  ok("o cone usa a base guardada, não a rotação girada", coneDir(girada, { dir: 0, sweep: 0 }, t), 30);
}

// ---- ver pela câmera revela o cone sem depender do Smoke (1.9) ----
{
  const camIt = { id: 'cam', type: 'IMAGE', layer: 'PROP', position: { x: 0, y: 0 }, metadata: { [CAM]: {} } };
  const mk = (id, layer, x, extra = {}) => ({ id, type: 'IMAGE', layer, position: { x, y: 0 }, visible: true, scale: { x: 1, y: 1 }, image: { width: 100, height: 100 }, grid: { dpi: 100 }, zIndex: 0, metadata: {}, ...extra });
  const items = [camIt, mk('tok', 'CHARACTER', 300), mk('mapa', 'MAP', 100), mk('longe', 'PROP', 5000), mk('oculto', 'PROP', 200, { visible: false }), mk('fog', 'FOG', 100, { type: 'FOG' })];
  ok("revela: só visíveis ao alcance, mapa antes do token, sem a própria câmera", revealItems(items, camIt, { range: 8 }, 100).map((i) => i.id), ['mapa', 'tok']);
}

// ---------------- câmera só para quem tem commlink (1.10) ----------------
{
  const { RA_IMG, isTransp, soRAFix, applySoRA, soRAView } = await import("../src/core.js");
  const T = "https://x.github.io/fog-fill/vigilancia/transparente.png";
  const camRA = (md = {}, extra = {}) => ({ id: "cr", type: "IMAGE", layer: "PROP", visible: true, position: { x: 0, y: 0 }, image: { url: "cam.webp", mime: "image/webp", width: 100, height: 100 },
    metadata: { [CAM]: { angle: 90, range: 8, soRA: true }, [NODE]: { name: "C", type: "camera", state: "ativo" }, ...md }, ...extra });
  ok("transparente reconhecido", [isTransp(T), isTransp(T + "?v=2"), isTransp("cam.webp")], [true, true, false]);
  const f1 = soRAFix(camRA(), T);
  ok("ligar: guarda a imagem real e põe a transparente", [f1.image.url, f1.image.mime, f1.real], [T, "image/png", { url: "cam.webp", mime: "image/webp" }]);
  const ligada = camRA({ [RA_IMG]: { url: "cam.webp", mime: "image/webp" } }, { image: { url: T, mime: "image/png", width: 100, height: 100 } });
  ok("já ligada: nada a fazer", soRAFix(ligada, T), null);
  const trocada = { ...ligada, image: { ...ligada.image, url: "cam-quebrada.png", mime: "image/png" } };
  ok("imagem trocada depois (Trocador): a nova vira a real", soRAFix(trocada, T).real, { url: "cam-quebrada.png", mime: "image/png" });
  const desl = { ...ligada, metadata: { ...ligada.metadata, [CAM]: { soRA: false } } };
  const f2 = soRAFix(desl, T);
  ok("desligar: devolve a imagem original", [f2.image.url, f2.image.mime, f2.real], ["cam.webp", "image/webp", null]);
  const d = JSON.parse(JSON.stringify(desl)); applySoRA(d, f2);
  ok("aplicar: imagem volta e o backup some", [d.image.url, d.metadata[RA_IMG]], ["cam.webp", undefined]);
  const semCam = { ...ligada, metadata: { [RA_IMG]: ligada.metadata[RA_IMG] } };
  ok("deixou de ser câmera: devolve a imagem", soRAFix(semCam, T).image.url, "cam.webp");
  ok("câmera comum: nada", soRAFix(camRA({ [CAM]: { soRA: false } }), T), null);
  const deck = [{ x: 500, y: 0 }];
  ok("sem commlink (sem RA): não vê", soRAView(ligada, { ra: false, decks: deck, dpi: 100 }), null);
  ok("mestre: camada normal", soRAView(ligada, { gm: true }), "normal");
  ok("commlink ao alcance (12): acima da névoa; longe: normal", [soRAView(ligada, { ra: true, decks: deck, dpi: 100 }), soRAView(ligada, { ra: true, decks: [{ x: 5000, y: 0 }], dpi: 100 })], ["acima", "normal"]);
  const alc3 = { ...ligada, metadata: { ...ligada.metadata, [CAM]: { soRA: true, raAlcance: 3 } } };
  ok("alcance da câmera (3) vale no lugar do commlink", soRAView(alc3, { ra: true, decks: deck, dpi: 100 }), "normal");
  ok("acesso pelo mestre sem token: vê, camada normal", soRAView(ligada, { ra: true, decks: [], dpi: 100 }), "normal");
  ok("escondida ou oculta na Matriz: jogador não vê", [soRAView({ ...ligada, visible: false }, { ra: true, decks: deck, dpi: 100 }), soRAView({ ...ligada, metadata: { ...ligada.metadata, [NODE]: { hidden: true, type: "camera" } } }, { ra: true, decks: deck, dpi: 100 })], [null, null]);
  ok("câmera continua vendo com a imagem transparente", seenBy(ligada, [ligada, it("a", 300, 0)], [], 100), ["a"]);
}
