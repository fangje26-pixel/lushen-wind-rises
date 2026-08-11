// ---------- 主循环 ----------
let last = performance.now();
function tick(now) {
  requestAnimationFrame(tick);
  let dt = Math.min((now - last) / 1000, .05);
  last = now;
  time += dt;
  if (hitstop > 0) { hitstop -= dt; dt *= .18; }
  if (state === 'play') update(dt);
  draw();
}
initWorld();
requestAnimationFrame(tick);
// 调试辅助：只读暴露内部状态，不影响游戏逻辑
Object.defineProperty(window, '__game', {
  value: {
    get state() { return state; },
    get wave() { return wave; },
    get score() { return score; },
    get kills() { return kills; },
    get slimeCount() { return slimes.length; },
    get playerHp() { return player.hp; },
    get playerX() { return player.x; },
    get playerY() { return player.y; },
    get eCd() { return player._eCd || 0; },
    get swingCd() { return player.swingCd; },
    get energy() { return player.energy; },
    get fxRings() { return fxRings.length; },
    get texts() { return texts.length; },
    get textInfo() { return texts.map(t => t.str); },
    get particles() { return particles.length; },
    get keyE() { return debugKeyE; },
    get skillCalls() { return debugSkill; },
    get stats() { return Object.assign({}, player.stats); },
    get upgrades() { return upgradesTaken.slice(); },
    get gold() { return gold; },
    get weapon() { return weaponType; },
    get shopItems() { return SHOP_ITEMS.map(s => ({ id: s.id, bought: shopPurchased.includes(s.id), canBuy: gold >= s.cost && !shopPurchased.includes(s.id) })); },
    get choices() { return upgradeChoices.map(u => u.id); },
    get settingsInfo() { return Object.assign({}, settings); },
    get qi() { return swordQi.length; },
    get pillars() { return fxPillars.length; },
    get grounds() { return fxGrounds.length; },
    get arrows() { return arrows.length; },
    get balls() { return slimeBalls.length; },
    get cards() { return waveChests.length; },
    get chestCount() { return chests.length; },
    get hitstop() { return hitstop; },
    get waveChestInfo() { return waveChests.map(c => ({ opened: c.opened, upgrade: c.upgrade ? c.upgrade.name : '', gold: c.gold })); },
    get portalActive() { return !!portal; },
    get bulletTime() { return bulletTime; },
    get dangerTimer() { return dangerTimer; },
    get afterimages() { return afterimages.length; },
    get caveScene() { return caveSceneActive; },
    get caveColliders() { return caveColliders.length; },
    offer() { offerWaveChests(); },
    take(i) { if (waveChests[i] && !waveChests[i].opened) openWaveChest(waveChests[i]); },
    addEnergy(n) { player.energy = Math.min(100, player.energy + (n || 100)); },
    get burstFx() { return burstFX; },
    get pickups() { return pickups.length; },
    get slimeInfo() { return slimes.map(s => ({ type: s.type, hp: Math.round(s.hp * 10) / 10, aura: s.aura ? s.aura.elem : null, shield: s._shieldHP, zLayer: s.zLayer })); },
    castE() { trySkill(); },
    castQ() { tryBurst(); },
  },
  writable: false, configurable: false,
});
