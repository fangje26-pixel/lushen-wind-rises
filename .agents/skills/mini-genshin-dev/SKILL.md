---
name: mini-genshin-dev
description: >
  Develop and extend the "撸神·风起之地" single-file HTML5 Canvas action roguelike game.
  Use whenever working on this game project, adding features, fixing bugs, or creating similar
  HTML5 Canvas games. Covers the modular source → build pipeline, game design patterns
  (elemental reactions, roguelike upgrades, wave systems, shop mechanics), debugging techniques,
  and competitive research insights. Also triggers on mentions of "mini-genshin", "小原神",
  "撸神", HTML5 game development, Canvas 2D game, or single-file browser games.
---

# 撸神·风起之地 — 开发 Skill

单文件 HTML5 Canvas 动作 Roguelike 游戏开发指南。

## 快速概览

- **游戏类型**：俯视角动作 Roguelike / Survivors-like
- **技术栈**：纯 HTML/CSS/JS，零依赖，Canvas 2D 渲染
- **文件**：12 个 JS 源模块（`src/00-11_*.js`）→ `build.py` 合并 → 单文件 `mini-genshin.html`
- **本地运行**：`python server.py` → 浏览器打开 `http://127.0.0.1:9878/`
- **世界大小**：2600×1900 px，相机跟随玩家

## 开发工作流

### 1. 修改代码

所有游戏逻辑在 `src/` 目录的 JS 模块中，按编号顺序加载：

| 文件 | 职责 |
|------|------|
| `00_core.js` | Canvas、常量、工具函数、输入、设置、音频 |
| `01_data.js` | 状态管理、升级池、商店、词缀、关卡数据 |
| `02_elements.js` | 波间宝箱、传送门、元素反应、伤害计算 |
| `03_player.js` | 玩家对象、英雄属性、武器进化 |
| `04_world.js` | 世界装饰、场景初始化、洞窟系统 |
| `05_champions.js` | 英雄技能实现（阿狸、金克斯、蔚、亚索、拉克丝） |
| `06_enemies.js` | 敌人类型、生成、AI、精英词缀、击杀 |
| `07_update.js` | 主更新循环（物理、碰撞、AI、特效） |
| `08_gameflow.js` | 游戏流程（startGame、gameOver、交互、宝箱） |
| `09_render.js` | 所有 Canvas 绘制函数 |
| `10_ui.js` | HUD、菜单、暂停商店、结算界面 |
| `11_main.js` | 主循环、调试 API |

### 2. 构建

```bash
python build.py
```

构建脚本验证：
- 括号深度检查（`{` vs `}`，深度必须为 0）
- 输出 `mini-genshin.html` 的单文件大小

**每次改动后必须验证**：
```js
// 括号深度
let d = 0; for (const ch of js) { if (ch === '{') d++; if (ch === '}') d--; }
// 浏览器验证
window.__game !== undefined
```

### 3. 测试

```bash
python server.py  # 启动服务器在端口 9878
# 浏览器打开 http://127.0.0.1:9878/
```

调试 API（浏览器控制台）：
```js
window.__game           // 只读状态快照
window.__game.offer()   // 手动触发宝箱选择
window.__game.take(0)   // 选择第 0 个宝箱
window.__game.addEnergy(100) // 满能量
window.__trace          // 最近 20 个函数调用追踪
```

### 4. 部署分享

三种方案（详见 README.md）：
- **CloudBase 静态托管**（推荐，国内访问快）
- **GitHub Pages**（免费）
- **Netlify Drop**（最快，拖拽上线）

## 代码约定

### 必须遵守

- **禁止 `?.` 可选链语法** — IAB 兼容性，全部写成 `obj && obj.prop` 传统形式
- **括号深度必须为 0** — 最常见绿屏/崩溃原因
- **变量全部全局声明**（`let` 在模块顶层）— 模块间通过全局变量通信，不使用 import/export
- **`node --check` 优先于 `new Function`** — 后者分段测试会误报

### 全局状态变量

核心状态变量在 `01_data.js` 和 `00_core.js` 顶部声明：
- `state`：`'menu' | 'play' | 'pause' | 'over'`
- `wave`：当前波次
- `slimes[]`、`particles[]`、`texts[]`、`pickups[]` 等实体数组
- `player`：全局单例玩家对象
- `cam`：`{x, y}` 相机偏移

### 添加新功能

1. 确定功能属于哪个模块（参考上表）
2. 在对应 `src/0X_*.js` 文件中添加代码
3. 如果需要新全局变量，声明在 `01_data.js`
4. 如果需要新 UI，绘制函数放 `09_render.js` 或 `10_ui.js`
5. 运行 `python build.py` 构建
6. 在浏览器中验证 `window.__game !== undefined`

## 参考文档

以下文档按需读取，不要一次性全部加载：

- **项目架构深度**：需要理解模块职责、构建系统、数据流时 → `references/architecture.md`
- **游戏设计模式**：需要理解或扩展元素反应、肉鸽升级、波次系统、商店等 → `references/gdd-summary.md`
- **调试排查**：遇到绿屏、崩溃、语法错误、性能问题 → `references/debugging.md`
- **竞品研究**：需要设计新机制、优化成长曲线、差异化定位 → `references/research-insights.md`
