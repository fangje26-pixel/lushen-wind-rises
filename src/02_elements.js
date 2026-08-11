// ---------- 波间宝箱 + 传送门系统 ----------
let waveChests = [], portal = null;
function offerWaveChests() {
  TRACE('offerWaveChests');
  offerUpgrades(); // 填充 upgradeChoices（3 个不同的强化）
  if (upgradeChoices.length < 3) return startWave(); // 保底
  // ★ 挑战奖励：额外一个符文选择加入宝箱池
  if (challengeRewardPending) {
    challengeRewardPending = false;
    // 再抽一个不重复的符文
    const extra = UPGRADES.filter(u => u.minWave <= wave && !upgradesTaken.includes(u.id) && !upgradeChoices.some(c => c.id === u.id));
    if (extra.length > 0) {
      upgradeChoices.push(extra[Math.floor(Math.random() * extra.length)]);
      addText(player.x, player.y - 40, _('chest_challenge_reward'), '#ffd54f', 18, 1.5);
    }
  }
  waveChests.length = 0; portal = null;
  const baseGold = 80 + wave * 40 + Math.floor(player.stats.atk * 15);
  const chestCount = upgradeChoices.length; // ★ 支持挑战奖励的额外宝箱
  for (let i = 0; i < chestCount; i++) {
    const spreadAngle = chestCount === 4 ? 1.2 : 1.0; // 4宝箱时扇形更宽
    const a = -Math.PI / 2 + (i - (chestCount - 1) / 2) * spreadAngle;
    const dist2 = 80 + i * 18;
    const gold2 = Math.floor(baseGold * rand(0.8, 1.2) * (player.stats.goldMult || 1));
    const cx = player.x + Math.cos(a) * dist2;
    const cy = player.y + Math.sin(a) * dist2 - 20;
    waveChests.push({ x: cx, y: cy, upgrade: upgradeChoices[i], gold: Math.max(10, gold2), opened: false, seed: rand(0, 9999) });
    // ★ 宝箱出现 VFX
    burst(cx, cy, '#ffd54f', 18, 200);
    burst(cx, cy, '#fff', 10, 100);
    for (let j = 0; j < 12; j++) {
      const pa = rand(0, TAU);
      particles.push({ x: cx, y: cy, vx: Math.cos(pa) * rand(40, 120), vy: Math.sin(pa) * rand(40, 120) - 30, life: rand(.4, .7), max: .7, size: rand(2, 5), color: Math.random() < .4 ? '#ffd54f' : '#fff', grav: -20 });
    }
    // 稀有传说额外 VFX
    if (waveChests[i].upgrade.rarity === 'rare' || waveChests[i].upgrade.rarity === 'legend') {
      const rareColor = waveChests[i].upgrade.rarity === 'legend' ? '#ff8a80' : '#ce93d8';
      burst(cx, cy, rareColor, 22, 260);
      for (let j = 0; j < 8; j++) {
        const pa = rand(0, TAU);
        particles.push({ x: cx, y: cy, vx: Math.cos(pa) * rand(60, 160), vy: Math.sin(pa) * rand(60, 160) - 50, life: rand(.5, .9), max: .9, size: rand(3, 7), color: rareColor, grav: -30 });
      }
    }
  }
  addText(player.x, player.y - 60, _('chest_appear'), '#ffe082', 22, 2.2);
  shake = Math.max(shake, 6);
  SFX.chest();
  // ★ 波次庆祝语音
  sayWaveClear();
}
function openWaveChest(ch) {
  TRACE('openWaveChest');
  if (ch.opened) return;
  ch.opened = true;
  // 应用强化
  ch.upgrade.apply();
  if (!upgradesTaken.includes(ch.upgrade.id)) upgradesTaken.push(ch.upgrade.id);
  const goldAmt = Math.floor(ch.gold * (player.stats.goldMult || 1));
  gold += goldAmt;
  addText(ch.x, ch.y - 20, ch.upgrade.icon + ' ' + ch.upgrade.name, ch.upgrade.color, 20, 1.5);
  addText(ch.x, ch.y + 5, _('chest_gold', {gold: goldAmt}), '#ffd54f', 16, 1.2);
  // 50% 概率掉落圣遗物（受 artifactFind 加成）
  const afMult2 = 1 + (player.stats.artifactFind || 0);
  if (Math.random() < 0.50 * afMult2) {
    const r = Math.random();
    const artQuality = r < 0.3 ? 'green' : r < 0.7 ? 'blue' : 'purple';
    const art = dropArtifact(ch.x + rand(-20, 20), ch.y + rand(-20, 20), artQuality);
    const qInfo = ARTIFACT_QUALITY_INFO[artQuality];
    addText(ch.x, ch.y + 25, _('chest_artifact_drop', {icon: ARTIFACT_SLOT_ICONS[art.slot], qual: qInfo.name}), qInfo.color, 14, 1.2);
  }
  SFX.pickup();
  burst(ch.x, ch.y, '#ffd54f', 20, 220);
  // 其余宝箱消失
  for (const c of waveChests) { if (c !== ch) c.opened = true; }
  // 在中间宝箱位置生成传送门
  const mid = waveChests[1]; // 中间宝箱
  portal = { x: mid.x, y: mid.y, t: 0, wave: wave + 1 };
  // ★ 传送门出现 VFX
  burst(mid.x, mid.y, caveSceneActive ? '#ff7043' : '#4fc3f7', 35, 350);
  burst(mid.x, mid.y, '#fff', 20, 200);
  for (let i = 0; i < 20; i++) {
    const pa = rand(0, TAU);
    const pc = caveSceneActive ? (Math.random() < .5 ? '#ff7043' : '#ffab91') : (Math.random() < .5 ? '#4fc3f7' : '#81d4fa');
    particles.push({ x: mid.x, y: mid.y, vx: Math.cos(pa) * rand(60, 200), vy: Math.sin(pa) * rand(60, 200) - 40, life: rand(.5, 1), max: 1, size: rand(3, 7), color: pc, grav: -25 });
  }
  fxRings.push({ x: mid.x, y: mid.y, r: 10, maxR: 120, t: 0, dur: .5, color: caveSceneActive ? '#ff7043' : '#4fc3f7', hit: new Set(), dmg: 0, elem: null, visual: true });
  shake = Math.max(shake, 12); hitstop = Math.max(hitstop, 0.06);
  SFX.portal();
  upgradeChoices.length = 0;
}
function enterPortal() {
  portal = null; waveChests.length = 0;
  npcs.length = 0; // NPC 离场
  // ★ 累计波次剧情推进
	if (globalWave >= 20) { stageClear(); return; }
  // ★ 关卡过渡：1-1 结束 → 播放通关对话 → 洞窟场景
  if (globalWave === 5 && !caveSceneActive) {
    DIALOGUES._stageEnding = STAGE_ENDINGS['1-1'];
    startCutscene('stageEnd');
    return;
  }
  // ★ 关卡过渡：1-2 结束 → 播放通关对话 → 1-3 塔顶
  if (globalWave === 10) {
    DIALOGUES._stageEnding = STAGE_ENDINGS['1-2'];
    startCutscene('stageEnd');
    return;
  }
  playerSkillPoints = 1; // 进下一波给1技能点
  loadingTimer = 1.2; loadingWave = globalWave + 1;
}
let loadingTimer = 0, loadingWave = 0; // Loading 界面状态
function finishLoading() {
  player.x = WORLD_W / 2; player.y = WORLD_H / 2;
  // 升级（每个波次周期只升一次）
  if (!player._didLevelUp && playerLevel < 15) {
    playerLevel++;
    player._didLevelUp = true;
    playerExp = 0;
    player.maxHp += 8 + playerLevel * 2;
    player.hp = Math.min(player.maxHp, player.hp + 15);
    player.stats.atk *= 1.04;
    player.stats.skill *= 1.03;
    addText(player.x, player.y - 40, _('fight_lv_up', {level: playerLevel}), '#ffd54f', 22, 1.5);
    burstFX = Math.max(burstFX, 0.3);
    burst(player.x, player.y, '#ffd54f', 10, 180);
    SFX.heal();
  }
  // 技能加点选择
  if (playerSkillPoints > 0) {
    skillUpChoice = true; loadingTimer = 999;
    return;
  }
  player._didLevelUp = false; // 重置，下一波可再升级
  startWave();
}
function interact() {
  // 优先传送门
  if (portal && dist(portal.x, portal.y, player.x, player.y) < 40) { enterPortal(); return; }
  // 波间宝箱
  for (const ch of waveChests) {
    if (!ch.opened && dist(ch.x, ch.y, player.x, player.y) < 48) { openWaveChest(ch); return; }
  }
  // 普通宝箱（击杀掉落）
  for (const ch of chests) {
    if (!ch.opened && dist(ch.x, ch.y, player.x, player.y) < 48) { openChest(ch); return; }
  }
}

// ---------- 元素 ----------
const ELEMS = {
  pyro:    { name: _('elem_pyro'), color: '#ff7043', dark: '#d84315' },
  hydro:   { name: _('elem_hydro'), color: '#4fc3f7', dark: '#0288d1' },
  anemo:   { name: _('elem_anemo'), color: '#8bc34a', dark: '#558b2f' },
  electro: { name: _('elem_electro'), color: '#b388ff', dark: '#7c4dff' },
  cryo:    { name: _('elem_cryo'), color: '#81d4fa', dark: '#0288d1' },
	  boss:    { name: _('elem_king'), color: '#ffb300', dark: '#e65100' },
};
const REACT_NAMES = {
  'pyro:hydro': { id: 'vaporize', mult: 1.6 }, 'hydro:pyro': { id: 'vaporize', mult: 1.6 },
  'pyro:electro': { id: 'overload', mult: 2.0 }, 'electro:pyro': { id: 'overload', mult: 2.0 },
  'hydro:electro': { id: 'electro_charged', mult: 1.5 }, 'electro:hydro': { id: 'electro_charged', mult: 1.5 },
};
function resolveReaction(aura, hit) {
  const key = aura + ':' + hit;
  if (REACT_NAMES[key]) {
    const r = REACT_NAMES[key];
    var displayName;
    if (r.id === 'vaporize') displayName = _('react_vaporize');
    else if (r.id === 'overload') displayName = _('react_overload');
    else if (r.id === 'electro_charged') displayName = _('react_electro_charged');
    else displayName = r.id;
    return { id: r.id, name: displayName, mult: r.mult };
  }
  if (aura === 'anemo' || hit === 'anemo') return { id: 'swirl', name: _('react_swirl'), mult: 1.2 };
  return null;
}
function damageEnemy(e, dmg, elem, opts) {
  opts = opts || {};
  if (e.dead) return;
  // 持盾丘丘人：正面 ±75° 减伤 90%（超载/蒸发反应攻击可破盾）
  if (e.type === 'shield_hilichurl' && !e._shieldBroken) {
    const attackAngle = Math.atan2(e.y - player.y, e.x - player.x);
    const facingDiff = Math.abs(angDiff(e.facing, attackAngle));
    if (facingDiff < 1.31) { // ±75° ≈ 1.31 rad
      // 元素反应攻击可以破盾
      if (elem && e.aura && e.aura.elem !== elem) {
        const r = resolveReaction(e.aura.elem, elem);
	        if (r && (r.id === 'overload' || r.id === 'vaporize')) {
          e._shieldBroken = true; e._shieldBreakT = 0.6;
          burst(e.x, e.y, '#8d6e63', 18, 200);
          addText(e.x, e.y - e.r - 30, _('fight_shield_break'), '#ff8f00', 18, 1.0);
          SFX.boom();
          // 破盾后仰，伤害正常
        } else { dmg *= 0.1; addText(e.x, e.y - e.r - 30, '🛡', '#aaa', 16, 0.6); }
      } else { dmg *= 0.1; addText(e.x, e.y - e.r - 30, '🛡', '#aaa', 16, 0.6); }
    }
  }
  // 岩盔丘丘王：岩盾正面减伤 50%
  if (e.type === 'rock_helm_king' && e._shieldHP > 0) {
    const attackAngle2 = Math.atan2(e.y - player.y, e.x - player.x);
    const facingDiff2 = Math.abs(angDiff(e.facing, attackAngle2));
    if (facingDiff2 < 1.31) {
      // 先扣盾
      const shieldDmg = dmg * 0.5;
      e._shieldHP -= shieldDmg;
      addText(e.x, e.y - e.r - 44, '🪨 ' + Math.round(shieldDmg), '#a1887f', 14, 0.6);
      dmg *= 0.5; // 剩余伤害穿过盾
      if (e._shieldHP <= 0) {
        e._shieldHP = 0; e._shieldRegenCd = 8;
        e._staggered = true; e._staggerT = 3;
        addText(e.x, e.y - e.r - 56, _('fight_shatter'), '#ff8f00', 20, 2.0);
        burst(e.x, e.y, '#a1887f', 25, 280);
        SFX.boom(); shake = Math.max(shake, 8);
      }
    }
  }
  // 眩晕中承伤 +50%
  if (e._staggered && e._staggerT > 0) dmg *= 1.5;

  const crit = !opts.noCrit && Math.random() < player.stats.crit;
  if (crit) {
    dmg *= player.stats.critMult;
    // ★ 惊喜时刻：1/20 会心一击全屏金闪
    if (Math.random() < 0.05) {
      burstFX = Math.max(burstFX, 0.25);
	      addText(e.x, e.y - e.r - 30, _('fight_critical'), '#ffd54f', 20, 0.8);
    }
  }
  e.hp -= dmg; e.hurtT = 0.15;
  // 打击感：大伤害卡肉 + 火花
  if (dmg > 20) hitstop = Math.max(hitstop, 0.03);
  if (dmg > 50) { hitstop = Math.max(hitstop, 0.06); shake = Math.max(shake, 4); }
  if (dmg > 100) { hitstop = Math.max(hitstop, 0.1); shake = Math.max(shake, 8); burstFX = Math.max(burstFX, 0.15); }
  if (crit && dmg > 40) { hitstop = Math.max(hitstop, 0.04); shake = Math.max(shake, 3); } // 暴击额外卡肉
  addText(e.x + rand(-8, 8), e.y - e.r - 16, Math.round(dmg) + (crit ? '!!' : ''), crit ? '#ffb300' : '#fff', crit ? 26 : 16);
  // 命中火花 — VFX MAX
  const sparkCount = crit ? 20 : 12;
  for (let i = 0; i < sparkCount; i++) {
    const a = rand(0, TAU);
    particles.push({ x: e.x, y: e.y - 6, vx: Math.cos(a) * rand(80, 280), vy: Math.sin(a) * rand(80, 280), life: rand(.15, .4), max: .4, size: rand(2, crit ? 6 : 5), color: crit ? (Math.random() < .4 ? '#ffd54f' : '#fff') : (Math.random() < .5 ? '#fff' : '#ffd54f'), grav: 300 });
  }
  // 地面冲击波
  if (dmg > 20) fxGrounds.push({ x: e.x, y: e.y, maxR: 18, t: 0, dur: .25, color: crit ? '#ffd54f' : '#fff' });
  if (elem && e.aura && e.aura.elem !== elem) {
    // 触发元素反应
    const r = resolveReaction(e.aura.elem, elem);
    e.aura = null;
    if (r) {
      const extra = dmg * (r.mult - 1) * player.stats.reaction;
      e.hp -= extra;
      SFX.react();
      burst(e.x, e.y, ELEMS[elem].color, 14, 220);
      // ★ 元素连击追踪
      if (!player._reactionHistory) player._reactionHistory = [];
      const now = elapsed;
      player._reactionHistory.push({ name: r.name, time: now });
      // 清理过期（2s 外）
      for (let i = player._reactionHistory.length - 1; i >= 0; i--) { if (now - player._reactionHistory[i].time > 2) player._reactionHistory.splice(i, 1); }
      // 连击计数
      player._reactionCombo = (player._reactionCombo || 0) + 1;
      player._lastReactionTime = now;
      const combo = player._reactionCombo;
      // 显示连击
      const comboText = combo >= 3 ? '⚡ ' + r.name + ' ×' + combo + '!' : combo === 2 ? r.name + ' ×2' : r.name;
      const comboSizes = [19, 21, 24, 27, 30];
      addText(e.x, e.y - e.r - 34, comboText, combo >= 4 ? '#ffd54f' : ELEMS[elem].color, comboSizes[Math.min(combo, 4)], 0.9);
      // 连击加成（3层起每层 +20% 伤害）
      if (combo >= 3) {
        const comboBonus = dmg * (combo - 2) * 0.2;
        e.hp -= comboBonus;
        if (combo >= 4) {
          burstFX = Math.max(burstFX, 0.2); hitstop = Math.max(hitstop, 0.04);
          // 屏幕边缘光晕（颜色 = 当前元素色）
          player._comboGlowColor = ELEMS[elem].color;
          player._comboGlowT = 0.6;
        }
      }
      // 多彩粒子随连击增加
      const pCount = 10 + combo * 4;
      for (let i = 0; i < pCount; i++) {
        const rc = ['#ff7043','#4fc3f7','#b388ff','#81d4fa','#ffd54f'][Math.floor(rand(0,5))];
        particles.push({ x: e.x + rand(-20,20), y: e.y + rand(-20,20), vx: rand(-80,80), vy: rand(-120,-30), life: rand(.4,.8), max: .8, size: rand(3,6), color: rc, grav: 20 });
      }
      SFX.react();
	      if (r.id === 'overload') {
        const blastR = 90 + (player.stats.chainReact || 0) * 30; // 连锁反应扩大范围
        for (const s of slimes) {
          if (s !== e && !s.dead && dist(e.x, e.y, s.x, s.y) < blastR) {
            s.hp -= dmg * 0.7; s.hurtT = 0.12;
            addText(s.x, s.y - s.r - 12, Math.round(dmg * 0.7), '#ffab91', 13);
            knock(s, e.x, e.y, 240);
          }
        }
        SFX.boom(); shake = Math.max(shake, 9);
	      } else if (r.id === 'electro_charged') {
        // 连锁闪电（chainReact 增加连锁次数）
        let prev = e, chained = new Set([e]);
        for (let c = 0; c < 1 + (player.stats.chainReact || 0); c++) {
          let best = null, bd = 200;
          for (const s of slimes) {
            if (!chained.has(s) && !s.dead) { const d = dist(prev.x, prev.y, s.x, s.y); if (d < bd) { bd = d; best = s; } }
          }
          if (!best) break;
          chained.add(best);
          zap(prev.x, prev.y, best.x, best.y);
          best.hp -= dmg * 0.5; best.hurtT = 0.12;
          addText(best.x, best.y - best.r - 12, Math.round(dmg * 0.5), '#d1c4e9', 13);
          if (!best.aura) best.aura = { elem: elem, t: 6 };
          prev = best;
        }
	      } else if (r.id === 'swirl' && !opts.noSpread) {
        for (const s of slimes) {
          if (s !== e && !s.dead && dist(e.x, e.y, s.x, s.y) < 120) {
            damageEnemy(s, dmg * 0.5, elem, { noSpread: true, noCrit: true });
          }
        }
        shake = Math.max(shake, 5);
	      } else if (r.id === 'vaporize') {
        for (let i = 0; i < 8; i++) particles.push({ x: e.x + rand(-8, 8), y: e.y - rand(0, 14), vx: rand(-30, 30), vy: rand(-60, -20), life: rand(.4, .8), max: .8, size: rand(4, 8), color: '#e3f2fd', grav: -10 });
      }
    } else {
      e.aura = { elem: elem, t: 6 };
    }
  } else if (elem) {
    if (!e.aura) e.aura = { elem: elem, t: 6 };
    else e.aura.t = 6; // 同元素刷新
  }
  knock(e, player.x, player.y, opts.knock || 120);
  // ★ 全能吸血：造成伤害的百分比回血
  if (player.stats.omnivamp > 0 && dmg > 0) {
    const heal = dmg * player.stats.omnivamp;
    player.hp = Math.min(player.maxHp, player.hp + heal);
    if (heal > 2 && Math.random() < 0.3) addText(player.x, player.y - 30, '+' + Math.round(heal) + ' ♥', '#69f0ae', 12, 0.6);
  }
  if (e.hp <= 0) killSlime(e);
}
