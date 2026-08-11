// ---------- 画布 ----------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// === 崩溃诊断：记录最后调用的函数 ===
window.__trace = [];
function TRACE(name) { window.__trace.push(name); if (window.__trace.length > 20) window.__trace.shift(); }
window.addEventListener('error', e => { 
  const log = '💥 ' + e.message + ' (L' + e.lineno + ') | 最近调用: ' + window.__trace.join(' → ');
  document.title = log; // 标题栏显示错误
  console.error(log);
});
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// ---------- 常量 ----------
const TAU = Math.PI * 2;
const WORLD_W = 2600, WORLD_H = 1900;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// ---------- 输入 ----------
const keys = {};
const mouse = { x: W / 2, y: H / 2, down: false };
let debugKeyE = 0; // 调试用：记录 E 键 keydown 到达次数
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  // 过场中：空格跳过（需已解锁跳过），其余任意键推进
  if (cutscene && k === ' ' && cutscene === 'opening' && storySkipAllowed) { cutscene = null; startGameAfterCutscene(); return; }
  if (cutscene && !['shift','control','alt','meta','tab','escape'].includes(k)) { advanceCutscene(); return; }
  if (k === 'e') debugKeyE++;
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  keys[k] = true;
	if (k === 'm') { settings.sfx = !settings.sfx; applyVolume(); saveSettings(); }
	if (k === 'l' && !e.ctrlKey && !e.metaKey) { LANG = LANG === 'zh' ? 'en' : 'zh'; try { localStorage.setItem('miniGenshinLang', LANG); } catch(e) {} pickShopDisplay(); }
  if (k === 'p' && state === 'play') setState('pause');
  else if (k === 'p' && state === 'pause') setState('play');
  if (k === 'f' && state === 'play') interact(); // 交互键：捡卡片 / 开宝箱
  if (k === 'r' && state === 'over') startGame();
  if (k === 'c' && state === 'over') { setState('menu'); champSelect = true; champion = 'ahri'; }
  if (k === 'b' && state === 'over') { setState('menu'); champSelect = false; }
  if (k === 'b' && state === 'pause') { setState('menu'); champSelect = false; }
  if (k === 't' && state === 'play' && waveChests.length > 0 && !portal) { challengeRift(); }
  // 跳过 loading / 剧情
  if (k === ' ' && state === 'play' && loadingTimer > 0 && !skillUpChoice && storySkipAllowed) {
    loadingTimer = 0.01; // 快速结束 loading
  }
  if (k === 'j' && state === 'play') tryAttack();
  if (k === 'e' && state === 'play') { castSkillE(); rangeIndicator = 0.8; player._indicatorType = 'e'; }
  if (k === 'q' && state === 'play') { castSkillQ(); rangeIndicator = 0.8; player._indicatorType = 'q'; }
  if (k === 'r' && state === 'play') { castSkillR(); rangeIndicator = 0.8; player._indicatorType = 'r'; }
  if (state === 'pause' && ['1','2','3','4','5','6'].includes(k)) shopBuy(+k - 1);
  if (state === 'pause' && k === 'r' && gold >= shopRefreshCost) { gold -= shopRefreshCost; shopRefreshCost += 50; refreshShop(); }
  if (state === 'pause' && k === '0' && player._zhgUses > 0) { player._zhgUses--; player._zhgActive = 2; }
  if (state === 'pause' && k === 'tab') { e.preventDefault(); pauseTab = pauseTab === 'shop' ? 'artifacts' : 'shop'; }
  // 技能加点选择
  if (skillUpChoice && ['1','2','3'].includes(k)) {
    const idx = +k - 1;
    const keys2 = ['q','e','r'];
    skillLevels[keys2[idx]]++;
    playerSkillPoints--;
    player.stats.skill *= 1.05;
    if (playerSkillPoints <= 0) { skillUpChoice = false; loadingTimer = 1.0; }
    SFX.pickup();
  }
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
canvas.addEventListener('mousemove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (draggingVol && state === 'menu') setVolumeFromX(e.clientX);
});
canvas.addEventListener('mousedown', e => {
  if (cutscene) { advanceCutscene(); return; } // 过场中点击推进
  mouse.down = true;
  if (state === 'menu') {
    if (champSelect) { champSelectClick(e.clientX, e.clientY); return; }
    if (!menuClick(e.clientX, e.clientY)) startGame();
  }
  else if (state === 'play') tryAttack();
});
window.addEventListener('mouseup', () => { mouse.down = false; draggingVol = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
// 切走页面（隐藏标签页）才暂停；点击工具栏等焦点变化不误暂停
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') setState('pause'); });

// ---------- 设置（音量 / 音效 / 屏幕震动，自动保存） ----------
const DEFAULT_SETTINGS = { volume: 0.8, sfx: true, shake: true };
const settings = Object.assign({}, DEFAULT_SETTINGS);
try { Object.assign(settings, JSON.parse(localStorage.getItem('miniGenshinSettings') || '{}')); } catch (e) { /* 首次运行或存储不可用 */ }
function saveSettings() { try { localStorage.setItem('miniGenshinSettings', JSON.stringify(settings)); } catch (e) { /* 忽略 */ } }

// ---------- 音频（WebAudio 合成） ----------
let AC = null, master = null;
function audio() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.connect(AC.destination);
    applyVolume();
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function applyVolume() { if (master) master.gain.value = 0.4 * settings.volume; }
function tone(f0, f1, dur, type, vol, delay) {
  if (!settings.sfx) return; const ac = audio(); const t = ac.currentTime + (delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, freq, delay) {
  if (!settings.sfx) return; const ac = audio(); const t = ac.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 900;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
const SFX = {
  slash()  { tone(700, 220, .12, 'sawtooth', .12); noise(.05, .08, 3000); },
  hit()    { tone(320, 160, .07, 'square', .12); noise(.05, .1, 2000); },
  react()  { tone(520, 880, .16, 'triangle', .16); tone(780, 1300, .18, 'triangle', .1, .03); noise(.1, .08, 4000, .02); },
  boom()   { noise(.4, .32, 500); tone(160, 40, .4, 'sine', .3); },
  pickup() { tone(880, 880, .07, 'triangle', .15); tone(1318, 1318, .1, 'triangle', .15, .06); },
  heal()   { tone(660, 660, .09, 'sine', .16); tone(990, 990, .12, 'sine', .16, .08); },
  hurt()   { tone(220, 80, .3, 'sawtooth', .22); noise(.15, .12, 700); },
  dash()   { noise(.12, .1, 2200); },
  burst()  { tone(90, 500, .5, 'sine', .3); noise(.5, .22, 800); tone(500, 1200, .3, 'triangle', .12, .05); },
  death()  { tone(420, 60, .8, 'sawtooth', .2); },
  hop()    { noise(.05, .05, 400); },
  wave()   { tone(440, 660, .3, 'triangle', .18); tone(660, 880, .3, 'triangle', .12, .12); },
  over()   { tone(300, 55, 1.1, 'sawtooth', .22); },
  buzz()   { tone(300, 600, .15, 'square', .08); noise(.08, .06, 1500); }, // 自爆蜂鸣
  chest()  { tone(660, 990, .4, 'triangle', .18); tone(990, 1320, .35, 'triangle', .12, .1); noise(.15, .06, 4000, .1); }, // 宝箱出现
  portal() { tone(120, 600, .6, 'sine', .22); noise(.25, .15, 600); tone(400, 100, .5, 'triangle', .14, .08); }, // 传送门
};
