// ---------- 世界装饰 ----------
const decos = [];
const patchCanvas = document.createElement('canvas');
(function makeGrass() {
  const S = 220; patchCanvas.width = S; patchCanvas.height = S;
  const g = patchCanvas.getContext('2d');
  g.fillStyle = '#7db869'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 170; i++) {
    const x = rand(0, S), y = rand(0, S);
    g.strokeStyle = Math.random() < 0.5 ? '#6daa5b' : '#8cc779';
    g.lineWidth = 1.5; g.beginPath();
    g.moveTo(x, y); g.lineTo(x + rand(-1.5, 1.5), y - rand(3, 7)); g.stroke();
  }
  for (let i = 0; i < 14; i++) {
    g.fillStyle = Math.random() < 0.5 ? '#e8d44d' : '#e8f2f5';
    g.beginPath(); g.arc(rand(0, S), rand(0, S), rand(1, 2.2), 0, TAU); g.fill();
  }
})();

// ★ 阶段2a: 熔岩洞窟地面贴图
const caveFloorCanvas = document.createElement('canvas');
(function makeCaveFloor() {
  const S = 220; caveFloorCanvas.width = S; caveFloorCanvas.height = S;
  const g = caveFloorCanvas.getContext('2d');
  g.fillStyle = '#5d3a3a'; g.fillRect(0, 0, S, S);
  // 裂缝纹理
  for (let i = 0; i < 60; i++) {
    const x = rand(0, S), y = rand(0, S);
    g.strokeStyle = Math.random() < 0.5 ? '#4a2c2c' : '#6b4444';
    g.lineWidth = rand(1, 2.5);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + rand(-12, 12), y + rand(-12, 12));
    g.stroke();
  }
  // 小石子
  for (let i = 0; i < 20; i++) {
    g.fillStyle = rand(0, 1) < 0.5 ? '#3e2525' : '#6b4444';
    g.beginPath(); g.arc(rand(0, S), rand(0, S), rand(1, 3), 0, TAU); g.fill();
  }
})();

// ★ 场景切换状态
let caveSceneActive = false; // 是否在熔岩洞窟
let caveTransition = 0;      // 过渡动画计时（0=无, >0=过渡中）
let caveTransitionPhase = 0; // 0=fadeOut, 1=text, 2=fadeIn

// ★ 熔岩洞窟静态碰撞体
let caveColliders = []; // [{x, y, r, kind: 'lava'|'pillar'}]
let caveDecorations = []; // [{kind: 'stalactite'|'crystal', x, y, ...}]

function initCaveScene() {
  caveColliders.length = 0;
  caveDecorations.length = 0;
  // 岩浆池（4-6 个固定位置，半径 40-80px）
  const lavaCount = 4 + Math.floor(rand(0, 3));
  for (let i = 0; i < lavaCount; i++) {
    const r = rand(40, 80);
    caveColliders.push({
      x: rand(150, WORLD_W - 150),
      y: rand(150, WORLD_H - 150),
      r: r,
      kind: 'lava',
      animOffset: rand(0, TAU),
    });
  }
  // 黑曜石柱（2-3 根，硬遮挡）
  const pillarCount = 2 + Math.floor(rand(0, 2));
  for (let i = 0; i < pillarCount; i++) {
    caveColliders.push({
      x: rand(120, WORLD_W - 120),
      y: rand(120, WORLD_H - 120),
      r: rand(18, 32),
      kind: 'pillar',
      height: rand(60, 120),
    });
  }
  // 钟乳石（顶部垂下，纯视觉）
  for (let i = 0; i < 20; i++) {
    caveDecorations.push({
      kind: 'stalactite',
      x: rand(60, WORLD_W - 60),
      y: rand(40, 400), // 集中在世界顶部
      length: rand(30, 80),
      width: rand(4, 10),
    });
  }
  // 硫磺结晶（纯视觉点缀）
  for (let i = 0; i < 15; i++) {
    caveDecorations.push({
      kind: 'crystal',
      x: rand(80, WORLD_W - 80),
      y: rand(80, WORLD_H - 80),
      size: rand(6, 14),
      color: Math.random() < 0.5 ? '#ffd54f' : '#ff8f00',
      seed: rand(0, 9999),
    });
  }
  // 替换 decos 为洞窟专用装饰
  decos.length = 0;
}

function initWorld() {
  decos.length = 0;
  const r = (a, b) => Math.floor(rand(a, b));
  // 深色草地斑块
  for (let i = 0; i < 9; i++) decos.push({ kind: 'patch', x: rand(150, WORLD_W - 150), y: rand(150, WORLD_H - 150), rx: rand(160, 330), ry: rand(120, 240) });
  // 树
  for (let i = 0; i < 16; i++) decos.push({ kind: 'tree', x: rand(90, WORLD_W - 90), y: rand(90, WORLD_H - 90), s: rand(.85, 1.35), seed: r(0, 9999) });
  // 岩石
  for (let i = 0; i < 12; i++) decos.push({ kind: 'rock', x: rand(100, WORLD_W - 100), y: rand(100, WORLD_H - 100), s: rand(.7, 1.6), seed: r(0, 9999) });
  // 灌木
  for (let i = 0; i < 22; i++) decos.push({ kind: 'bush', x: rand(80, WORLD_W - 80), y: rand(80, WORLD_H - 80), s: rand(.8, 1.3), seed: r(0, 9999) });
  // 花丛
  for (let i = 0; i < 40; i++) decos.push({ kind: 'flower', x: rand(60, WORLD_W - 60), y: rand(60, WORLD_H - 60), c: ['#f0f', '#ff5', '#5ff', '#f55'][r(0, 3)], seed: r(0, 9999) });
  caveSceneActive = false;
}
