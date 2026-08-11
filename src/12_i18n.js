// ============================================================
// 12_i18n.js — 中英文切换系统
// ============================================================
var LANG = 'zh';
try {
  var _savedLang = localStorage.getItem('miniGenshinLang');
  if (_savedLang === 'zh' || _savedLang === 'en') LANG = _savedLang;
} catch(e) {}

// ---------- _() 翻译函数 ----------
// 用法: _('key') → 当前语言字符串
//       _('key', {var1: val1}) → 带变量替换的字符串
function _(key, vars) {
  var dict = (I18N[LANG] || I18N.zh || {});
  var str = dict[key];
  if (str === undefined) {
    str = (I18N.zh && I18N.zh[key]) || key;
  }
  if (vars) {
    for (var k in vars) {
      if (vars.hasOwnProperty(k)) {
        str = str.split('{' + k + '}').join(vars[k]);
      }
    }
  }
  return str;
}

// ---------- _a() 数组翻译函数（用于语音、遗言等字符串数组）----------
// 用法: _a(['zh_str1','zh_str2'], ['en_str1','en_str2'])
//       返回当前语言对应的数组
function _a(zhArr, enArr) {
  return LANG === 'en' ? (enArr || zhArr) : zhArr;
}

// ---------- I18N 字典 ----------
var I18N = {
  zh: {
    // ===== HUD (10_ui.js drawHUD) =====
    hud_hp: '❤ 生命',
    hud_energy: '✦ 元素能量',
    hud_energy_ready: ' · R 可释放！',
    hud_lv_exp: '⭐ Lv.{level}  经验',
    hud_upgrades: '强化 ',
    hud_waveinfo: '第 {wave}/{maxWave} 波 · 击杀 {kills} · {stage}{crisis} · 剩余 {remaining}',
    hud_waveinfo_gold_weapon: '💰 {gold}　{weapon}',
    hud_combo: '连击 ×{combo}',
    hud_wave_banner: '第 {wave} 波来袭！',
    hud_muted: 'M 静音中',
    hud_scene_grass: '🌿 撸神 · 风起之地',
    hud_scene_cave: '🔥 熔岩洞窟',
    hud_weapon_sword: '⚔ 剑',
    hud_weapon_bow: '🏹 弓',
    hud_weapon_orb: '宝珠',
    hud_weapon_fishbones: '鱼骨头',
    hud_weapon_gauntlet: '拳套',
    hud_weapon_katana: '武士刀',
    hud_weapon_staff: '法杖',
    hud_weapon_clockblade: '时针刃',

    // ===== Menu (10_ui.js drawMenu) =====
    menu_title: '撸 神',
    menu_subtitle: '· LOL × 原神 · 迷你开放世界动作 Roguelike ·',
    menu_start: '— 点击任意处，开始冒险 —',
    menu_version: 'v3.0 · 撸神 · 风起之地 — 三章轮回',
    menu_stage_unlock: '通关{stage}解锁',
    menu_daily_btn: '📅 每日挑战',
    menu_skill_tree_btn: '⭐ 技能树',
    menu_skill_tree_points: '{points}点',
    menu_career: '生涯: {kills} 击杀 | 最高第 {wave} 波 | {time}',
    menu_instructions: [
      'WASD 移动　　Shift 闪避（无敌帧）　　鼠标 / J 普攻',
      'Q / E 角色技能（冷却制）　　R 大招（满 100 能量释放）',
      'F 交互：开宝箱 / 进传送门　　P 暂停 + 商店　　Tab 切换标签',
      '元素反应 + 肉鸽符文 + 技能加点 + 六英雄',
      '← 左下角设置音量 / 震动 / 语言'
    ],

    // ===== Settings (10_ui.js drawSettingsPanel) =====
    settings_title: '⚙ 设置',
    settings_volume: '音量',
    settings_sfx: '音效',
    settings_shake: '震动',
    settings_lang: '语言 Lang',
    settings_auto: '设置自动保存',
    settings_on: '开',
    settings_off: '关',

    // ===== Pause (10_ui.js drawPauseShop) =====
    pause_title: '⏸ 已暂停',
    pause_info: '按 P 继续　　💰 金币: {gold}　　按 Tab 切换标签　　按 B 返回主界面',
    pause_tab_shop: '🏪 商店',
    pause_tab_artifacts: '💠 圣遗物',

    // ===== Stats Panel (10_ui.js) =====
    stats_title: '📊 当前属性',
    stats_atk: '⚔ 攻击力: x{val}',
    stats_skill: '✦ 技能: x{val}',
    stats_crit: '◎ 暴击: {rate}% / {mult}x',
    stats_hp: '❤ 生命: {hp}/{maxHp}',
    stats_guard: '🛡 减伤: {val}%',
    stats_energy: '⚡ 能量: {val}',
    stats_gold: '💰 金币倍率: x{val}',
    stats_speed: '➤ 移速: x{val}',
    stats_cd: '⏱ E CD: {val}s',
    stats_dash: '↯ 冲刺 CD: {val}s',
    stats_vamp: '🩸 吸血: {val}%',
    stats_find: '💎 寻宝: +{val}%',
    stats_weapon: '🗡 武器: {name} Lv.{lv}',
    stats_weapon_ahri: '宝珠',
    stats_weapon_jinx: '鱼骨头',
    stats_weapon_vi: '拳套',
    stats_weapon_yasuo: '武士刀',
    stats_weapon_lux: '法杖',
    stats_weapon_ekko: '时针刃',

    // ===== Shop Tab (10_ui.js drawShopTab) =====
    shop_refresh: '按 R 刷新商店({cost}💰)',
    shop_taken: '已获强化：',
    shop_title: '🏪 金币商店（按 1-6 购买）',
    shop_bought: '已购买',

    // ===== Artifact Tab (10_ui.js drawArtifactTab) =====
    art_title: '💠 圣遗物',
    art_empty: '空',
    art_set_active: '✦ 已激活套装效果',
    art_set_none: '暂无激活的套装效果（需要同套装 2 件）',
    art_set_list: '套装一览: ',

    // ===== Game Over (10_ui.js drawGameOver) =====
    over_win: '裂隙已关闭！',
    over_lose: '旅行者倒下了…',
    over_hint_early: '裂隙的力量太强了…再试一次吧。',
    over_hint_mid: '英雄的回声还在体内——不要放弃。',
    over_hint_late: '你已经走得很远了。只差一点……',
    over_score: '最终得分',
    over_kills: '击杀 {kills} 只怪物 · 第 {wave} 波 · {time} 秒',
    over_restart: '按 R 重新开始　　C 换角色　　B 返回主界面',
    over_daily_tag: '📅 每日挑战 · {name}',
    over_lb_title: '🏆 今日排行榜',

    // ===== Champ Select (10_ui.js drawChampSelect) =====
    champ_title: '选择英雄之力',
    champ_subtitle: '{name}获得了异世界英雄的力量…',
    champ_weapon_prefix: '武器: ',
    champ_locked: '通关{stage}解锁',
    champ_selected: '✓ 已选择',
    champ_click: '点击选择',
    champ_start_hint: '选择后再次点击画面开始冒险',

    // ===== Skill Tree Panel (10_ui.js drawSkillTreePanel) =====
    tree_title: '⭐ 技能树',
    tree_points: '可用技能点: {points}　　（通关 1-1=1点 1-2=2点 1-3=3点）',
    tree_buy: '点击购买 {cost}点',
    tree_need: '需要 {cost}点',
    tree_maxed: '已满级',
    tree_close: '✕ 关闭',
    tree_root: '旅者之力',

    // ===== Stages (01_data.js) =====
    stage_1_1_name: '裂隙苏醒',
    stage_1_1_full: '1-1 裂隙苏醒',
    stage_1_1_desc: '草原·醒来',
    stage_1_2_name: '遗忘之塔',
    stage_1_2_full: '1-2 遗忘之塔',
    stage_1_2_desc: '洞窟·真相',
    stage_1_3_name: '千年之约',
    stage_1_3_full: '1-3 千年之约',
    stage_1_3_desc: '塔顶·抉择',
    stage_1_4_name: '???',
    stage_1_4_full: '1-4 ???',
    stage_1_4_desc: '未完待续',

    // ===== Shop Items (01_data.js) =====
    shopitem_atk_name: '传说长剑', shopitem_atk_desc: '攻击力 ×1.7',
    shopitem_cd_name: '疾风法典', shopitem_cd_desc: 'E 冷却 -35%',
    shopitem_hp_name: '生命护符', shopitem_hp_desc: '最大生命 +70',
    shopitem_crit_name: '暴击魔石', shopitem_crit_desc: '暴击率 +20%',
    shopitem_skill_name: '元素结晶', shopitem_skill_desc: '技能伤害 +60%',
    shopitem_guard_name: '守护卷轴', shopitem_guard_desc: '受到伤害 -30%',
    shopitem_doransword_name: '多兰之剑', shopitem_doransword_desc: '攻击力 +18%',
    shopitem_longsword_name: '长剑', shopitem_longsword_desc: '攻击力 +10%',
    shopitem_ampbook_name: '增幅典籍', shopitem_ampbook_desc: '技能伤害 +15%',
    shopitem_rubycrystal_name: '红水晶', shopitem_rubycrystal_desc: '最大生命 +25',
    shopitem_clotharmor_name: '布甲', shopitem_clotharmor_desc: '减伤 +12%',
    shopitem_boots_name: '速度之靴', shopitem_boots_desc: '移速 +10%',
    shopitem_dagger_name: '短剑', shopitem_dagger_desc: '攻速 +12%',
    shopitem_faerie_name: '仙女护符', shopitem_faerie_desc: '每秒回复 0.6 HP',
    shopitem_ie_name: '无尽之刃', shopitem_ie_desc: '暴击率+35% 暴伤+120%',
    shopitem_lw_name: '最后的轻语', shopitem_lw_desc: '无视 35% 敌人护甲',
    shopitem_zerker_name: '狂战士胫甲', shopitem_zerker_desc: '攻速 +30%',
    shopitem_ga_name: '守护天使', shopitem_ga_desc: '死亡时复活 60% HP（一次）',
    shopitem_zhg_name: '中娅沙漏', shopitem_zhg_desc: '暂停按0键：无敌2.5s（一次）',
    shopitem_sunder_name: '焚天', shopitem_sunder_desc: '普攻附加敌人当前HP×6%伤害 + 击杀回12HP',
    shopitem_bc_name: '黑色切割者', shopitem_bc_desc: '普攻削减敌人护甲12%，可叠3次',
    shopitem_shadow_name: '影焰', shopitem_shadow_desc: '对HP<45%敌人伤害+50%',
    shopitem_dcap_name: '灭世者的死亡之帽', shopitem_dcap_desc: '技能伤害+70%',
    shopitem_luden_name: '卢登的伙伴', shopitem_luden_desc: '技能命中触发100px闪电链（4目标）',
    shopitem_kraken_name: '海妖杀手', shopitem_kraken_desc: '每第3次普攻附加40真实伤害',
    shopitem_storm_name: '岚切', shopitem_storm_desc: '普攻25%概率减速敌人50% 2.5s',
    shopitem_ds_name: '神圣分离者', shopitem_ds_desc: '普攻附加敌人最大HP×8%伤害',
    shopitem_sterak_name: '斯特拉克的护手', shopitem_sterak_desc: 'HP<35%时获得50%HP护盾 50sCD',
    shopitem_vamp_name: '吸血鬼节杖', shopitem_vamp_desc: '全能吸血 +12%',
    shopitem_bt_name: '饮血剑', shopitem_bt_desc: '全能吸血 +18% ATK+10%',
    shopitem_gunblade_name: '海克斯枪刃', shopitem_gunblade_desc: '全能吸血 +15% 技能+15%',
    shopitem_ravenous_name: '贪欲九头蛇', shopitem_ravenous_desc: '全能吸血 +12% 普攻溅射',
    shopitem_luck_name: '幸运硬币', shopitem_luck_desc: '圣遗物掉率 +20%',
    shopitem_goldring_name: '贪婪之戒', shopitem_goldring_desc: '金币获取 +35%',
    shopitem_magfinder_name: '寻魔护符', shopitem_magfinder_desc: '圣遗物掉率 +30% 金币 +20%',
    shopitem_artifact_name: '圣遗物秘匣', shopitem_artifact_desc: '随机紫色圣遗物',
    shopitem_shoprefreshed: '商店已刷新！',
    shopitem_buy: '购买: {name}',

    // ===== Upgrades (01_data.js) =====
    upg_atk_name: '征服者', upg_atk_desc: '普攻伤害 +40%',
    upg_skill_name: '奥术彗星', upg_skill_desc: '技能与反应伤害 +35%',
    upg_cd_name: '超然', upg_cd_desc: '元素战技冷却 -30%',
    upg_speed_name: '迅捷', upg_speed_desc: '移动速度 +20%',
    upg_dash_name: '灵光披风', upg_dash_desc: '冲刺冷却 -35%',
    upg_hp_name: '过度生长', upg_hp_desc: '最大生命 +40',
    upg_regen_name: '复苏', upg_regen_desc: '每秒回复 1.5 点生命',
    upg_leech_name: '血之滋味', upg_leech_desc: '击杀回复 10 点生命',
    upg_crit_name: '传说：欢欣', upg_crit_desc: '暴击率 +12%',
    upg_critd_name: '致命一击', upg_critd_desc: '暴击伤害 +70%',
    upg_energy_name: '法力流系带', upg_energy_desc: '能量获取 +50%',
    upg_magnet_name: '未来市场', upg_magnet_desc: '拾取范围 +80%',
    upg_qi_name: '强攻', upg_qi_desc: '普攻 55% 概率射出剑气',
    upg_greed_name: '贪欲猎手', upg_greed_desc: '金币获取 +70%，拾取 +40%',
    upg_chain_name: '电刑', upg_chain_desc: '元素反应可连锁 3 个额外目标',
    upg_echo_name: '相位猛冲', upg_echo_desc: '技能命中后 0.3s 再次造成 60% 伤害',
    upg_fury_name: '致命节奏', upg_fury_desc: 'HP < 40% 时伤害 +70%',
    upg_frost_name: '冰川增幅', upg_frost_desc: '普攻附加冰元素（减速敌人 2.5s）',
    upg_barrier_name: '守护者', upg_barrier_desc: '每 12s 获得抵挡一次伤害的护盾',
    upg_laststand_name: '坚毅不倒', upg_laststand_desc: '受到致命伤害时保留 1 HP（每局 1 次）',
    upg_treasure_name: '宝藏猎人', upg_treasure_desc: '圣遗物掉落率 +30%',
    upg_lucky_name: '幸运之星', upg_lucky_desc: '金币获取 +30%',
    upg_hoarder_name: '囤宝狂魔', upg_hoarder_desc: '圣遗物掉率 +25% 金币 +25%',
    upg_midas_name: '迈达斯之手', upg_midas_desc: '金币获取 +60% 圣遗物掉率 +20%',

    // ===== Artifact Slots (01_data.js) =====
    artslot_flower: '生之花',
    artslot_plume: '死之羽',
    artslot_sands: '时之沙',
    artslot_goblet: '空之杯',
    artslot_circlet: '理之冠',
    artqual_green: '★★',
    artqual_blue: '★★★',
    artqual_purple: '★★★★',
    artstat_hp: 'HP',
    artstat_atk: 'ATK',
    artstat_hp_pct: 'HP%',
    artstat_atk_pct: 'ATK%',
    artstat_energy_pct: '能量恢复%',
    artstat_elem_pct: '元素伤害%',
    artstat_crit_pct: '暴击率%',
    artstat_critd_pct: '暴击伤害%',

    // ===== Artifact Sets (01_data.js) =====
    artset_gladiator_name: '角斗士', artset_gladiator_bonus: 'ATK +18%',
    artset_wanderer_name: '流浪乐团', artset_wanderer_bonus: '元素反应伤害 +25%',
    artset_blizzard_name: '冰风迷途', artset_blizzard_bonus: '暴击率 +12%',
    artset_maiden_name: '少女', artset_maiden_bonus: '全能吸血 +12%',
    artset_emblem_name: '绝缘', artset_emblem_bonus: '能量恢复 +40%',
    artset_activated: '{icon} 套装激活: {name}!',

    // ===== Skill Tree Nodes (01_data.js) =====
    sknode_root: '旅者之力', sknode_root_desc: '根源',
    sknode_hp: '生命力', sknode_hp_desc: 'HP +8',
    sknode_atk: '武器精通', sknode_atk_desc: '攻击力 +4%',
    sknode_spd: '疾步', sknode_spd_desc: '移速 +3%',
    sknode_skill: '元素共鸣', sknode_skill_desc: '技能伤害 +5%',
    sknode_crit: '锐眼', sknode_crit_desc: '暴击率 +2%',
    sknode_pickup: '磁力场', sknode_pickup_desc: '拾取范围 +8%',
    sknode_hp2: '坚韧体魄', sknode_hp2_desc: 'HP +15',
    sknode_omnivamp: '嗜血本能', sknode_omnivamp_desc: '全能吸血 +2%',
    sknode_energy: '元素奔流', sknode_energy_desc: '能量获取 +6%',
    sknode_critd: '毁灭打击', sknode_critd_desc: '暴击伤害 +15%',
    sknode_cd: '永动核心', sknode_cd_desc: '冷却缩减 -5%',

    // ===== Heroes (03_player.js / 10_ui.js) =====
    hero_ahri_name: '阿狸', hero_ahri_desc: '九尾妖狐·魅惑与机动',
    hero_jinx_name: '金克斯', hero_jinx_desc: '暴走萝莉·远程火力',
    hero_vi_name: '蔚', hero_vi_desc: '皮城执法官·重拳出击',
    hero_yasuo_name: '亚索', hero_yasuo_desc: '疾风剑豪·风暴剑术',
    hero_lux_name: '拉克丝', hero_lux_desc: '光辉女郎·光之魔法',
    hero_ekko_name: '艾克', hero_ekko_desc: '时间刺客·时空回溯',

    // Champion skill names (10_ui.js champ select cards)
    skill_ahri_q: '欺诈宝珠', skill_ahri_q_desc: '来回宝珠',
    skill_ahri_e: '魅惑妖术', skill_ahri_e_desc: '扇形魅惑',
    skill_ahri_r: '灵魄突袭', skill_ahri_r_desc: '5段冲刺+飞弹',
    skill_jinx_q: '枪炮交响曲', skill_jinx_q_desc: '6发火箭弹幕',
    skill_jinx_e: '嚼火者手雷', skill_jinx_e_desc: '3陷阱·禁锢',
    skill_jinx_r: '死神飞弹', skill_jinx_r_desc: '巨型火箭·斩杀',
    skill_vi_q: '强能冲拳', skill_vi_q_desc: '蓄力冲拳',
    skill_vi_e: '爆裂护盾', skill_vi_e_desc: 'HP护盾',
    skill_vi_r: '天霸横空', skill_vi_r_desc: '锁定冲刺·溅射',
    skill_yasuo_q: '斩钢闪', skill_yasuo_q_desc: '直线剑气',
    skill_yasuo_e: '踏前斩', skill_yasuo_e_desc: '冲刺穿敌·标记',
    skill_yasuo_r: '狂风绝息斩', skill_yasuo_r_desc: '瞬移至标记·范围斩',
    skill_lux_q: '光之束缚', skill_lux_q_desc: '双光球·禁锢',
    skill_lux_e: '透光奇点', skill_lux_e_desc: '光圈·减速',
    skill_lux_r: '终极闪光', skill_lux_r_desc: '全屏激光',
    skill_ekko_q: '时光卷曲器', skill_ekko_q_desc: '来回设备·电伤',
    skill_ekko_e: '相位俯冲', skill_ekko_e_desc: '冲刺+强化普攻',
    skill_ekko_r: '时空断裂', skill_ekko_r_desc: '回溯·AOE+回血',
    skill_cd_cd: 'CD {val}s',
    skill_cd_energy: '需100能量',

    // ===== Elements (02_elements.js) =====
    elem_pyro: '火', elem_hydro: '水', elem_anemo: '风', elem_electro: '雷', elem_cryo: '冰', elem_king: '王',
    react_vaporize: '蒸发', react_overload: '超载', react_electro_charged: '感电', react_swirl: '扩散',
    enchanted: '{elem}附魔 {remaining}波',

    // ===== Affixes (06_enemies.js) =====
    affix_burn_name: '灼烧', affix_burn_desc: '近身光环伤害',
    affix_death_name: '亡语', affix_death_desc: '死亡自爆',
    affix_iron_name: '铁壁', affix_iron_desc: '正面减伤60%',
    affix_charge_name: '充能', affix_charge_desc: '攻击附加元素伤',
    affix_vamp_name: '吸血', affix_vamp_desc: '攻击回复HP',
    affix_swift_name: '疾驰', affix_swift_desc: '移速+40%',
    affix_link_name: '链锁', affix_link_desc: '与附近敌人分摊伤害',
    affix_frenzy_name: '狂暴', affix_frenzy_desc: 'HP<30%伤害翻倍',

    // ===== Crisis Events (01_data.js) =====
    crisis_surge_name: '魔物涌来！', crisis_surge_text: '⚠ 魔物涌来！',
    crisis_frenzy_name: '狂暴之血', crisis_frenzy_text: '💢 敌人狂暴化！',
    crisis_meteor_name: '陨石天降', crisis_meteor_text: '☄ 陨石天降！快躲开！',
    crisis_darkness_name: '裂隙低语', crisis_darkness_text: '👁 裂隙在注视着你……',

    // ===== Daily Modifiers (01_data.js) =====
    daily_glass_name: '玻璃大炮', daily_glass_desc: '伤害 +50%，但 HP -40%',
    daily_rich_name: '金币雨', daily_rich_desc: '金币获取 ×2，但敌人 +20%',
    daily_swift_name: '疾风', daily_swift_desc: '移速 +30%，冲刺 CD -40%',
    daily_lethal_name: '致命节奏', daily_lethal_desc: '暴击率 +20%，暴伤 +100%',
    daily_tank_name: '钢铁之躯', daily_tank_desc: 'HP +60%，减伤 +20%，但伤害 -20%',
    daily_vampire_name: '吸血鬼', daily_vampire_desc: '击杀回 15HP，但每秒掉 1HP',

    // ===== Wave (07_update.js) =====
    wave_start: '第 {wave} 波 · 史莱姆来袭！',
    wave_clear: '✨ 清场! 第{wave}波击破 ✨',
    wave_clear_score: '+{score} 分  |  💰 奖励',
    wave_open_shop: '[P] 按 P 打开商店',
    wave_timeout: '时间到！强制清场',
    wave_boss: 'BOSS 史莱姆王！',

    // ===== Combat (02_elements.js, 05_champions.js, 07_update.js) =====
    fight_lv_up: '⭐ Lv.{level}!',
    fight_perfect_dodge: '完美闪避',
    fight_shield_block: '🛡 护盾抵挡！',
    fight_last_stand: '⭐ 绝境逢生！',
    fight_critical: '💥 会心一击!',
    fight_shield_break: '🪓 破盾!',
    fight_shatter: '💥 碎壳!',
    fight_staggered: '💫 眩晕!',
    fight_slow: '❄ 减速!',
    fight_root: '🔒 禁锢',
    fight_slow_aura: '💫 减速',
    fight_shield_regen: '🪨 盾再生',
    fight_heal: '+{hp} ♥',
    fight_elite_broken: '⚡ 精英击破!',
    fight_boss_kill: '💀 斩杀!',
    fight_combo_10: '⚡ 无双 ×{combo}',
    fight_combo_n: '🔥 ×{combo}',
    fight_snowball: '{elemName} ×{combo}!',
    fight_reaction_double: '{name} ×2',
    fight_reaction_combo: '⚡ {name} ×{combo}!',

    // ===== Champion Skill Float Text (05_champions.js) =====
    skilltxt_ahri_q: '🦊 灵魄突袭！',
    skilltxt_ahri_charm: '💕 魅惑',
    skilltxt_jinx_strafe: '💥 扫射！',
    skilltxt_jinx_trap: '💣 陷阱！',
    skilltxt_jinx_rocket: '🚀 死神飞弹！',
    skilltxt_vi_charge: '蓄力…',
    skilltxt_vi_punch: '💥 冲拳！',
    skilltxt_vi_shield: '🛡 护盾！',
    skilltxt_vi_ult: '👊💥 天霸横空烈轰！',
    skilltxt_vi_notarget: '无目标',
    skilltxt_yasuo_q: '🌪 斩钢闪',
    skilltxt_yasuo_e: '⚡ 踏前斩',
    skilltxt_yasuo_r: '🌪 狂风绝息斩！',
    skilltxt_lux_q: '✨ 光之束缚',
    skilltxt_lux_e: '💫 透光奇点',
    skilltxt_lux_r: '✨ 终极闪光！',
    skilltxt_lux_phase: '⚡ 相位打击!',
    skilltxt_ekko_e: '⏳ 相位俯冲',
    skilltxt_ekko_r: '⏳ 时空断裂！',

    // ===== Chest / Wave Rewards (08_gameflow.js, 02_elements.js) =====
    chest_appear: '宝箱出现了！选择一个开启',
    chest_golden: '🌟 奇遇!',
    chest_golden_drop: '🌟 奇遇宝箱!',
    chest_challenge_reward: '🎁 挑战奖励符文!',
    chest_weapon_lv: '{wp} Lv.{lv}！',
    chest_weapon_max: '武器已满级 +{gold} 💰',
    chest_switch_weapon: '切换武器 Lv.{lv}',
    chest_enchant: '🔥 附魔: {elem} (3波)',
    chest_heal: '+50 HP',
    chest_gold: '+{gold} 金币',
    chest_artifact_drop: '{icon} {qual}圣遗物!',
    chest_equip: '{icon} 装备 {set} {qual}',
    chest_replace: '{icon} 替换 {set} {qual}',
    chest_sell_old: '旧出售 +{gold}💰',
    chest_sell: '出售 {set} +{gold}💰',
    chest_artifact_pickup: '{icon} {qual}圣遗物!',

    // ===== Challenge (08_gameflow.js, 09_render.js) =====
    challenge_start: '⚠ 裂隙挑战！击败强化精英获取额外奖励',
    challenge_win: '🏆 裂隙征服！下波宝箱额外符文+奖励金币 +{gold}',
    challenge_active: '⚔ 挑战进行中…击杀精英获取奖励！',
    challenge_btn: '[T] 裂隙挑战 — 召唤精英·击杀得额外符文+金币',

    // ===== Portal (09_render.js) =====
    portal_enter: '[F] 进入第 {wave} 波',
    interact_chest: '[F] 开箱',
    interact_golden_chest: '🌟 [F] 奇遇宝箱',
    interact_chest_label: '{icon} {name}  💰{gold}',

    // ===== Guardian Angel / Zhonya (08_gameflow.js) =====
    ga_revive: '👼 守护天使！',
    stage_clear_skill_pts: '⭐ +{pts} 技能点!',

    // ===== Cave Transition (09_render.js) =====
    cave_title: '🔥 熔岩洞窟',
    cave_subtitle: '撸神 · Lava Cavern',
    cave_desc: '追随壁画上英雄们的足迹，你踏入虚空侵蚀的深处……',

    // ===== Loading Screen (09_render.js) =====
    load_skill_up: '⬆ 选择技能升级 ({points}点可用)',
    load_dmg: '伤害 +{dmg}%',
    load_press: '按 {num} 升级',
    load_auto: '升级后自动进入第 {wave} 波',
    load_skip: '按 空格/Space 跳过',
    load_noskip: '首次旅程不可跳过 · 用心感受',

    // ===== Cutscene (09_render.js) =====
    cutscene_continue: '按任意键继续…',
    cutscene_skip_opening: '按 空格 跳过开场',

    // ===== NPC (07_update.js, 09_render.js) =====
    npc_alice: '艾莉丝',

    // ===== Boss/Elite intros (01_data.js) =====
    boss_intro_1: '虚空的意志凝聚成形……',
    boss_intro_2: '裂隙深处，一个巨大的影子站了起来。',
    boss_intro_3: '空气中的魔力突然凝固——有什么东西来了。',
    elite_intro_1: '一个与众不同的敌人出现了……它的身上刻着异界的符文。',
    elite_intro_2: '这只魔物被虚空强化过——小心它的特殊能力。',

    // ===== Player Buff Display (09_render.js) =====
    buff_shield_hp: '🛡 {hp}',
    buff_shield_guard: '🛡 守护',
    buff_slow: '❄ 减速 {time}s',

    // ===== Misc =====
    misc_minutes: '分钟',
    misc_danger: '危',
    misc_story_seen: '首次旅程不可跳过 · 用心感受',
    misc_phase_strike: '⚡ 相位打击!',
    misc_kill_streak_prefix: '🔥 ×',
    misc_kill_streak_10: '⚡ 无双 ×',

    // ===== NPC dialogue speakers =====
    speaker_narrator: '旁白',
    speaker_paimon: '派蒙',
    speaker_alice: '艾莉丝',
    speaker_lumine: '露米',
    speaker_unknown: '???',
  },

  // ================================================================
  // ENGLISH
  // ================================================================
  en: {
    // ===== HUD =====
    hud_hp: '❤ HP',
    hud_energy: '✦ Element Power',
    hud_energy_ready: ' · R Ready!',
    hud_lv_exp: '⭐ Lv.{level}  EXP',
    hud_upgrades: 'Upgrades ',
    hud_waveinfo: 'Wave {wave}/{maxWave} · Kills {kills} · {stage}{crisis} · {remaining} Left',
    hud_waveinfo_gold_weapon: '💰 {gold}　{weapon}',
    hud_combo: 'Combo ×{combo}',
    hud_wave_banner: 'Wave {wave} Incoming!',
    hud_muted: 'M Muted',
    hud_scene_grass: '🌿 Lu Shen · Where Winds Rise',
    hud_scene_cave: '🔥 Lava Cavern',
    hud_weapon_sword: '⚔ Sword',
    hud_weapon_bow: '🏹 Bow',
    hud_weapon_orb: 'Orb',
    hud_weapon_fishbones: 'Fishbones',
    hud_weapon_gauntlet: 'Gauntlet',
    hud_weapon_katana: 'Katana',
    hud_weapon_staff: 'Staff',
    hud_weapon_clockblade: 'Clockblade',

    // ===== Menu =====
    menu_title: 'Lu Shen',
    menu_subtitle: '· LOL × Genshin · Open World Action Roguelike ·',
    menu_start: '— Click Anywhere to Begin —',
    menu_version: 'v3.0 · Lu Shen · Where Winds Rise — Three Chapters',
    menu_stage_unlock: 'Clear {stage} to Unlock',
    menu_daily_btn: '📅 Daily Challenge',
    menu_skill_tree_btn: '⭐ Skill Tree',
    menu_skill_tree_points: '{points} pts',
    menu_career: 'Career: {kills} Kills | Best Wave {wave} | {time}',
    menu_instructions: [
      'WASD Move　　Shift Dodge (i-frames)　　Mouse / J Attack',
      'Q / E Skills (cooldown)　　R Ultimate (needs 100 Energy)',
      'F Interact: Chest / Portal　　P Pause + Shop　　Tab Switch Tab',
      'Elemental Reactions + Roguelike Runes + Skill Points + 6 Heroes',
      '← Bottom-left: Volume / SFX / Language Settings'
    ],

    // ===== Settings =====
    settings_title: '⚙ Settings',
    settings_volume: 'Volume',
    settings_sfx: 'SFX',
    settings_shake: 'Shake',
    settings_lang: 'Language',
    settings_auto: 'Auto-saved',
    settings_on: 'ON',
    settings_off: 'OFF',

    // ===== Pause =====
    pause_title: '⏸ Paused',
    pause_info: 'P to Resume  💰 Gold: {gold}  Tab to Switch  B for Menu',
    pause_tab_shop: '🏪 Shop',
    pause_tab_artifacts: '💠 Artifacts',

    // ===== Stats Panel =====
    stats_title: '📊 Stats',
    stats_atk: '⚔ ATK: x{val}',
    stats_skill: '✦ Skill: x{val}',
    stats_crit: '◎ Crit: {rate}% / {mult}x',
    stats_hp: '❤ HP: {hp}/{maxHp}',
    stats_guard: '🛡 Guard: {val}%',
    stats_energy: '⚡ Energy: {val}',
    stats_gold: '💰 Gold Mult: x{val}',
    stats_speed: '➤ Speed: x{val}',
    stats_cd: '⏱ E CD: {val}s',
    stats_dash: '↯ Dash CD: {val}s',
    stats_vamp: '🩸 Omnivamp: {val}%',
    stats_find: '💎 Find: +{val}%',
    stats_weapon: '🗡 Weapon: {name} Lv.{lv}',
    stats_weapon_ahri: 'Orb',
    stats_weapon_jinx: 'Fishbones',
    stats_weapon_vi: 'Gauntlet',
    stats_weapon_yasuo: 'Katana',
    stats_weapon_lux: 'Staff',
    stats_weapon_ekko: 'Clockblade',

    // ===== Shop Tab =====
    shop_refresh: 'R to Refresh ({cost}💰)',
    shop_taken: 'Upgrades: ',
    shop_title: '🏪 Shop (Press 1-6 to Buy)',
    shop_bought: 'Owned',

    // ===== Artifact Tab =====
    art_title: '💠 Artifacts',
    art_empty: 'Empty',
    art_set_active: '✦ Active Set Bonuses',
    art_set_none: 'No active set bonuses (need 2 of same set)',
    art_set_list: 'All Sets: ',

    // ===== Game Over =====
    over_win: 'Rift Sealed!',
    over_lose: 'The Traveler Has Fallen...',
    over_hint_early: 'The rift is overwhelming... Try again.',
    over_hint_mid: 'The heroes\' echoes live within you — don\'t give up.',
    over_hint_late: 'You\'ve come so far. Just a little more...',
    over_score: 'Final Score',
    over_kills: '{kills} Kills · Wave {wave} · {time}s',
    over_restart: 'R Restart  C Change Hero  B Main Menu',
    over_daily_tag: '📅 Daily Challenge · {name}',
    over_lb_title: '🏆 Today\'s Leaderboard',

    // ===== Champ Select =====
    champ_title: 'Choose Your Champion',
    champ_subtitle: '{name} has received powers from another world...',
    champ_weapon_prefix: 'Weapon: ',
    champ_locked: 'Clear {stage} to Unlock',
    champ_selected: '✓ Selected',
    champ_click: 'Click to Select',
    champ_start_hint: 'Select a hero, then click to begin',

    // ===== Skill Tree Panel =====
    tree_title: '⭐ Skill Tree',
    tree_points: 'Available Points: {points}  (1-1=1pt  1-2=2pts  1-3=3pts)',
    tree_buy: 'Click to Buy {cost}pt',
    tree_need: 'Need {cost}pt',
    tree_maxed: 'MAX',
    tree_close: '✕ Close',
    tree_root: 'Traveler\'s Power',

    // ===== Stages =====
    stage_1_1_name: 'Rift Awakening',
    stage_1_1_full: '1-1 Rift Awakening',
    stage_1_1_desc: 'Plains · Awakening',
    stage_1_2_name: 'Forgotten Tower',
    stage_1_2_full: '1-2 Forgotten Tower',
    stage_1_2_desc: 'Cavern · Truth',
    stage_1_3_name: 'Millennium Promise',
    stage_1_3_full: '1-3 Millennium Promise',
    stage_1_3_desc: 'Tower Top · Decision',
    stage_1_4_name: '???',
    stage_1_4_full: '1-4 ???',
    stage_1_4_desc: 'To Be Continued',

    // ===== Shop Items =====
    shopitem_atk_name: 'Legend Sword', shopitem_atk_desc: 'ATK ×1.7',
    shopitem_cd_name: 'Gale Codex', shopitem_cd_desc: 'E Cooldown -35%',
    shopitem_hp_name: 'Vitality Charm', shopitem_hp_desc: 'Max HP +70',
    shopitem_crit_name: 'Crit Stone', shopitem_crit_desc: 'Crit Rate +20%',
    shopitem_skill_name: 'Element Crystal', shopitem_skill_desc: 'Skill DMG +60%',
    shopitem_guard_name: 'Guard Scroll', shopitem_guard_desc: 'Damage Taken -30%',
    shopitem_doransword_name: 'Doran\'s Blade', shopitem_doransword_desc: 'ATK +18%',
    shopitem_longsword_name: 'Long Sword', shopitem_longsword_desc: 'ATK +10%',
    shopitem_ampbook_name: 'Amplifying Tome', shopitem_ampbook_desc: 'Skill DMG +15%',
    shopitem_rubycrystal_name: 'Ruby Crystal', shopitem_rubycrystal_desc: 'Max HP +25',
    shopitem_clotharmor_name: 'Cloth Armor', shopitem_clotharmor_desc: 'Guard +12%',
    shopitem_boots_name: 'Boots of Speed', shopitem_boots_desc: 'Move Speed +10%',
    shopitem_dagger_name: 'Dagger', shopitem_dagger_desc: 'Attack Speed +12%',
    shopitem_faerie_name: 'Faerie Charm', shopitem_faerie_desc: 'Regen 0.6 HP/s',
    shopitem_ie_name: 'Infinity Edge', shopitem_ie_desc: 'Crit+35% CritDMG+120%',
    shopitem_lw_name: 'Lord Dominik\'s', shopitem_lw_desc: 'Ignore 35% Enemy Armor',
    shopitem_zerker_name: 'Berserker Greaves', shopitem_zerker_desc: 'Attack Speed +30%',
    shopitem_ga_name: 'Guardian Angel', shopitem_ga_desc: 'Revive at 60% HP (once)',
    shopitem_zhg_name: 'Zhonya\'s Hourglass', shopitem_zhg_desc: 'Pause press 0: invuln 2.5s (once)',
    shopitem_sunder_name: 'Sunderer', shopitem_sunder_desc: 'AA deals 6% current HP + kill heals 12HP',
    shopitem_bc_name: 'Black Cleaver', shopitem_bc_desc: 'AA shreds 12% armor, stacks 3x',
    shopitem_shadow_name: 'Shadowflame', shopitem_shadow_desc: '+50% DMG to enemies <45% HP',
    shopitem_dcap_name: 'Rabadon\'s Deathcap', shopitem_dcap_desc: 'Skill DMG +70%',
    shopitem_luden_name: 'Luden\'s Companion', shopitem_luden_desc: 'Skill hits chain lightning 4 targets',
    shopitem_kraken_name: 'Kraken Slayer', shopitem_kraken_desc: 'Every 3rd AA deals 40 true damage',
    shopitem_storm_name: 'Stormrazor', shopitem_storm_desc: 'AA 25% chance slow 50% for 2.5s',
    shopitem_ds_name: 'Divine Sunderer', shopitem_ds_desc: 'AA deals 8% max HP damage',
    shopitem_sterak_name: 'Sterak\'s Gage', shopitem_sterak_desc: 'HP<35% gain 50%HP shield, 50s CD',
    shopitem_vamp_name: 'Vampiric Scepter', shopitem_vamp_desc: 'Omnivamp +12%',
    shopitem_bt_name: 'Bloodthirster', shopitem_bt_desc: 'Omnivamp +18% ATK+10%',
    shopitem_gunblade_name: 'Hextech Gunblade', shopitem_gunblade_desc: 'Omnivamp +15% Skill+15%',
    shopitem_ravenous_name: 'Ravenous Hydra', shopitem_ravenous_desc: 'Omnivamp +12% AA cleave',
    shopitem_luck_name: 'Lucky Coin', shopitem_luck_desc: 'Artifact Find +20%',
    shopitem_goldring_name: 'Greed Ring', shopitem_goldring_desc: 'Gold Gain +35%',
    shopitem_magfinder_name: 'Magic Find Charm', shopitem_magfinder_desc: 'Find +30% Gold +20%',
    shopitem_artifact_name: 'Artifact Casket', shopitem_artifact_desc: 'Random Purple Artifact',
    shopitem_shoprefreshed: 'Shop Refreshed!',
    shopitem_buy: 'Bought: {name}',

    // ===== Upgrades =====
    upg_atk_name: 'Conqueror', upg_atk_desc: 'AA Damage +40%',
    upg_skill_name: 'Arcane Comet', upg_skill_desc: 'Skill & Reaction DMG +35%',
    upg_cd_name: 'Transcendence', upg_cd_desc: 'Skill Cooldown -30%',
    upg_speed_name: 'Celerity', upg_speed_desc: 'Move Speed +20%',
    upg_dash_name: 'Nimbus Cloak', upg_dash_desc: 'Dash Cooldown -35%',
    upg_hp_name: 'Overgrowth', upg_hp_desc: 'Max HP +40',
    upg_regen_name: 'Revitalize', upg_regen_desc: 'Regen 1.5 HP/s',
    upg_leech_name: 'Taste of Blood', upg_leech_desc: 'Kill Heals 10 HP',
    upg_crit_name: 'Legend: Alacrity', upg_crit_desc: 'Crit Rate +12%',
    upg_critd_name: 'Coup de Grace', upg_critd_desc: 'Crit Damage +70%',
    upg_energy_name: 'Manaflow Band', upg_energy_desc: 'Energy Gain +50%',
    upg_magnet_name: 'Future Market', upg_magnet_desc: 'Pickup Range +80%',
    upg_qi_name: 'Press the Attack', upg_qi_desc: 'AA 55% chance sword qi',
    upg_greed_name: 'Greed Hunter', upg_greed_desc: 'Gold +70%, Pickup +40%',
    upg_chain_name: 'Electrocute', upg_chain_desc: 'Reactions chain 3 extra targets',
    upg_echo_name: 'Phase Rush', upg_echo_desc: 'Skill hits echo 60% DMG after 0.3s',
    upg_fury_name: 'Lethal Tempo', upg_fury_desc: 'HP<40%: DMG +70%',
    upg_frost_name: 'Glacial Augment', upg_frost_desc: 'AA applies Cryo (slow 2.5s)',
    upg_barrier_name: 'Guardian', upg_barrier_desc: 'Every 12s gain 1-hit shield',
    upg_laststand_name: 'Last Stand', upg_laststand_desc: 'Lethal damage leaves 1 HP (once/game)',
    upg_treasure_name: 'Treasure Hunter', upg_treasure_desc: 'Artifact Find +30%',
    upg_lucky_name: 'Lucky Star', upg_lucky_desc: 'Gold Gain +30%',
    upg_hoarder_name: 'Hoarder', upg_hoarder_desc: 'Find +25% Gold +25%',
    upg_midas_name: 'Midas Touch', upg_midas_desc: 'Gold +60% Find +20%',

    // ===== Artifact Slots =====
    artslot_flower: 'Flower of Life',
    artslot_plume: 'Plume of Death',
    artslot_sands: 'Sands of Eon',
    artslot_goblet: 'Goblet of Eonothem',
    artslot_circlet: 'Circlet of Logos',
    artqual_green: '★★',
    artqual_blue: '★★★',
    artqual_purple: '★★★★',
    artstat_hp: 'HP',
    artstat_atk: 'ATK',
    artstat_hp_pct: 'HP%',
    artstat_atk_pct: 'ATK%',
    artstat_energy_pct: 'Energy Regen%',
    artstat_elem_pct: 'Element DMG%',
    artstat_crit_pct: 'Crit Rate%',
    artstat_critd_pct: 'Crit DMG%',

    // ===== Artifact Sets =====
    artset_gladiator_name: 'Gladiator', artset_gladiator_bonus: 'ATK +18%',
    artset_wanderer_name: 'Wanderer\'s Troupe', artset_wanderer_bonus: 'Reaction DMG +25%',
    artset_blizzard_name: 'Blizzard Strayer', artset_blizzard_bonus: 'Crit Rate +12%',
    artset_maiden_name: 'Maiden Beloved', artset_maiden_bonus: 'Omnivamp +12%',
    artset_emblem_name: 'Emblem of Severed Fate', artset_emblem_bonus: 'Energy Regen +40%',
    artset_activated: '{icon} Set Activated: {name}!',

    // ===== Skill Tree Nodes =====
    sknode_root: 'Traveler\'s Power', sknode_root_desc: 'Root',
    sknode_hp: 'Vitality', sknode_hp_desc: 'HP +8',
    sknode_atk: 'Weapon Mastery', sknode_atk_desc: 'ATK +4%',
    sknode_spd: 'Fleet Foot', sknode_spd_desc: 'Move Speed +3%',
    sknode_skill: 'Element Resonance', sknode_skill_desc: 'Skill DMG +5%',
    sknode_crit: 'Keen Eye', sknode_crit_desc: 'Crit Rate +2%',
    sknode_pickup: 'Magnetic Field', sknode_pickup_desc: 'Pickup Range +8%',
    sknode_hp2: 'Iron Body', sknode_hp2_desc: 'HP +15',
    sknode_omnivamp: 'Bloodlust', sknode_omnivamp_desc: 'Omnivamp +2%',
    sknode_energy: 'Element Flow', sknode_energy_desc: 'Energy Gain +6%',
    sknode_critd: 'Devastating Strike', sknode_critd_desc: 'Crit DMG +15%',
    sknode_cd: 'Perpetual Core', sknode_cd_desc: 'Cooldown -5%',

    // ===== Heroes =====
    hero_ahri_name: 'Ahri', hero_ahri_desc: 'Nine-Tailed Fox · Charm & Mobility',
    hero_jinx_name: 'Jinx', hero_jinx_desc: 'Loose Cannon · Ranged Firepower',
    hero_vi_name: 'Vi', hero_vi_desc: 'Piltover Enforcer · Heavy Fists',
    hero_yasuo_name: 'Yasuo', hero_yasuo_desc: 'Unforgiven · Storm Swordsman',
    hero_lux_name: 'Lux', hero_lux_desc: 'Lady of Luminosity · Light Magic',
    hero_ekko_name: 'Ekko', hero_ekko_desc: 'Boy Who Shattered Time · Temporal Rewind',

    // Champion skill names
    skill_ahri_q: 'Orb of Deception', skill_ahri_q_desc: 'Boomerang Orb',
    skill_ahri_e: 'Charm', skill_ahri_e_desc: 'Cone Charm',
    skill_ahri_r: 'Spirit Rush', skill_ahri_r_desc: '5 Dashes + Missiles',
    skill_jinx_q: 'Switcheroo!', skill_jinx_q_desc: '6 Rocket Barrage',
    skill_jinx_e: 'Flame Chompers!', skill_jinx_e_desc: '3 Traps · Root',
    skill_jinx_r: 'Super Mega Death Rocket!', skill_jinx_r_desc: 'Giant Rocket · Execute',
    skill_vi_q: 'Vault Breaker', skill_vi_q_desc: 'Charged Punch',
    skill_vi_e: 'Blast Shield', skill_vi_e_desc: 'HP Shield',
    skill_vi_r: 'Assault & Battery', skill_vi_r_desc: 'Lock-on Dash · Splash',
    skill_yasuo_q: 'Steel Tempest', skill_yasuo_q_desc: 'Linear Slash',
    skill_yasuo_e: 'Sweeping Blade', skill_yasuo_e_desc: 'Dash Through · Mark',
    skill_yasuo_r: 'Last Breath', skill_yasuo_r_desc: 'Teleport to Marked · AOE',
    skill_lux_q: 'Light Binding', skill_lux_q_desc: 'Twin Orbs · Root',
    skill_lux_e: 'Lucent Singularity', skill_lux_e_desc: 'Light Zone · Slow',
    skill_lux_r: 'Final Spark', skill_lux_r_desc: 'Full-Screen Laser',
    skill_ekko_q: 'Timewinder', skill_ekko_q_desc: 'Boomerang Device · Electro',
    skill_ekko_e: 'Phase Dive', skill_ekko_e_desc: 'Dash + Empowered AA',
    skill_ekko_r: 'Chronobreak', skill_ekko_r_desc: 'Rewind · AOE + Heal',
    skill_cd_cd: 'CD {val}s',
    skill_cd_energy: '100 Energy',

    // ===== Elements =====
    elem_pyro: 'Pyro', elem_hydro: 'Hydro', elem_anemo: 'Anemo', elem_electro: 'Electro', elem_cryo: 'Cryo', elem_king: 'King',
    react_vaporize: 'Vaporize', react_overload: 'Overload', react_electro_charged: 'Electro-Charged', react_swirl: 'Swirl',
    enchanted: '{elem} Enchant {remaining}w',

    // ===== Affixes =====
    affix_burn_name: 'Burning', affix_burn_desc: 'Melee aura damage',
    affix_death_name: 'Deathrattle', affix_death_desc: 'Explodes on death',
    affix_iron_name: 'Iron Wall', affix_iron_desc: 'Frontal -60% damage',
    affix_charge_name: 'Charged', affix_charge_desc: 'Attacks deal bonus elemental',
    affix_vamp_name: 'Vampiric', affix_vamp_desc: 'Attacks heal HP',
    affix_swift_name: 'Swift', affix_swift_desc: 'Move Speed +40%',
    affix_link_name: 'Linked', affix_link_desc: 'Shares damage with nearby enemies',
    affix_frenzy_name: 'Frenzy', affix_frenzy_desc: 'HP<30%: double damage',

    // ===== Crisis Events =====
    crisis_surge_name: 'Monster Surge!', crisis_surge_text: '⚠ Monster Surge!',
    crisis_frenzy_name: 'Blood Frenzy', crisis_frenzy_text: '💢 Enemies Frenzied!',
    crisis_meteor_name: 'Meteor Shower', crisis_meteor_text: '☄ Meteor Shower! Run!',
    crisis_darkness_name: 'Rift Whispers', crisis_darkness_text: '👁 The Rift is watching...',

    // ===== Daily Modifiers =====
    daily_glass_name: 'Glass Cannon', daily_glass_desc: 'DMG +50%, HP -40%',
    daily_rich_name: 'Gold Rain', daily_rich_desc: 'Gold ×2, Enemies +20%',
    daily_swift_name: 'Gale', daily_swift_desc: 'Speed +30%, Dash CD -40%',
    daily_lethal_name: 'Lethal Tempo', daily_lethal_desc: 'Crit +20%, CritDMG +100%',
    daily_tank_name: 'Iron Body', daily_tank_desc: 'HP +60%, Guard +20%, DMG -20%',
    daily_vampire_name: 'Vampire', daily_vampire_desc: 'Kill heals 15HP, drain 1HP/s',

    // ===== Wave =====
    wave_start: 'Wave {wave} · Slimes Incoming!',
    wave_clear: '✨ Clear! Wave {wave} Defeated ✨',
    wave_clear_score: '+{score} pts  |  💰 Bonus',
    wave_open_shop: '[P] Press P for Shop',
    wave_timeout: 'Time\'s up! Force Clear',
    wave_boss: 'BOSS Slime King!',

    // ===== Combat =====
    fight_lv_up: '⭐ Lv.{level}!',
    fight_perfect_dodge: 'Perfect Dodge!',
    fight_shield_block: '🛡 Blocked!',
    fight_last_stand: '⭐ Last Stand!',
    fight_critical: '💥 Critical Hit!',
    fight_shield_break: '🪓 Shield Break!',
    fight_shatter: '💥 Shatter!',
    fight_staggered: '💫 Stunned!',
    fight_slow: '❄ Slowed!',
    fight_root: '🔒 Rooted',
    fight_slow_aura: '💫 Slow',
    fight_shield_regen: '🪨 Shield Regen',
    fight_heal: '+{hp} ♥',
    fight_elite_broken: '⚡ Elite Slain!',
    fight_boss_kill: '💀 Executed!',
    fight_combo_10: '⚡ Unstoppable ×{combo}',
    fight_combo_n: '🔥 ×{combo}',
    fight_snowball: '{elemName} ×{combo}!',
    fight_reaction_double: '{name} ×2',
    fight_reaction_combo: '⚡ {name} ×{combo}!',

    // ===== Champion Skill Float Text =====
    skilltxt_ahri_q: '🦊 Spirit Rush!',
    skilltxt_ahri_charm: '💕 Charmed',
    skilltxt_jinx_strafe: '💥 Strafe!',
    skilltxt_jinx_trap: '💣 Traps!',
    skilltxt_jinx_rocket: '🚀 Death Rocket!',
    skilltxt_vi_charge: 'Charging...',
    skilltxt_vi_punch: '💥 Vault Breaker!',
    skilltxt_vi_shield: '🛡 Shield!',
    skilltxt_vi_ult: '👊💥 Assault & Battery!',
    skilltxt_vi_notarget: 'No Target',
    skilltxt_yasuo_q: '🌪 Steel Tempest',
    skilltxt_yasuo_e: '⚡ Sweeping Blade',
    skilltxt_yasuo_r: '🌪 Last Breath!',
    skilltxt_lux_q: '✨ Light Binding',
    skilltxt_lux_e: '💫 Lucent Singularity',
    skilltxt_lux_r: '✨ Final Spark!',
    skilltxt_lux_phase: '⚡ Phase Strike!',
    skilltxt_ekko_e: '⏳ Phase Dive',
    skilltxt_ekko_r: '⏳ Chronobreak!',

    // ===== Chest / Wave Rewards =====
    chest_appear: 'Chests appeared! Choose one to open',
    chest_golden: '🌟 Jackpot!',
    chest_golden_drop: '🌟 Golden Chest!',
    chest_challenge_reward: '🎁 Challenge Bonus Rune!',
    chest_weapon_lv: '{wp} Lv.{lv}!',
    chest_weapon_max: 'Weapon Maxed +{gold} 💰',
    chest_switch_weapon: 'Switch Weapon Lv.{lv}',
    chest_enchant: '🔥 Enchant: {elem} (3 waves)',
    chest_heal: '+50 HP',
    chest_gold: '+{gold} Gold',
    chest_artifact_drop: '{icon} {qual} Artifact!',
    chest_equip: '{icon} Equip {set} {qual}',
    chest_replace: '{icon} Replace {set} {qual}',
    chest_sell_old: 'Old sold +{gold}💰',
    chest_sell: 'Sold {set} +{gold}💰',
    chest_artifact_pickup: '{icon} {qual} Artifact!',

    // ===== Challenge =====
    challenge_start: '⚠ Rift Challenge! Defeat the elite for bonus rewards',
    challenge_win: '🏆 Rift Conquered! Extra rune next wave +{gold} gold',
    challenge_active: '⚔ Challenge in progress... Kill the elite!',
    challenge_btn: '[T] Rift Challenge — Summon elite for extra rune+gold',

    // ===== Portal =====
    portal_enter: '[F] Enter Wave {wave}',
    interact_chest: '[F] Open',
    interact_golden_chest: '🌟 [F] Golden Chest',
    interact_chest_label: '{icon} {name}  💰{gold}',

    // ===== Guardian Angel / Zhonya =====
    ga_revive: '👼 Guardian Angel!',
    stage_clear_skill_pts: '⭐ +{pts} Skill Point(s)!',

    // ===== Cave Transition =====
    cave_title: '🔥 Lava Cavern',
    cave_subtitle: 'Lu Shen · Lava Cavern',
    cave_desc: 'Following the footsteps of heroes on the murals, you descend into the void-corrupted depths...',

    // ===== Loading Screen =====
    load_skill_up: '⬆ Choose Skill Upgrade ({points} pts)',
    load_dmg: 'DMG +{dmg}%',
    load_press: 'Press {num} to Upgrade',
    load_auto: 'Auto-start Wave {wave} after upgrade',
    load_skip: 'Press Space to Skip',
    load_noskip: 'First journey cannot be skipped · Experience the story',

    // ===== Cutscene =====
    cutscene_continue: 'Press any key to continue...',
    cutscene_skip_opening: 'Press Space to skip opening',

    // ===== NPC =====
    npc_alice: 'Alice',

    // ===== Boss/Elite intros =====
    boss_intro_1: 'The will of the Void takes form...',
    boss_intro_2: 'From deep within the rift, a massive shadow rises.',
    boss_intro_3: 'The magic in the air freezes — something is coming.',
    elite_intro_1: 'A different kind of enemy appears... its body is etched with runes from another world.',
    elite_intro_2: 'This creature has been enhanced by the Void — beware its special abilities.',

    // ===== Player Buff Display =====
    buff_shield_hp: '🛡 {hp}',
    buff_shield_guard: '🛡 Guard',
    buff_slow: '❄ Slowed {time}s',

    // ===== Misc =====
    misc_minutes: 'min',
    misc_danger: '!!',
    misc_story_seen: 'First journey cannot be skipped · Experience the story',
    misc_phase_strike: '⚡ Phase Strike!',
    misc_kill_streak_prefix: '🔥 ×',
    misc_kill_streak_10: '⚡ Unstoppable ×',

    // ===== NPC dialogue speakers =====
    speaker_narrator: 'Narrator',
    speaker_paimon: 'Paimon',
    speaker_alice: 'Alice',
    speaker_lumine: 'Lumine',
    speaker_unknown: '???',
  }
};
