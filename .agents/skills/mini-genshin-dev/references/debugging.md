# 调试技巧与常见问题

## 核心诊断工具

### 括号深度检查（最重要！）

绿屏/白屏的第一排查手段：

```js
let d = 0;
for (const ch of js) { if (ch === '{') d++; if (ch === '}') d--; }
console.log('括号深度:', d); // 必须为 0
```

### 崩溃追踪

代码内置了崩溃诊断系统（`00_core.js`）：

```js
window.__trace  // 最近 20 个被调用的函数（TRACE() 标记的）
// 崩溃时错误信息会显示在浏览器标题栏
```

### 调试 API

浏览器控制台：

```js
window.__game.state         // 游戏状态
window.__game.wave          // 当前波次
window.__game.playerHp      // 玩家血量
window.__game.stats         // 玩家属性对象
window.__game.offer()       // 手动触发宝箱
window.__game.take(0)       // 选第 0 个宝箱
window.__game.addEnergy(100) // 满能量
```

## 常见问题排查

### 绿屏 / 白屏（最常见）

**原因**：
1. **括号不闭合**（99% 的情况）— 运行括号深度检查
2. **可选链语法 `?.`** — 搜索 `?.` 替换为 `obj && obj.prop`
3. **未定义变量引用** — 检查新变量是否在正确模块中声明

**排查流程**：
1. 运行 `python build.py`，检查构建输出中的括号深度
2. 搜索 `?.`：`grep -r '\?\.' src/`
3. 浏览器控制台查看错误信息 + `window.__trace`

### 语法错误但 node --check 正常

**原因**：`new Function(code)` 分段测试会误报。

**解决**：使用 `node --check` 检查完整合并后的 JS，不要用 `new Function`。

### 括号深度 ≠ 0 但构建无警告

**原因**：正则或字符串中的花括号。

**解决**：逐个注释掉怀疑的代码块，重新构建，二分法定位。

### 游戏功能不生效

1. 确认 `state === 'play'` 时功能才激活
2. 检查是否正确调用了对应的更新函数
3. 检查是否被 hitstop/无敌帧等状态阻塞

### 性能问题

1. **粒子数爆炸** — 检查特效是否设置了正确的 life/回收逻辑
2. **敌人过多** — 检查同时在场上限 `6 + wave` 是否正确执行
3. **Canvas 重绘过多** — DPR 上限 2×，检查 resize 逻辑
4. **dt 异常** — dt 上限 0.05s（20FPS 保底），如果持续达到上限说明真实帧率过低

## 服务器问题

### Python HTTP Server 出现 ERR_EMPTY_RESPONSE

IAB 环境中 Python 服务器可能不稳定。替代方案：
- 使用 `server.py`（基于 socket 的自定义服务器）
- 直接用浏览器打开 `mini-genshin.html`（file:// 协议）

### 端口被占用

修改 `server.py` 中的 `PORT = 9878` 为其他端口。

## 修改验证 Checklist

每次改动后：

- [ ] `python build.py` 构建成功，括号深度 = 0
- [ ] 搜索无 `?.` 可选链语法
- [ ] 浏览器打开，`window.__game !== undefined`
- [ ] 核心功能快速测试：开始游戏 → WASD 移动 → 普攻 → E 技能 → Q 大招 → 击杀敌人
- [ ] P 暂停 / 商店正常
- [ ] 波间宝箱 F 交互正常
- [ ] 游戏结束结算正常
