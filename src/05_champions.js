// ====== 技能等级加成 ======
function skillMult(key) { return 1 + skillLevels[key] * 0.15; }
// ★ 技能进化视觉乘数（Lv.3+ 特效升级）
function skillEvoMult(key) { return skillLevels[key] >= 3 ? 1.5 : 1; }
function skillEvoColor(base, key) { return skillLevels[key] >= 3 ? '#ffd54f' : base; }

// ====== 语音辅助 ======
function sayQuote(champ, key) {
  const pool = CHAMP_VOICE[champ] && CHAMP_VOICE[champ][key];
  if (pool) addText(player.x, player.y - 40, pool[Math.floor(Math.random() * pool.length)], CHAMPIONS[champion].color, 15, 1.0);
}
function sayWaveClear() {
  const pool = CHAMP_VOICE[champion] && CHAMP_VOICE[champion].wave;
  if (pool) addText(player.x, player.y - 70, '💬 ' + pool[Math.floor(Math.random() * pool.length)], CHAMPIONS[champion].color, 16, 1.8);
}

// ====== 阿狸技能 (VFX MAX + 射程/碰撞/伤害全面加强) ======
function ahriQ() { sayQuote("ahri","q");
  if (player._qCd > 0) return;
  player._qCd = 2.8 * player.stats.cd; // CD 从 3.0 减到 2.8
  let target = null, bd = 600; // 索敌范围 450→600
  for (const e of slimes) { if (!e.dead) { const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; target = e; } } }
  const a = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.facing;
  const fx = Math.cos(a), fy = Math.sin(a);
  const orb = { x: player.x + fx * 22, y: player.y + fy * 22, vx: fx * 520, vy: fy * 520, t: 0, dmg: 24 * player.stats.skill, hit: new Set(), _returning: false, _ahriOrb: true, elem: 'electro' }; // 速度 420→520, 伤害 18→24
  swordQi.push(orb);
  // ★ VFX MAX: 发射爆发
  burst(player.x + fx * 30, player.y + fy * 30, '#ce93d8', 35, 280);
  burst(player.x + fx * 30, player.y + fy * 30, '#e1bee7', 20, 180);
  const evoN = Math.floor(30 * skillEvoMult('q')); // ★ Lv.3+ 粒子翻倍
  for (let i = 0; i < evoN; i++) particles.push({ x: player.x + fx * 25, y: player.y + fy * 25, vx: fx * rand(50, 200) + rand(-60, 60), vy: fy * rand(50, 200) + rand(-60, 60), life: rand(.3, .6), max: .6, size: rand(3, 8), color: Math.random() < .4 ? skillEvoColor('#ce93d8','q') : '#e1bee7', grav: -20 });
  fxGrounds.push({ x: player.x, y: player.y, maxR: 80, t: 0, dur: .5, color: '#ce93d8' });
  shake = Math.max(shake, 4); SFX.wave();
}
function ahriE() { sayQuote("ahri","e");
  if (player._eCd > 0) return;
  player._eCd = 4.5 * player.stats.cd; // CD 从 5.0 减到 4.5
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  fxRings.push({ x: player.x + fx * 60, y: player.y + fy * 60, r: 10, maxR: 240, t: 0, dur: .5, color: '#f48fb1', hit: new Set(), dmg: 14 * player.stats.skill, elem: null, _charm: true }); // 范围 180→240, 伤害 10→14, 持续 0.4→0.5
  burst(player.x + fx * 40, player.y + fy * 40, '#f48fb1', 30, 220);
  burst(player.x + fx * 40, player.y + fy * 40, '#fff', 15, 140);
  for (let i = 0; i < 25; i++) {
    const ha = player.facing + rand(-1.2, 1.2);
    particles.push({ x: player.x + fx * 40, y: player.y + fy * 40, vx: Math.cos(ha) * rand(80, 250), vy: Math.sin(ha) * rand(80, 250), life: rand(.3, .6), max: .6, size: rand(3, 7), color: Math.random() < .5 ? '#f48fb1' : '#fce4ec', grav: -30 });
  }
  shake = Math.max(shake, 3); hitstop = Math.max(hitstop, 0.04);
  SFX.wave(); addText(player.x, player.y - 30, _('skilltxt_ahri_charm'), '#f48fb1', 18, 0.8);
}
function ahriR() { sayQuote("ahri","r");
  if (player.energy < 100) return;
  player.energy = 0; burstFX = 1.0; shake = Math.max(shake, 25); hitstop = 0.15; SFX.burst();
  player._ahriDashes = 3; player._ahriDashCd = 0; // 冲刺次数
  burst(player.x, player.y, '#ce93d8', 50, 350);
  burst(player.x, player.y, '#e1bee7', 35, 280);
  burst(player.x, player.y, '#fff', 20, 200);
  for (let i = 0; i < 40; i++) particles.push({ x: player.x, y: player.y, vx: rand(-150, 150), vy: rand(-150, 100), life: rand(.5, .9), max: .9, size: rand(4, 10), color: Math.random() < .3 ? '#ce93d8' : Math.random() < .5 ? '#e1bee7' : '#fff', grav: -40 });
  fxRings.push({ x: player.x, y: player.y, r: 10, maxR: 200, t: 0, dur: .4, color: '#ce93d8', hit: new Set(), dmg: 0, elem: null, visual: true });
  fxGrounds.push({ x: player.x, y: player.y, maxR: 180, t: 0, dur: .7, color: '#ce93d8' });
  // ★ NEW: 激活时自动闪避（不耗 CD）+ AOE + 追踪飞弹
  ahriRAutoDash();
  addText(player.x, player.y - 60, _('skilltxt_ahri_q'), '#ce93d8', 30, 2.0);
}
// ★ 阿狸 R 自动闪避（不计入 dash CD）
function ahriRAutoDash() {
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  player.x += fx * 140; player.y += fy * 140;
  player.iframes = Math.max(player.iframes, 0.35);
  for (let i = 0; i < 12; i++) afterimages.push({ x: player.x, y: player.y, alpha: 0.7, life: 0.45, facing: player.facing });
  // AOE 冲击波
  fxRings.push({ x: player.x, y: player.y, r: 10, maxR: 180, t: 0, dur: .3, color: '#ce93d8', hit: new Set(), dmg: 22 * player.stats.skill, elem: 'electro' });
  fxGrounds.push({ x: player.x, y: player.y, maxR: 100, t: 0, dur: .4, color: '#ce93d8' });
  burst(player.x, player.y, '#ce93d8', 30, 260);
  burst(player.x, player.y, '#e1bee7', 18, 180);
  shake = Math.max(shake, 8); hitstop = Math.max(hitstop, 0.05);
  // 8 发追踪飞弹（低伤害）
  for (let j = 0; j < 8; j++) {
    const spreadA = player.facing + rand(-0.8, 0.8);
    swordQi.push({
      x: player.x + Math.cos(spreadA) * 15, y: player.y + Math.sin(spreadA) * 15,
      vx: Math.cos(spreadA) * 350, vy: Math.sin(spreadA) * 350,
      dmg: 5 * player.stats.skill, t: 0, hit: new Set(),
      elem: 'electro', _ahriOrb: true, _ahriMissile: true
    });
  }
  SFX.dash();
}
function ahriRDash() {
  if (!player._ahriDashes || player._ahriDashes <= 0 || player._ahriDashCd > 0) return;
  player._ahriDashes--; player._ahriDashCd = 0.35; // 冲刺间隔 0.4→0.35
  player.x += Math.cos(player.facing) * 160; player.y += Math.sin(player.facing) * 160; // 冲刺距离 130→160
  player.iframes = Math.max(player.iframes, 0.3); // 无敌帧 0.25→0.3
  for (let i = 0; i < 15; i++) afterimages.push({ x: player.x, y: player.y, alpha: 0.8, life: 0.5, facing: player.facing });
  fxRings.push({ x: player.x, y: player.y, r: 10, maxR: 200, t: 0, dur: .3, color: '#ce93d8', hit: new Set(), dmg: 22 * player.stats.skill, elem: 'electro' }); // 范围 160→200, 伤害 28→22
  fxGrounds.push({ x: player.x, y: player.y, maxR: 120, t: 0, dur: .4, color: '#ce93d8' }); // 地面 100→120
  burst(player.x, player.y, '#ce93d8', 35, 300);
  burst(player.x, player.y, '#e1bee7', 20, 200);
  shake = Math.max(shake, 10); hitstop = Math.max(hitstop, 0.06); // shake 8→10
  for (const e of slimes) {
    if (!e.dead && dist(player.x, player.y, e.x, e.y) < 300) { // 索敌 250→300
      damageEnemy(e, 14 * player.stats.skill, 'electro', { knock: 150 }); // 溅射伤害
    }
  }
  addText(player.x, player.y - 35, '🦊', '#ce93d8', 26, 0.8);
  SFX.dash();
}

// ====== 金克斯技能 (VFX MAX) ======
function jinxQ() { sayQuote("jinx","q");
  if (player._qCd > 0) return;
  player._qCd = 7.5 * player.stats.cd;
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  // ★ VFX MAX: 10 发火箭扫射
  for (let j = 0; j < 10; j++) {
    const a = player.facing + rand(-0.6, 0.6);
    arrows.push({ x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, dmg: 10 * player.stats.skill, t: 0, elem: 'pyro', _jinx: true });
  }
  // 枪口火焰 MAX
  const fx2 = Math.cos(player.facing) * 35, fy2 = Math.sin(player.facing) * 35;
  burst(player.x + fx2, player.y + fy2, '#ff5252', 25, 220);
  burst(player.x + fx2, player.y + fy2, '#ff8f00', 18, 160);
  for (let i = 0; i < 20; i++) particles.push({ x: player.x + fx2, y: player.y + fy2, vx: fx * rand(50, 200) + rand(-60, 60), vy: fy * rand(50, 200) + rand(-60, 60), life: rand(.2, .4), max: .4, size: rand(4, 8), color: Math.random() < .5 ? '#ff4081' : '#ff8f00', grav: -10 });
  shake = Math.max(shake, 6); hitstop = Math.max(hitstop, 0.04);
  SFX.burst(); addText(player.x, player.y - 20, _('skilltxt_jinx_strafe'), '#ff4081', 18, 0.8);
}
function jinxE() { sayQuote("jinx","e");
  if (player._eCd > 0) return;
  player._eCd = 8.5 * player.stats.cd;
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  for (let i = -1; i <= 1; i++) {
    const tx = player.x + fx * 60 + fy * i * 40, ty = player.y + fy * 60 - fx * i * 40;
    fxGrounds.push({ x: tx, y: ty, maxR: 30, t: 0, dur: 5, color: '#ff4081', _jinxTrap: true, _armed: 1.2 });
    // ★ VFX MAX: 每个陷阱落地火花
    burst(tx, ty, '#ff5252', 12, 120);
    for (let j = 0; j < 8; j++) particles.push({ x: tx, y: ty, vx: rand(-50, 50), vy: rand(-60, -10), life: rand(.3, .6), max: .6, size: rand(3, 5), color: '#ff5252', grav: 30 });
  }
  // 投掷轨迹
  for (let i = 0; i < 10; i++) particles.push({ x: player.x, y: player.y, vx: fx * rand(100, 200) + rand(-30, 30), vy: fy * rand(100, 200) + rand(-30, 30), life: .3, max: .3, size: 3, color: '#ff8f00', grav: 0 });
  SFX.dash(); addText(player.x, player.y - 20, _('skilltxt_jinx_trap'), '#ff4081', 16, 0.8);
}
function jinxR() { sayQuote("jinx","r");
  if (player.energy < 100) return;
  player.energy = 0; burstFX = 0.7; hitstop = 0.12; SFX.burst();
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  const rocket = { x: player.x + fx * 60, y: player.y + fy * 60 - 10, vx: fx * 750, vy: fy * 750, r: 22, dmg: 70 * player.stats.skill + (1 - player.hp / player.maxHp) * 60, life: 4, elem: 'pyro', _jinxR: true };
  slimeBalls.push(rocket);
  // ★ VFX MAX: 发射巨爆
  burst(player.x + fx * 50, player.y + fy * 50, '#ff5252', 35, 300);
  burst(player.x + fx * 50, player.y + fy * 50, '#ff8f00', 25, 220);
  for (let i = 0; i < 25; i++) particles.push({ x: player.x + fx * 50, y: player.y + fy * 50, vx: rand(-80, 80) + fx * 50, vy: rand(-150, -20), life: rand(.4, .8), max: .8, size: rand(4, 10), color: Math.random() < .4 ? '#ff5252' : '#ff8f00', grav: 30 });
  fxGrounds.push({ x: player.x, y: player.y, maxR: 120, t: 0, dur: .6, color: '#ff5252' });
  addText(player.x, player.y - 55, _('skilltxt_jinx_rocket'), '#ff4081', 28, 2.2);
  shake = Math.max(shake, 16);
}

// ====== 蔚技能 (VFX MAX) ======
function viQ() { sayQuote("vi","q");
  if (player._qCd > 0) return;
  if (!player._viCharging) { player._viCharging = true; player._viChargeTime = 0; addText(player.x, player.y - 30, _('skilltxt_vi_charge'), '#ff7043', 16, 0.5); return; }
  player._qCd = 4.5 * player.stats.cd;
  const charge = Math.min(1, player._viChargeTime / 1.0);
  player._viCharging = false;
  player.dashT = .22 * (1 + charge); player.dashVx = Math.cos(player.facing) * 600 * (1 + charge * 0.5); player.dashVy = Math.sin(player.facing) * 600 * (1 + charge * 0.5);
  player.iframes = Math.max(player.iframes, .25);
  const punchX = player.x + player.dashVx * .22, punchY = player.y + player.dashVy * .22;
  // ★ VFX MAX: 冲拳地面轨迹
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  burst(player.x + fx * 20, player.y + fy * 20, '#ff7043', 20, 220);
  for (let i = 0; i < 12; i++) particles.push({ x: player.x, y: player.y, vx: fx * rand(100, 300) + rand(-40, 40), vy: fy * rand(100, 300) + rand(-40, 40), life: rand(.2, .4), max: .4, size: rand(3, 6), color: '#ffab40', grav: 50 });
  fxGrounds.push({ x: player.x, y: player.y, maxR: 60, t: 0, dur: .4, color: '#ff7043' });
  shake = Math.max(shake, 6); hitstop = Math.max(hitstop, 0.05);
  if (!player._viPunchPending) {
    player._viPunchPending = true;
    setTimeout(() => {
      player._viPunchPending = false;
      try {
        for (const e of slimes) {
          if (!e.dead && dist(punchX, punchY, e.x, e.y) < 80) {
            damageEnemy(e, 20 * player.stats.skill * (1 + charge), null, { knock: 350 });
            // ★ 冲击波
            burst(e.x, e.y, '#ff7043', 30, 350);
            burst(e.x, e.y, '#ffab40', 20, 250);
            fxRings.push({ x: e.x, y: e.y, r: 10, maxR: 100, t: 0, dur: .25, color: '#ff7043', hit: new Set(), dmg: 0, elem: null, visual: true });
            fxGrounds.push({ x: e.x, y: e.y, maxR: 80, t: 0, dur: .5, color: '#ff7043' });
            shake = Math.max(shake, 14);
            addText(e.x, e.y - 20, '👊', '#ff7043', 24, 0.8);
          }
        }
      } catch(ignore) {}
    }, 250);
  }
  SFX.dash(); addText(player.x, player.y - 20, _('skilltxt_vi_punch'), '#ff7043', 20, 0.9);
}
function viE() { sayQuote("vi","e");
  if (player._eCd > 0) return;
  player._eCd = 8.0 * player.stats.cd;
  player._shield = (player._shield || 0) + player.maxHp * 0.25;
  // ★ VFX MAX: 护盾爆发
  fxRings.push({ x: player.x, y: player.y, r: 15, maxR: 100, t: 0, dur: .35, color: '#ffab40', hit: new Set(), dmg: 0, elem: null, visual: true });
  burst(player.x, player.y, '#ffab40', 25, 180);
  burst(player.x, player.y, '#fff', 12, 120);
  for (let i = 0; i < 25; i++) particles.push({ x: player.x, y: player.y, vx: rand(-100, 100), vy: rand(-100, 100), life: rand(.3, .6), max: .6, size: rand(3, 7), color: Math.random() < .5 ? '#ffab40' : '#ffcc80', grav: -20 });
  shake = Math.max(shake, 4);
  SFX.heal(); addText(player.x, player.y - 30, _('skilltxt_vi_shield'), '#ffab40', 20, 1.2);
}
function viR() { sayQuote("vi","r");
  if (player.energy < 100) return;
  player.energy = 0; burstFX = 0.9; shake = Math.max(shake, 28); hitstop = 0.18; SFX.burst();
  let target = null, bd = 600;
  for (const e of slimes) { if (!e.dead) { const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; target = e; } } }
  if (target) {
    // ★ VFX MAX: 锁定冲刺
    burst(player.x, player.y, '#ff7043', 40, 350);
    for (let i = 0; i < 15; i++) afterimages.push({ x: player.x, y: player.y, alpha: 0.9, life: 0.5, facing: player.facing });
    player.x = target.x; player.y = target.y;
    player.iframes = Math.max(player.iframes, 0.5);
    // 落地巨爆
    burst(target.x, target.y, '#ff7043', 60, 500);
    burst(target.x, target.y, '#ffab40', 45, 400);
    burst(target.x, target.y, '#fff', 30, 300);
    fxRings.push({ x: target.x, y: target.y, r: 10, maxR: 250, t: 0, dur: .4, color: '#ff7043', hit: new Set(), dmg: 0, elem: null, visual: true });
    fxGrounds.push({ x: target.x, y: target.y, maxR: 200, t: 0, dur: .8, color: '#ff7043' });
    // 碎石灰尘
    for (let i = 0; i < 40; i++) particles.push({ x: target.x, y: target.y, vx: rand(-200, 200), vy: rand(-200, 100), life: rand(.4, 1.0), max: 1.0, size: rand(3, 10), color: Math.random() < .4 ? '#ff7043' : Math.random() < .6 ? '#ffab40' : '#795548', grav: 60 });
    damageEnemy(target, 60 * player.stats.skill, null, { knock: 400 });
    // 溅射
    for (const s of slimes) { if (s !== target && !s.dead && dist(target.x, target.y, s.x, s.y) < 120) { damageEnemy(s, 25 * player.stats.skill, null, { knock: 200 }); } }
    addText(target.x, target.y - 50, _('skilltxt_vi_ult'), '#ff7043', 30, 2.5);
  } else {
    addText(player.x, player.y - 30, _('skilltxt_vi_notarget'), '#aaa', 14, 1);
  }
}

// ====== 艾克技能 ======
function ekkoQ() { sayQuote("ekko","q");
  if (player._qCd > 0) return;
  player._qCd = 3.0 * player.stats.cd;
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  // Q: 时光卷曲器 — 投掷设备造成伤害，到达最远后返回
  const device = { x: player.x + fx * 22, y: player.y + fy * 22, vx: fx * 480, vy: fy * 480, t: 0, dmg: 20 * player.stats.skill, hit: new Set(), _returning: false, _maxDist: 350, _ekkoQ: true, elem: 'electro' };
  swordQi.push(device);
  burst(player.x + fx * 25, player.y + fy * 25, '#4dd0e1', 25, 220);
  burst(player.x + fx * 25, player.y + fy * 25, '#b2ebf2', 15, 150);
  for (let i = 0; i < 20; i++) {
    particles.push({ x: player.x + fx * 20, y: player.y + fy * 20, vx: fx * rand(30, 160) + rand(-40, 40), vy: fy * rand(30, 160) + rand(-40, 40), life: rand(.3, .5), max: .5, size: rand(2, 5), color: Math.random() < .4 ? '#4dd0e1' : '#b2ebf2', grav: -15 });
  }
  shake = Math.max(shake, 3); SFX.wave();
}
function ekkoE() { sayQuote("ekko","e");
  if (player._eCd > 0) return;
  player._eCd = 4.0 * player.stats.cd;
  // E: 相位俯冲 — 冲刺 + 留下时间残影 + 下次普攻额外伤害
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  player.x += fx * 160; player.y += fy * 160;
  player.iframes = Math.max(player.iframes, 0.2);
  for (let i = 0; i < 10; i++) afterimages.push({ x: player.x, y: player.y, alpha: 0.6, life: 0.4, facing: player.facing });
  // 普攻强化标记
  player._ekkoEmpowered = true;
  player._ekkoEmpowerDmg = 18 * player.stats.skill;
  burst(player.x, player.y, '#4dd0e1', 20, 200);
  burst(player.x, player.y, '#00bcd4', 12, 150);
  fxGrounds.push({ x: player.x, y: player.y, maxR: 60, t: 0, dur: .3, color: '#4dd0e1' });
  shake = Math.max(shake, 4); SFX.dash();
  addText(player.x, player.y - 25, _('skilltxt_ekko_e'), '#4dd0e1', 16, 0.7);
}
function ekkoR() { sayQuote("ekko","r");
  if (player.energy < 100) return;
  player.energy = 0; burstFX = 1.0; shake = Math.max(shake, 22); hitstop = 0.14; SFX.burst();
  // R: 时空断裂 — 回到3秒前位置（模拟），AOE伤害 + 回血
  const oldX = player._ekkoHistoryX || player.x;
  const oldY = player._ekkoHistoryY || player.y;
  const dmgArea = 220;
  // 先造成AOE伤害
  for (const e of slimes) {
    if (!e.dead && dist(oldX, oldY, e.x, e.y) < dmgArea) {
      damageEnemy(e, 55 * player.stats.skill, 'electro', { knock: 280 });
    }
  }
  // 时间回溯特效
  burst(player.x, player.y, '#4dd0e1', 40, 320);
  burst(oldX, oldY, '#00bcd4', 40, 320);
  // 连接线粒子
  for (let i = 0; i < 20; i++) {
    const t = i / 20;
    particles.push({ x: lerp(player.x, oldX, t), y: lerp(player.y, oldY, t), vx: rand(-30, 30), vy: rand(-30, 30), life: rand(.4, .7), max: .7, size: rand(3, 7), color: '#4dd0e1', grav: -20 });
  }
  // 移动到旧位置
  player.x = oldX; player.y = oldY;
  player.hp = Math.min(player.maxHp, player.hp + 40); // 回血
  addText(player.x, player.y - 30, _('fight_heal', {hp: 40}), '#69f0ae', 18, 1.0);
  fxRings.push({ x: player.x, y: player.y, r: 10, maxR: dmgArea, t: 0, dur: .5, color: '#4dd0e1', hit: new Set(), dmg: 0, elem: null, visual: true });
  fxGrounds.push({ x: player.x, y: player.y, maxR: dmgArea, t: 0, dur: .6, color: '#4dd0e1' });
  burst(player.x, player.y, '#fff', 25, 250);
  for (let i = 0; i < 35; i++) {
    particles.push({ x: player.x, y: player.y, vx: rand(-180, 180), vy: rand(-150, 120), life: rand(.5, .9), max: .9, size: rand(4, 10), color: Math.random() < .3 ? '#4dd0e1' : Math.random() < .5 ? '#b2ebf2' : '#fff', grav: -35 });
  }
  addText(player.x, player.y - 60, _('skilltxt_ekko_r'), '#4dd0e1', 30, 2.0);
}

// ====== 技能路由 ======
function castSkillQ() { if (champion === 'ahri') ahriQ(); else if (champion === 'jinx') jinxQ(); else if (champion === 'vi') viQ(); else if (champion === 'yasuo') yasuoQ(); else if (champion === 'lux') luxQ(); else if (champion === 'ekko') ekkoQ(); }
function castSkillE() { if (champion === 'ahri') ahriE(); else if (champion === 'jinx') jinxE(); else if (champion === 'vi') viE(); else if (champion === 'yasuo') yasuoE(); else if (champion === 'lux') luxE(); else if (champion === 'ekko') ekkoE(); }
function castSkillR() { if (champion === 'ahri') ahriR(); else if (champion === 'jinx') jinxR(); else if (champion === 'vi') viR(); else if (champion === 'yasuo') yasuoR(); else if (champion === 'lux') luxR(); else if (champion === 'ekko') ekkoR(); }
function resetPlayer() {
  const savedWeapons = player.weaponLevels;
  Object.assign(player, {
    x: WORLD_W / 2, y: WORLD_H / 2, hp: 100, maxHp: 100, energy: 0,
    vx: 0, vy: 0, facing: -Math.PI / 2, animT: 0,
    swingT: 0, swingCd: 0, dashT: 0, dashCd: 0, iframes: 0,
    zLayer: 0,
    // 重置英雄特有状态
    _qCd: 0, _eCd: 0, _shield: 0,
    _viCharging: false, _viChargeTime: 0, _viPunchPending: false,
    _ahriDashes: 0, _ahriDashCd: 0,
    _ekkoEmpowered: false, _ekkoHistoryX: 0, _ekkoHistoryY: 0, _ekkoHistTimer: 0,
    _swingCdMult: 1, _reactionHistory: [],
    _reactionCombo: 0, _lastReactionTime: 0, _comboGlowT: 0, _comboGlowColor: null,
    barrierCd: 0, _barrierActive: false, lastStandUsed: false,
  });
  player.stats = defaultStats();
  player.weaponLevels = savedWeapons;
  player.enchant = null;
  player._dailyDrain = 0;
  _jinxMode = 0; // 重置金克斯模式
}
function tryAttack() {
  if (player.swingCd > 0) return;
  rangeIndicator = 0.5; player._indicatorType = 'aa'; // 普攻范围指示
  player.facing = Math.atan2(cam.y + mouse.y - player.y, cam.x + mouse.x - player.x);
  // ★ 普攻语音（每2秒最多一次）
  if (!player._lastAaSay || elapsed - player._lastAaSay > 2) {
    player._lastAaSay = elapsed;
    sayQuote(champion, 'aa');
  }
  if (champion === 'ahri') ahriAttack();
  else if (champion === 'jinx') jinxAttack();
  else if (champion === 'vi') viAttack();
  else if (champion === 'yasuo') yasuoAttack();
  else if (champion === 'lux') luxAttack();
  else if (champion === 'ekko') ekkoAttack();
}
function ahriAttack() {
  const swingMult = player._swingCdMult || 1;
  player.swingCd = 0.45 * swingMult; player.swingT = 0.15; // 攻速 0.55→0.45（更快）
  const dmg = 13 * player.stats.atk * (1 + ((player.weaponLevels[weaponType] || 1) - 1) * 0.15);
  let target = null, bd = 420; // 索敌 350→420
  for (const e of slimes) { if (!e.dead) { const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; target = e; } } }
  const a = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.facing;
  const fx = Math.cos(a), fy = Math.sin(a);
  const orb = { x: player.x + fx * 18, y: player.y + fy * 18, vx: fx * 480, vy: fy * 480, dmg, t: 0, hit: new Set(), elem: 'electro', _ahriAA: true }; // 弹速 400→480
  swordQi.push(orb);
  burst(player.x + fx * 15, player.y + fy * 15, '#ce93d8', 10, 120);
  for (let i = 0; i < 10; i++) particles.push({ x: player.x + fx * 15, y: player.y + fy * 15, vx: fx * rand(30, 80) + rand(-20, 20), vy: fy * rand(30, 80) + rand(-20, 20), life: .15, max: .15, size: rand(2, 4), color: '#ce93d8', grav: 0 });
  player.energy = Math.min(100, player.energy + 10 * player.stats.energyGain); // 回能 8→10
  SFX.slash();
}
// 阿狸普攻弹命中
let _jinxMode = 0; // 0=机枪, 1=火箭
function jinxAttack() {
  const swingMult = player._swingCdMult || 1;
  _jinxMode = 1 - _jinxMode;
  if (_jinxMode === 0) {
    player.swingCd = 0.24 * swingMult; player.swingT = 0.08;
    const a = player.facing + rand(-0.15, 0.15);
    const fx = Math.cos(a), fy = Math.sin(a);
	    arrows.push({ x: player.x + fx * 16, y: player.y + fy * 16, vx: fx * 600, vy: fy * 600, dmg: 5 * player.stats.atk * (1 + ((player.weaponLevels[weaponType] || 1) - 1) * 0.15), t: 0, elem: null, _jinxAA: true });
    // ★ VFX MAX: 枪口火花
    for (let i = 0; i < 5; i++) particles.push({ x: player.x + fx * 20, y: player.y + fy * 20, vx: fx * rand(30, 80) + rand(-20, 20), vy: fy * rand(30, 80) + rand(-20, 20), life: .08, max: .08, size: rand(2, 3), color: '#ffcc80', grav: 0 });
  } else {
    player.swingCd = 0.65 * swingMult; player.swingT = 0.2;
    const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
	    arrows.push({ x: player.x + fx * 20, y: player.y + fy * 20, vx: fx * 400, vy: fy * 400, dmg: 14 * player.stats.atk * (1 + ((player.weaponLevels[weaponType] || 1) - 1) * 0.15), t: 0, elem: 'pyro', _jinxRocket: true });
    // ★ VFX MAX: 火箭发射
    burst(player.x + fx * 25, player.y + fy * 25, '#ff5252', 10, 100);
    for (let i = 0; i < 12; i++) particles.push({ x: player.x + fx * 22, y: player.y + fy * 22, vx: rand(-60, 60) + fx * 30, vy: rand(-60, 60) + fy * 30, life: .2, max: .2, size: rand(3, 6), color: '#ff5252', grav: -10 });
    shake = Math.max(shake, 3);
  }
  player.energy = Math.min(100, player.energy + 6 * player.stats.energyGain);
  SFX.dash();
}
function viAttack() {
  const swingMult = player._swingCdMult || 1;
  player.swingCd = 0.4 * swingMult; player.swingT = 0.22;
  player._viCombo = ((player._viCombo || 0) % 3) + 1;
  const comboMult = player._viCombo === 2 ? 1.25 : player._viCombo === 3 ? 1.75 : 1;
  const dmg = 8 * player.stats.atk * comboMult * (1 + ((player.weaponLevels[weaponType] || 1) - 1) * 0.15);
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  // ★ VFX MAX: 拳击冲击
  burst(player.x + fx * 30, player.y + fy * 30, '#ffab40', player._viCombo === 3 ? 15 : 6, player._viCombo === 3 ? 150 : 80);
  for (const e of slimes) {
    if (e.dead) continue;
    const d = dist(player.x, player.y, e.x, e.y);
    if (d < 120 + e.r && Math.abs(angDiff(player.facing, Math.atan2(e.y - player.y, e.x - player.x))) < 1.5) {
      const knockPow = player._viCombo === 3 ? 300 : 100;
      damageEnemy(e, dmg, null, { knock: knockPow });
      if (player._viCombo === 3) {
        shake = Math.max(shake, 8); hitstop = Math.max(hitstop, 0.06);
        burst(e.x, e.y, '#ff7043', 15, 200);
        fxRings.push({ x: e.x, y: e.y, r: 5, maxR: 60, t: 0, dur: .2, color: '#ff7043', hit: new Set(), dmg: 0, elem: null, visual: true });
      }
      player.energy = Math.min(100, player.energy + 8 * player.stats.energyGain);
    }
  }
  for (let i = 0; i < 8; i++) {
    const a2 = player.facing + rand(-0.8, 0.8);
    particles.push({ x: player.x + fx * 30, y: player.y + fy * 30, vx: Math.cos(a2) * rand(50, 150), vy: Math.sin(a2) * rand(50, 150), life: rand(.15, .3), max: .3, size: rand(2, 5), color: '#ffab40', grav: 40 });
  }
  SFX.slash();
}
let debugSkill = 0; // 调试用：记录 trySkill 被调用次数
function trySkill() {
  debugSkill++;
  if (player.eCd > 0) return;
  player.eCd = 2.4 * player.stats.cd;
  fxRings.push({ x: player.x, y: player.y, r: 20, maxR: 215, t: 0, dur: .3, color: ELEMS.anemo.color, hit: new Set(), dmg: 20 * player.stats.skill, elem: 'anemo' });
  fxGrounds.push({ x: player.x, y: player.y, maxR: 230, t: 0, dur: .5, color: '#8bc34a' }); // 地面风之阵
  SFX.dash();
  burst(player.x, player.y, ELEMS.anemo.color, 12, 180);
}
function tryBurst() {
  if (player.energy < 100) return;
  player.energy = 0; burstFX = 0.7; shake = Math.max(shake, 22); hurtFlash = Math.max(hurtFlash, .18);
  hitstop = 0.12; // 命中瞬间慢动作
  SFX.burst();
  fxGrounds.push({ x: player.x, y: player.y, maxR: 600, t: 0, dur: .9, color: '#ff8f00' }); // 地面火之法阵
  fxRings.push({ x: player.x, y: player.y, r: 20, maxR: 640, t: 0, dur: .55, color: '#ff8f00', hit: new Set(), dmg: 0, elem: null, visual: true }); // 冲击波
  for (const e of slimes) {
    if (e.dead) continue;
    const d = dist(player.x, player.y, e.x, e.y);
    if (d < 540) {
      fxPillars.push({ x: e.x, y: e.y, t: 0, dur: .6, seed: rand(0, 9999) }); // 火焰柱
      damageEnemy(e, 55 * player.stats.skill, 'pyro', { knock: 320 });
      for (let i = 0; i < 14; i++) {
        const a = rand(0, TAU);
        particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * rand(60, 280), vy: Math.sin(a) * rand(60, 280) - 70, life: rand(.4, .9), max: .9, size: rand(2, 5), color: Math.random() < .5 ? '#ff7043' : '#ffd54f', grav: 40 });
      }
    }
  }
}

// ====== 亚索 ======
function yasuoAttack() {
  const swingMult = player._swingCdMult || 1;
  player.swingCd = 0.35 * swingMult; player.swingT = 0.18;
  const dmg = 15 * player.stats.atk * (1 + ((player.weaponLevels[weaponType] || 1) - 1) * 0.15);
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  const rng = 110;
  for (const e of slimes) {
    if (e.dead) continue;
    const d = dist(player.x, player.y, e.x, e.y);
    if (d < rng + e.r && Math.abs(angDiff(player.facing, Math.atan2(e.y - player.y, e.x - player.x))) < 1.3) {
      damageEnemy(e, dmg, 'anemo', { knock: 120 });
      player.energy = Math.min(100, player.energy + 10 * player.stats.energyGain);
    }
  }
  // 剑风轨迹
  burst(player.x + fx * 30, player.y + fy * 30, '#81d4fa', 8, 100);
  for (let i = 0; i < 6; i++) {
    const a2 = player.facing + rand(-0.6, 0.6);
    particles.push({ x: player.x + fx * 25, y: player.y + fy * 25, vx: Math.cos(a2) * rand(60, 180), vy: Math.sin(a2) * rand(60, 180), life: .2, max: .2, size: rand(2, 5), color: '#81d4fa', grav: 0 });
  }
  SFX.slash();
}
function yasuoQ() { sayQuote("yasuo","q");
  if (player._qCd > 0) return;
  player._qCd = 2.2 * player.stats.cd;
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  swordQi.push({ x: player.x + fx * 22, y: player.y + fy * 22, vx: fx * 500, vy: fy * 500, t: 0, dmg: 20 * player.stats.skill, hit: new Set(), elem: 'anemo', _yasuoQ: true });
  burst(player.x + fx * 30, player.y + fy * 30, '#81d4fa', 15, 180);
  for (let i = 0; i < 15; i++) particles.push({ x: player.x + fx * 25, y: player.y + fy * 25, vx: fx * rand(40, 150) + rand(-50, 50), vy: fy * rand(40, 150) + rand(-50, 50), life: rand(.2, .5), max: .5, size: rand(2, 6), color: '#81d4fa', grav: -15 });
  shake = Math.max(shake, 3); SFX.wave();
  addText(player.x, player.y - 30, _('skilltxt_yasuo_q'), '#81d4fa', 16, 0.7);
}
function yasuoE() { sayQuote("yasuo","e");
  if (player._eCd > 0) return;
  let target = null, bd = 250;
  for (const e of slimes) { if (!e.dead) { const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; target = e; } } }
  if (!target) return;
  player._eCd = 1.6 * player.stats.cd;
  target._yasuoMarked = true;
  // 闪现到敌人背后
  const a = Math.atan2(target.y - player.y, target.x - player.x);
  player.x = target.x - Math.cos(a) * (target.r + 30);
  player.y = target.y - Math.sin(a) * (target.r + 30);
  player.iframes = 0.15;
  damageEnemy(target, 12 * player.stats.skill, 'anemo', { knock: 80 });
  burst(player.x, player.y, '#81d4fa', 12, 150);
  for (let i = 0; i < 10; i++) particles.push({ x: player.x, y: player.y, vx: rand(-80, 80), vy: rand(-80, 40), life: .25, max: .25, size: rand(2, 5), color: '#b3e5fc', grav: 10 });
  afterimages.push({ x: player.x, y: player.y, facing: player.facing, alpha: 0.7 });
  SFX.dash(); addText(player.x, player.y - 30, _('skilltxt_yasuo_e'), '#81d4fa', 16, 0.7);
}
function yasuoR() { sayQuote("yasuo","r");
  if (player.energy < 100) return;
  // 找被标记的敌人
  let marked = null;
  for (const e of slimes) { if (!e.dead && e._yasuoMarked) { marked = e; break; } }
  if (!marked) {
    // 没标记就找最近的
    let bd = 9999;
    for (const e of slimes) { if (!e.dead) { const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; marked = e; } } }
  }
  if (!marked) return;
  player.energy = 0; burstFX = 0.8; shake = 20; hitstop = 0.14; SFX.burst();
  // 闪现到敌人位置
  player.x = marked.x; player.y = marked.y; player.iframes = 0.3;
  burst(player.x, player.y, '#81d4fa', 35, 300);
  burst(player.x, player.y, '#fff', 20, 200);
  fxRings.push({ x: player.x, y: player.y, r: 10, maxR: 200, t: 0, dur: .4, color: '#81d4fa', hit: new Set(), dmg: 0, elem: null, visual: true });
  fxGrounds.push({ x: player.x, y: player.y, maxR: 180, t: 0, dur: .6, color: '#81d4fa' });
  for (const e of slimes) {
    if (e.dead || e === marked) continue;
    if (dist(player.x, player.y, e.x, e.y) < 220) {
      damageEnemy(e, 35 * player.stats.skill, 'anemo', { knock: 250 });
      e._yasuoMarked = true;
    }
  }
  damageEnemy(marked, 50 * player.stats.skill, 'anemo', { knock: 300 });
  for (let i = 0; i < 30; i++) {
    const a2 = rand(0, TAU);
    particles.push({ x: player.x, y: player.y, vx: Math.cos(a2) * rand(60, 250), vy: Math.sin(a2) * rand(60, 250) - 50, life: rand(.4, .8), max: .8, size: rand(3, 8), color: Math.random() < .4 ? '#81d4fa' : '#e1f5fe', grav: -30 });
  }
  addText(player.x, player.y - 60, _('skilltxt_yasuo_r'), '#81d4fa', 28, 2.0);
}

// ====== 拉克丝 ======
function luxAttack() {
  const swingMult = player._swingCdMult || 1;
  player.swingCd = 0.65 * swingMult; player.swingT = 0.15;
  const dmg = 11 * player.stats.atk * (1 + ((player.weaponLevels[weaponType] || 1) - 1) * 0.15);
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  arrows.push({ x: player.x + fx * 18, y: player.y + fy * 18, vx: fx * 550, vy: fy * 550, dmg, t: 0, elem: null, _luxAA: true });
  // 光弹拖尾
  for (let i = 0; i < 6; i++) particles.push({ x: player.x + fx * 18, y: player.y + fy * 18, vx: fx * rand(20, 60) + rand(-15, 15), vy: fy * rand(20, 60) + rand(-15, 15), life: .15, max: .15, size: rand(2, 4), color: '#fff9c4', grav: 0 });
  player.energy = Math.min(100, player.energy + 8 * player.stats.energyGain);
  SFX.slash();
}
// ====== 艾克 ======
function ekkoAttack() {
  const swingMult = player._swingCdMult || 1;
  player.swingCd = 0.5 * swingMult; player.swingT = 0.16;
  let dmg = 12 * player.stats.atk * (1 + ((player.weaponLevels[weaponType] || 1) - 1) * 0.15);
  // E 强化普攻
  if (player._ekkoEmpowered) {
    dmg += player._ekkoEmpowerDmg;
    player._ekkoEmpowered = false;
    burst(player.x, player.y, '#4dd0e1', 15, 160);
    addText(player.x, player.y - 20, _('skilltxt_lux_phase'), '#4dd0e1', 16, 0.8);
  }
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  // 近战扇形攻击（和蔚、亚索一样用 swordQi 近战判定）
  // 用 fxRings 做近战判定
  fxRings.push({ x: player.x + fx * 50, y: player.y + fy * 50, r: 10, maxR: 110, t: 0, dur: .22, color: '#4dd0e1', hit: new Set(), dmg: dmg, elem: 'electro', _ekkoAA: true });
  burst(player.x + fx * 30, player.y + fy * 30, '#4dd0e1', 8, 100);
  for (let i = 0; i < 8; i++) particles.push({ x: player.x + fx * 25, y: player.y + fy * 25, vx: fx * rand(20, 60) + rand(-15, 15), vy: fy * rand(20, 60) + rand(-15, 15), life: .15, max: .15, size: rand(2, 4), color: '#4dd0e1', grav: 0 });
  player.energy = Math.min(100, player.energy + 10 * player.stats.energyGain);
  SFX.slash();
}
function luxQ() { sayQuote("lux","q");
  if (player._qCd > 0) return;
  player._qCd = 6.5 * player.stats.cd;
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  // 双光球
  for (let s = -1; s <= 1; s += 2) {
    const sx = player.x + fx * 20 - fy * s * 15;
    const sy = player.y + fy * 20 + fx * s * 15;
    swordQi.push({ x: sx, y: sy, vx: fx * 350, vy: fy * 350, t: 0, dmg: 8 * player.stats.skill, hit: new Set(), elem: null, _luxQ: true, _root: true });
  }
  burst(player.x + fx * 25, player.y + fy * 25, '#fff176', 12, 140);
  for (let i = 0; i < 12; i++) particles.push({ x: player.x + fx * 20, y: player.y + fy * 20, vx: fx * rand(30, 100) + rand(-30, 30), vy: fy * rand(30, 100) + rand(-30, 30), life: .3, max: .3, size: rand(3, 6), color: '#fff9c4', grav: -10 });
  SFX.wave(); addText(player.x, player.y - 30, _('skilltxt_lux_q'), '#fff176', 16, 0.7);
}
function luxE() { sayQuote("lux","e");
  if (player._eCd > 0) return;
  player._eCd = 5.5 * player.stats.cd;
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  const lx = player.x + fx * 200, ly = player.y + fy * 200;
  // 光圈
  fxGrounds.push({ x: lx, y: ly, maxR: 100, t: 0, dur: 3, color: '#fff176', _luxE: true });
  fxRings.push({ x: lx, y: ly, r: 20, maxR: 100, t: 0, dur: .4, color: '#fff176', hit: new Set(), dmg: 15 * player.stats.skill, elem: null, _luxSlow: true });
  burst(lx, ly, '#fff176', 15, 160);
  for (let i = 0; i < 15; i++) {
    const a2 = rand(0, TAU);
    particles.push({ x: lx, y: ly, vx: Math.cos(a2) * rand(30, 100), vy: Math.sin(a2) * rand(30, 100), life: .4, max: .4, size: rand(2, 5), color: '#fff9c4', grav: -20 });
  }
  SFX.wave(); addText(lx, ly - 20, _('skilltxt_lux_e'), '#fff176', 14, 0.8);
}
function luxR() { sayQuote("lux","r");
  if (player.energy < 100) return;
  player.energy = 0; burstFX = 0.6; shake = 16; hitstop = 0.1; SFX.burst();
  const fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  // 全屏激光
  const beamLen = 800;
  const bx = player.x + fx * beamLen / 2, by = player.y + fy * beamLen / 2;
  burst(bx, by, '#fff176', 30, 300);
  burst(bx, by, '#fff', 20, 200);
  fxGrounds.push({ x: player.x, y: player.y, maxR: beamLen, t: 0, dur: .5, color: '#fff176', _luxBeam: true, _beamAngle: player.facing });
  for (const e of slimes) {
    if (e.dead) continue;
    // 检查是否在激光线上
    const toX = e.x - player.x, toY = e.y - player.y;
    const proj = toX * fx + toY * fy;
    if (proj > 0 && proj < beamLen && Math.abs(toX * fy - toY * fx) < 80 + e.r) {
      damageEnemy(e, 45 * player.stats.skill, null, { knock: 200 });
      burst(e.x, e.y, '#fff176', 8, 80);
    }
  }
  for (let i = 0; i < 25; i++) {
    const t2 = rand(0, 1); const px2 = player.x + fx * t2 * beamLen + rand(-30, 30), py2 = player.y + fy * t2 * beamLen + rand(-30, 30);
    particles.push({ x: px2, y: py2, vx: rand(-40, 40), vy: rand(-40, 20), life: .35, max: .35, size: rand(3, 7), color: Math.random() < .5 ? '#fff176' : '#fff', grav: -15 });
  }
  addText(player.x, player.y - 60, _('skilltxt_lux_r'), '#fff176', 28, 2.0);
}
