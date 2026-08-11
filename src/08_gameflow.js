// ---------- 交互系统 ----------
function openChest(ch) {
  ch.opened = true;
  const r = Math.random();
  // ★ 奇遇宝箱：双倍奖励
  const isGolden = ch._golden;
  if (isGolden) {
    burst(ch.x, ch.y, '#ffd54f', 30, 260);
    addText(ch.x, ch.y - 20, _('chest_golden'), '#ffd54f', 24, 2.0);
  }
  if (r < 0.18) {
    // 武器获取/进化
    const currentLv = player.weaponLevels[weaponType] || 1;
    if (currentLv < 3) {
      player.weaponLevels[weaponType] = currentLv + 1;
	      const wpName = champion === 'ahri' ? _('hud_weapon_orb') : champion === 'jinx' ? _('hud_weapon_fishbones') : _('hud_weapon_gauntlet');
      addText(ch.x, ch.y, _('chest_weapon_lv', {wp: wpName, lv: currentLv + 1}), '#fff597', 22, 1.8);
      saveWeapons();
    } else {
      const compGold = Math.floor(rand(200, 400));
      gold += compGold;
      addText(ch.x, ch.y, _('chest_weapon_max', {gold: compGold}), '#ffd54f', 20, 1.4);
    }
  } else if (r < 0.40) {
    // 切换武器类型
    const newType = weaponType === 'sword' ? 'bow' : 'sword';
    weaponType = newType;
    addText(ch.x, ch.y, _('chest_switch_weapon', {lv: player.weaponLevels[newType] || 1}), '#fff597', 22, 1.6);
    pickups.push({ x: ch.x, y: ch.y, vx: 0, vy: -60, kind: 'weapon', t: 0 });
  } else if (r < 0.60) {
    // 元素附魔
    const elems = ['pyro', 'hydro', 'electro'];
    const elem = elems[Math.floor(Math.random() * elems.length)];
    player.enchant = { elem, remaining: 3 };
    addText(ch.x, ch.y, _('chest_enchant', {elem: ELEMS[elem].name}), ELEMS[elem].color, 18, 1.6);
  } else if (r < 0.78) {
    // 治疗
    player.hp = Math.min(player.maxHp, player.hp + 50);
    addText(ch.x, ch.y, _('chest_heal'), '#69f0ae', 20, 1.4);
  } else {
    const amt = Math.floor(rand(120, 251)) * (player.stats.goldMult || 1);
    gold += Math.floor(amt);
    addText(ch.x, ch.y, _('chest_gold', {gold: Math.floor(amt)}), '#ffd54f', 20, 1.4);
  }
  burst(ch.x, ch.y, '#ffd54f', 18, 180); SFX.pickup();
  // ★ 奇遇宝箱金币翻倍（只翻倍宝箱金币）
  if (isGolden) gold += Math.floor(amt * 0.5); // 额外50%
}
function saveWeapons() {
  try { localStorage.setItem('miniGenshinWeapons', JSON.stringify(player.weaponLevels)); } catch(e) {}
}
// ★ 波间挑战：按 T 触发贪婪机制——召唤精英，击杀得额外奖励
let challengeActive = false;
let challengeElite = null;
let challengeRewardPending = false; // ★ 挑战奖励待领取
let challengeUsedThisWave = false; // ★ 每波限一次
function challengeRift() {
  if (challengeActive || challengeUsedThisWave || !waveChests.length || portal) return;
  challengeActive = true;
  challengeUsedThisWave = true;
  // 召唤强化精英
  const types = caveSceneActive ? ['rock_helm_king', 'pyro_mage', 'frost_shaman', 'lava'] : ['big', 'pyro_mage', 'bomb'];
  const type = types[Math.floor(Math.random() * types.length)];
  const e = spawnSlime(type, player.x + rand(-120, 120), player.y + rand(-120, 120));
  e.elite = true; e.maxHp *= 2.8; e.hp = e.maxHp; e.r *= 1.5; e.dmg *= 1.7; e.speed *= 0.75;
  e.score *= 4; e._challengeMark = true;
  if (type === 'rock_helm_king') { e._shieldHP *= 3; e._shieldMaxHP = e._shieldHP; }
  // 3-4 个精英词缀
  const nAffix = 3 + Math.floor(Math.random() * 2);
  e._affixes = [];
  const pool = AFFIXES.slice();
  for (let i = 0; i < nAffix && pool.length; i++) {
    e._affixes.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    if (e._affixes[e._affixes.length-1].id === 'swift') e.speed *= 1.3;
  }
  challengeElite = e;
  addText(player.x, player.y - 70, _('challenge_start'), '#ff8f00', 18, 2.5);
  SFX.burst(); shake = Math.max(shake, 6);
}
function resolveChallenge() {
  if (!challengeActive) return;
  challengeActive = false; challengeElite = null;
  // ★ 标记奖励：波间宝箱额外一个符文选择
  challengeRewardPending = true;
  const bonusGold = Math.floor((80 + wave * 40) * (player.stats.goldMult || 1) * 0.6);
  gold += bonusGold;
  addText(player.x, player.y - 50, _('challenge_win', {gold: bonusGold}), '#ffd54f', 20, 2.5);
  burstFX = Math.max(burstFX, 0.4); shake = Math.max(shake, 10);
  SFX.chest(); burst(player.x, player.y, '#ffd54f', 40, 350);
}
function shopBuy(idx) {
  const item = shopDisplay[idx];
  if (!item || gold < item.cost || shopPurchased.includes(item.id)) return;
  gold -= item.cost; shopPurchased.push(item.id); item.apply();
  addText(player.x, player.y - 50, _('shopitem_buy', {name: item.name}), '#ffd54f', 22, 1.8);
  SFX.pickup();
}

// ---------- 游戏流程 ----------
function startGame() {
  if (!champSelect) { champSelect = true; setState('menu'); return; }
  champSelect = false;
  // 兜底：确保关卡已解锁
  if (!isStageUnlocked(stage)) stage = '1-1';
  // 兜底：确保英雄已解锁
  if (!isHeroUnlocked(champion)) champion = 'ahri';
  audio();
  slimes.length = 0; particles.length = 0; texts.length = 0; pickups.length = 0; fxRings.length = 0;
  swordQi.length = 0; fxGrounds.length = 0; fxPillars.length = 0;
  skillCards.length = 0; chests.length = 0; arrows.length = 0; slimeBalls.length = 0;
  waveChests.length = 0; portal = null;
  score = 0; kills = 0; wave = 0; combo = 0; comboT = 0; shake = 0; burstFX = 0; hurtFlash = 0; hitstop = 0; gold = 0;
  // ★ 累计波次：根据起始关卡设置初始值
  if (stage === '1-1') globalWave = 0;
  else if (stage === '1-2') globalWave = 5;
  else if (stage === '1-3') globalWave = 10;
  else if (stage === '1-4') globalWave = 15;
  else globalWave = 0;
  bulletTime = 0; perfectDodgeFlash = 0; afterimages.length = 0;
  dangerTimer = 0; dodgeGuaranteed = false;
  playerLevel = 0; playerExp = 0; playerSkillPoints = 0;
  skillLevels = { q: 0, e: 0, r: 0 }; skillUpChoice = false;
  weaponType = 'sword';
  caveSceneActive = (stage === '1-2' || stage === '1-3' || stage === '1-4');
  caveTransition = 0; caveTransitionPhase = 0;
  caveColliders.length = 0; caveDecorations.length = 0;
  try { player.weaponLevels = JSON.parse(localStorage.getItem('miniGenshinWeapons') || '{"sword":1,"bow":1}'); } catch(e) { player.weaponLevels = { sword: 1, bow: 1 }; }
  upgradesTaken.length = 0; upgradeChoices.length = 0; shopPurchased.length = 0;
  shopRefreshCost = 100; // 重置商店费用
  groundArtifacts.length = 0; pauseTab = 'shop';
  player.artifacts = [null, null, null, null, null];
  player._activeSetBonuses = [];
  npcs.length = 0; aliceSpawnedWaves.length = 0;
  crisisActive = null; crisisCd = 0;
  challengeActive = false; challengeElite = null; challengeRewardPending = false; challengeUsedThisWave = false; // ★ 重置挑战状态
  // 每日挑战修饰符
  if (dailySeed) {
    dailyModifier = getDailyModifier();
  } else {
    dailyModifier = null;
  }
  elapsed = 0;
  initWorld();
  resetPlayer();
  // ★ 应用技能树永久加成
  applySkillTree(player);
  // 应用每日修饰符
  if (dailyModifier) dailyModifier.apply();
  // 应用难度（HP 在 resetPlayer 后调整）
  player.maxHp = Math.floor(player.maxHp * STAGES[stage].hpMult);
  player.hp = player.maxHp;
  setState('play');
  startCutscene('opening');
}
function startGameAfterCutscene() {
  playerSkillPoints = 1; skillUpChoice = true; loadingTimer = 999; loadingWave = globalWave + 1;
}
function gameOver() {
  // 守护天使复活
  if (player._gaActive) {
    player._gaActive = false; player.hp = Math.floor(player.maxHp * 0.5);
    player.iframes = 2;
    addText(player.x, player.y - 60, _('ga_revive'), '#ffd54f', 26, 2);
    SFX.heal(); return;
  }
  // ★ 保存生涯统计
  saveCareerStats(kills, globalWave, Math.floor(elapsed));
  // ★ 标记剧情已看（到达 wave 5 以上即可解锁跳过）
  if (wave >= 5) markStorySeen();
  // ★ 通关解锁检测
  if (wave >= 3) checkUnlocksOnClear();
  // ★ 每日挑战排行榜
  if (dailySeed) {
    saveToLeaderboard({
      date: new Date().toISOString().slice(0, 10),
      score, wave, kills, champion: CHAMPIONS[champion].name,
      stage: STAGES[stage].name,
      seed: dailySeed,
    });
  }
  setState('over');
  SFX.over();
  burst(player.x, player.y, '#ffd54f', 30, 260);
  burst(player.x, player.y, '#ff5252', 20, 200);
  shake = 14;
}
// 关卡通关
const STAGE_ENDINGS = {
  '1-1': [
    { speaker: _('speaker_narrator'), text: _('stage_end_1_1_0') },
    { speaker: _('speaker_ahri'), text: _('stage_end_1_1_1') },
    { speaker: _('speaker_paimon'), text: _('stage_end_1_1_2') },
    { speaker: _('speaker_narrator'), text: _('stage_end_1_1_3') },
  ],
  '1-2': [
    { speaker: _('speaker_vi'), text: _('stage_end_1_2_0') },
    { speaker: _('speaker_alice'), text: _('stage_end_1_2_1') },
    { speaker: _('speaker_yasuo'), text: _('stage_end_1_2_2') },
    { speaker: _('speaker_narrator'), text: _('stage_end_1_2_3') },
  ],
  '1-3': [
    { speaker: _('speaker_lux'), text: _('stage_end_1_3_0') },
    { speaker: _('speaker_jinx'), text: _('stage_end_1_3_1') },
    { speaker: _('speaker_lumine'), text: _('stage_end_1_3_2') },
    { speaker: _('speaker_narrator'), text: _('stage_end_1_3_3') },
    { speaker: _('speaker_narrator'), text: _('stage_end_1_3_4') },
  ],
  '1-4': [
    { speaker: _('speaker_narrator'), text: _('stage_end_1_4_0') },
    { speaker: _('speaker_narrator'), text: _('stage_end_1_4_1') },
  ],
};
function stageClear() {
  checkUnlocksOnClear();
  if (globalWave >= 5) markStorySeen();
  saveCareerStats(kills, globalWave, Math.floor(elapsed));
  // ★ 通关奖励技能点
  const pts = stage === '1-1' ? 1 : stage === '1-2' ? 2 : stage === '1-3' ? 3 : stage === '1-4' ? 4 : 0;
  if (pts > 0) {
    const td = getSkillTreeData();
    td.points += pts;
    saveSkillTreeData(td);
    addText(player.x, player.y - 90, _('stage_clear_skill_pts', {pts: pts}), '#ffd54f', 22, 2.5);
  }
  // ★ 1-3 最终通关：播放大师结局
  setState('play');
  startCutscene('ending');
}
