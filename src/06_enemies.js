// ---------- 史莱姆 ----------
const SLIME_TYPES = {
  pyro:    { hp: 34, dmg: 9,  speed: 215, r: 27, score: 100 },
  hydro:   { hp: 40, dmg: 9,  speed: 195, r: 29, score: 110 },
  anemo:   { hp: 24, dmg: 8,  speed: 300, r: 23, score: 90 },
  electro: { hp: 30, dmg: 10, speed: 250, r: 26, score: 120 },
  big:     { hp: 75, dmg: 16, speed: 140, r: 42, score: 250 },
  // ★ 新敌人
  bomb:          { hp: 20, dmg: 30, speed: 280, r: 18, score: 130 },
  shield_hilichurl: { hp: 55, dmg: 12, speed: 170, r: 22, score: 150 },
  archer_hilichurl: { hp: 35, dmg: 9,  speed: 140, r: 20, score: 140 },
  lava:          { hp: 45, dmg: 13, speed: 200, r: 25, score: 160 },
  frost_shaman:  { hp: 50, dmg: 10, speed: 130, r: 24, score: 180 },
  bat:           { hp: 22, dmg: 8,  speed: 250, r: 16, score: 120 }, // ★ 飞行蝙蝠
  rock_helm_king:{ hp: 150,dmg: 25, speed: 110, r: 35, score: 500 }, // ★ 岩盔丘丘王
  pyro_mage:     { hp: 42, dmg: 11, speed: 150, r: 22, score: 170 }, // ★ 火焰法师（远程）
};
const SLIME_POOL = ['pyro', 'hydro', 'anemo', 'electro'];
const NEW_POOL_W4 = ['bomb', 'shield_hilichurl', 'lava', 'pyro_mage']; // 2波起
const NEW_POOL_W7 = ['archer_hilichurl', 'archer_hilichurl', 'frost_shaman', 'pyro_mage']; // 5波起（远程权重翻倍）
// ★ 洞窟专属 spawn 池（第6波起）
const CAVE_POOL = ['lava', 'lava', 'lava', 'archer_hilichurl', 'archer_hilichurl', 'shield_hilichurl', 'frost_shaman', 'frost_shaman', 'pyro_mage', 'pyro_mage', 'bomb', 'bat'];
// 精英词缀
const AFFIXES = [
  { id: 'burn',   name: _('affix_burn_name'), color: '#ff7043', desc: _('affix_burn_desc') },
  { id: 'death',  name: _('affix_death_name'), color: '#616161', desc: _('affix_death_desc') },
  { id: 'iron',   name: _('affix_iron_name'), color: '#90a4ae', desc: _('affix_iron_desc') },
  { id: 'charge', name: _('affix_charge_name'), color: '#ffd54f', desc: _('affix_charge_desc') },
  { id: 'vamp',   name: _('affix_vamp_name'), color: '#ef5350', desc: _('affix_vamp_desc') },
  { id: 'swift',  name: _('affix_swift_name'), color: '#4fc3f7', desc: _('affix_swift_desc') },
  { id: 'link',   name: _('affix_link_name'), color: '#ce93d8', desc: _('affix_link_desc') },
  { id: 'frenzy', name: _('affix_frenzy_name'), color: '#ff8f00', desc: _('affix_frenzy_desc') },
];
function spawnSlime(type, x, y) {
  const t = SLIME_TYPES[type];
  const mult = 1 + (wave - 1) * 0.4; // 线性缩放
  if (x == null) { // 出生点远离玩家（避免贴脸刷怪）
    for (let i = 0; i < 10; i++) {
      x = rand(100, WORLD_W - 100); y = rand(100, WORLD_H - 100);
      if (dist(x, y, player.x, player.y) > 420) break;
    }
  }
  const e = {
    type, x, y,
    hp: t.hp * mult * STAGES[stage].hpMult,
    maxHp: t.hp * mult * STAGES[stage].hpMult,
    dmg: Math.min(50, (t.dmg + wave * 1.2) * 1.15) * STAGES[stage].dmgMult,
    speed: t.speed * 1.35, r: t.r, score: t.score, // 敌人移速平衡
    hopT: rand(.2, 1.2), hopDur: 0, mvx: 0, mvy: 0, // 攻击间隔缩短
    aura: null, hurtT: 0, dead: false, hitCd: 0, seed: Math.floor(rand(0, 9999)),
    zLayer: 0, // ★ 渲染层级（阶段2a）
    // 新敌人特有字段
    facing: rand(0, TAU), // 持盾/岩盔丘丘人朝向
    bombTimer: 0,         // 自爆倒计时
    shootCd: rand(2, 4),  // 弓箭/萨满射击冷却
    healCd: rand(1, 3),   // 萨满治疗冷却
    // ★ 飞行蝙蝠
    _batDiveCd: rand(1, 3),
    _batDiving: false,
    _batDiveT: 0,
    // ★ 岩盔丘丘王
    _shieldHP: 0,
    _shieldMaxHP: 0,
    _shieldRegenCd: 0,
    _staggered: false,
    _staggerT: 0,
    _shieldBroken: false,
    _shieldBreakT: 0,
    // ★ 冰箭减速
    _slowT: 0,
  };
  // ★ 预计算小地图颜色
  e._minimapColor = type === 'bomb' ? '#ff5252' : type === 'lava' ? '#ff6d00' : type === 'frost_shaman' ? '#81d4fa' : type === 'shield_hilichurl' ? '#8d6e63' : type === 'archer_hilichurl' ? '#a5d6a7' : type === 'bat' ? '#546e7a' : type === 'rock_helm_king' ? '#ff8f00' : type === 'pyro_mage' ? '#ff7043' : (ELEMS[type] || {color:'#f00'}).color;
  // 飞行蝙蝠初始 zLayer=1（顶层）
  if (type === 'bat') e.zLayer = 1;
  // 岩盔丘丘王初始盾
  if (type === 'rock_helm_king') {
    e._shieldHP = 80 * mult;
    e._shieldMaxHP = e._shieldHP;
  }
  // 熔岩史莱姆永久火附着
  if (type === 'lava') e.aura = { elem: 'pyro', t: 999 };
  // 精英词缀（3波起）
  if (wave >= 3 && Math.random() < 0.3) {
    const nAffix = 1 + Math.floor(Math.random() * Math.min(3, 1 + Math.floor((wave - 1) / 2)));
    e._affixes = [];
    const pool = AFFIXES.slice();
    for (let i = 0; i < nAffix && pool.length; i++) {
      e._affixes.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      if (e._affixes[e._affixes.length-1].id === 'swift') e.speed *= 1.4;
    }
    e.r = Math.floor(e.r * 1.2); e.score = Math.floor(e.score * 2);
  }
  slimes.push(e);
  return e;
}
function killSlime(e) {
  e.dead = true;
  // ★ 清除链接
  if (e._linked && !e._linked.dead) { e._linked._linked = null; e._linked = null; }
  // ★ 挑战精英击杀 → 触发奖励
  if (e._challengeMark && challengeActive) { resolveChallenge(); }
  // ★ 敌人遗言
  if (Math.random() < 0.25) {
    const line = ENEMY_DEATH_LINES[Math.floor(Math.random() * ENEMY_DEATH_LINES.length)];
    addText(e.x, e.y - e.r - 16, line, '#888', 11, 0.8);
  }
  // ★ 熔岩史莱姆死亡留火池（直径 50px，持续 3s，伤害 5/s，不叠加）
  if (e.type === 'lava') {
    // 检查是否与现有火池重叠（半径 25px ≈ 直径50px）
    let tooClose = false;
    for (const g of fxGrounds) {
      if (g._lavaPool && dist(e.x, e.y, g.x, g.y) < 50) { tooClose = true; break; }
    }
    if (!tooClose) {
      fxGrounds.push({ x: e.x, y: e.y, maxR: 25, t: 0, dur: 3, color: '#ff7043', _lavaPool: true });
    }
  }
  // 亡语爆炸
  if (e._affixes && e._affixes.some(a => a.id === 'death')) {
    burst(e.x, e.y, '#616161', 15, 250);
    for (const s of slimes) { if (!s.dead && s !== e && dist(e.x, e.y, s.x, s.y) < 80) { s.hp -= 20; s.hurtT = 0.12; } }
    if (dist(e.x, e.y, player.x, player.y) < 80 && player.iframes <= 0) { player.hp -= 15; hurtFlash = .3; }
  }
  kills++; combo++; comboT = 3;
  score += e.score + combo * 10;
  player.energy = Math.min(100, player.energy + 12 * player.stats.energyGain);
  // 经验值
  playerExp += 10 + e.score / 20;
  if (player.stats.lifesteal) {
    player.hp = Math.min(player.maxHp, player.hp + player.stats.lifesteal);
    addText(player.x, player.y - 40, '+' + player.stats.lifesteal, '#69f0ae', 14);
  }
  const c = e.type === 'big' ? '#a1887f' : e.type === 'rock_helm_king' ? '#ff8f00' : (ELEMS[e.type] || { color: '#ff5252', dark: '#d32f2f' }).color;
  // 死亡爆炸强化 — 粒子翻倍更爽
  const burstN = e.type === 'big' ? 45 : e.type === 'rock_helm_king' ? 60 : e.type === 'boss' ? 60 : 28;
  const burstSp = e.type === 'big' ? 380 : e.type === 'rock_helm_king' ? 450 : e.type === 'boss' ? 500 : 300;
  burst(e.x, e.y, c, burstN, burstSp);
  fxRings.push({ x: e.x, y: e.y, r: 10, maxR: e.r * 3.5, t: 0, dur: .4, color: c, hit: new Set(), dmg: 0, elem: null, visual: true });
  SFX.hit();
  // 连杀震动升级
  if (combo >= 3) shake = Math.max(shake, combo * 1.5);
  if (combo >= 5) { hitstop = Math.max(hitstop, 0.03); addText(player.x, player.y - 30, _('fight_combo_n', {combo: combo}), '#ff8f00', 18, 0.6); }
  // ★ Juice: 10+ 连杀 → 金色大字 + 屏幕红闪
  if (combo >= 10) {
    hitstop = Math.max(hitstop, 0.06);
    addText(player.x, player.y - 48, _('fight_combo_10', {combo: combo}), '#ffd54f', 28, 1.2);
    hurtFlash = Math.max(hurtFlash, 0.2);
    burst(player.x, player.y, '#ff5252', 8, 150);
    SFX.burst();
  }
  // ★ Juice: Boss/岩盔丘丘王击杀 → 慢镜头 + 必掉圣遗物
  if (e.boss || e.type === 'rock_helm_king') {
    hitstop = Math.max(hitstop, 0.15);
    addText(e.x, e.y - 50, _('fight_boss_kill'), '#ffd54f', 32, 2.0);
    burstFX = Math.max(burstFX, 0.4);
    // Boss 必掉紫色圣遗物
    dropArtifact(e.x, e.y, 'purple');
    gold += Math.floor(rand(80, 150));
  }
  // ★ 精英击杀奖励：必掉圣遗物 + 额外金币 + 击破大字
  if (e.elite && !e.boss && e.type !== 'rock_helm_king') {
    const artQual = Math.random() < 0.15 ? 'purple' : Math.random() < 0.5 ? 'blue' : 'green';
    dropArtifact(e.x, e.y, artQual);
    gold += Math.floor(rand(30, 60));
    addText(e.x, e.y - 40, _('fight_elite_broken'), '#ce93d8', 20, 1.5);
  }
  // 金币掉落特效
  const coinBurst = 3 + Math.floor(rand(0, 3));
  for (let i = 0; i < coinBurst; i++) {
    particles.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), vx: rand(-40, 40), vy: rand(-80, -30), life: .5, max: .5, size: 3, color: '#ffd54f', grav: 60, _coin: true });
  }
  if (e.type === 'big') {
    for (let i = 0; i < 2; i++) {
      const s = spawnSlime(['pyro', 'hydro', 'anemo', 'electro'][Math.floor(rand(0, 4))], e.x + rand(-24, 24), e.y + rand(-24, 24));
      s.hp = 18 * (1 + (wave - 1) * 0.4); s.maxHp = s.hp; s.r = 18;
    }
  }
  const gemN = 2 + Math.floor(rand(0, 3));
  for (let i = 0; i < gemN; i++) {
    pickups.push({ x: e.x + rand(-14, 14), y: e.y + rand(-14, 14), vx: rand(-60, 60), vy: rand(-120, -60), kind: 'gem', t: rand(0, TAU) });
  }
  if (Math.random() < 0.18) pickups.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), vx: rand(-40, 40), vy: rand(-100, -50), kind: 'apple', t: 0 });
  // 金币掉落 — 全面翻倍
  let droppedGold;
  if (e.elite) droppedGold = Math.floor(rand(60, 120));
  else if (e.boss) droppedGold = Math.floor(rand(200, 400));
  else if (e.type === 'rock_helm_king') droppedGold = Math.floor(rand(120, 250));
  else droppedGold = Math.floor(rand(2, 14));
  droppedGold = Math.floor(droppedGold * (player.stats.goldMult || 1) * STAGES[stage].goldMult);
  gold += droppedGold;
  if (droppedGold > 0) addText(e.x + rand(-6, 6), e.y - e.r - 8, '+' + droppedGold + '💰', '#ffd54f', 12, 0.8);
  if (e.elite || e.boss) addText(e.x, e.y, '+' + droppedGold + ' 💰', '#ffd54f', 16, 1);
  // 圣遗物掉落
  let artQuality = null;
  const afMult = 1 + (player.stats.artifactFind || 0);
  if (!e.elite && !e.boss && e.type !== 'rock_helm_king' && Math.random() < 0.35 * afMult) artQuality = Math.random() < 0.75 ? 'green' : 'blue';
  else if (e.elite && Math.random() < 0.60 * afMult) artQuality = Math.random() < 0.4 ? 'green' : Math.random() < 0.8 ? 'blue' : 'purple';
  else if ((e.boss || e.type === 'rock_helm_king') && Math.random() < Math.min(1, 1.0 * afMult)) artQuality = Math.random() < 0.35 ? 'blue' : 'purple';
  if (artQuality) {
    const art = dropArtifact(e.x + rand(-15, 15), e.y + rand(-15, 15), artQuality);
    const qInfo = ARTIFACT_QUALITY_INFO[artQuality];
    addText(e.x, e.y - e.r - 20, _('chest_artifact_drop', {icon: ARTIFACT_SLOT_ICONS[art.slot], qual: qInfo.name}), qInfo.color, 13, 1.0);
  }
  // 精英掉宝箱
  if (e.elite && Math.random() < 0.5) chests.push({ x: e.x + rand(-30, 30), y: e.y + rand(-30, 30), opened: false, seed: rand(0, 9999) });
  // ★ 奇遇宝箱：3% 概率掉落金色宝箱（双倍奖励）
  if (Math.random() < 0.03) {
    chests.push({ x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), opened: false, seed: rand(0, 9999), _golden: true });
    addText(e.x, e.y - e.r - 10, _('chest_golden_drop'), '#ffd54f', 16, 1.2);
  }
  // Boss / 岩盔丘丘王必掉 2 宝箱 + 大爆炸
  if (e.boss || e.type === 'rock_helm_king') {
    for (let i = 0; i < 2; i++) chests.push({ x: e.x + rand(-40, 40), y: e.y + rand(-40, 40), opened: false, seed: rand(0, 9999) });
    burst(e.x, e.y, '#ffd54f', 40, 400); burst(e.x, e.y, '#ff5252', 30, 320); shake = Math.max(shake, 18); SFX.boom();
  }
}
function knock(e, fx, fy, power) {
  const a = Math.atan2(e.y - fy, e.x - fx);
  e.kx = Math.cos(a) * power; e.ky = Math.sin(a) * power;
}
