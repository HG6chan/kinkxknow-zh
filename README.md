<div align="center">

<img src="images/kinkxknow.png" width="360" alt="KinkXKnow">

# KINK X KNOW · 中文版

**72 题原型测评 · 11 种角色原型 · 41 类 839 条偏好清单 · 双人对比 · 纯前端 · 可离线**

[English README](README.en.md) · [上游原版](https://github.com/dkconnect/kinkxknow)

</div>

> **非官方中文衍生版**：本项目基于 [dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow)（作者 Dibyanshu Kumar「Lucifer」）汉化与扩展，非原作者发布；机制与条目参考了 [sm-contract](https://github.com/SCLeoX/sm-contract) 与 [kinklist](https://github.com/adhesivecheese/kinklist)，详见 [来源与授权](#来源与授权)。

> **内容提示**：涉及 BDSM、权力交换与性偏好等成人话题，**仅面向 18 岁及以上成年人**。内容用于自我认知与科普，不构成医疗、心理或关系咨询建议；任何实践都必须建立在知情同意、安全词与充分沟通之上。

## 功能一览

| 模块 | 页面 | 说明 |
|---|---|---|
| 首页 | `index.html` | 6 个功能入口，全部本地图片 |
| 原型测评 | `calculator.html` | 经典 24 题（与上游公式一致）+ 深度 72 题；草稿自动保存与恢复、原地重测 |
| 偏好清单 | `kinklist.html` | 41 类 839 条中英双语条目；六档勾选、整类态度基线、双字段作答、搜索过滤、自定义分类、备注、分享码、快照、PNG 长图导出 |
| 双人对比 | `compare.html` | 用分享码在本地生成「红线冲突 / 可协商 / 双向契合 / 无需尝试 / 未填」四象限报告；含原型组合提示与对比长图导出 |
| 性癖图鉴 | `understanding.html` | 4 张科普卡片 + 839 条词条速查，支持搜索、按分类筛选、跳转清单定位 |
| 历史与关于 | `past.html` / `about.html` | 测评历史、快照管理、JSON 备份导入导出、清空本机数据；关于页说明理念、隐私与来源 |

五个维度：**安全 Safety / 结构 Structure / 控制 Control / 身体 Physical / 边界 Edge**。  
11 种原型：**臣服者、叛逆型、幼态型、宠物型、绳缚爱好者、支配者、滋养者、主人、绳师、照顾者、管教者**。

全部计算在浏览器内存与 `localStorage` 中完成，**没有后端，不上传任何数据**。

## 快速开始

### Windows（推荐）

双击 **`启动.bat`**，弹出控制台窗口并自动打开浏览器。

- 服务在前台控制台运行，**关掉窗口即停止服务**，不驻留后台、不注册开机自启
- 只绑定 `127.0.0.1`，端口从 8911 起自动尝试 8911–8920
- 不自动打开浏览器：`powershell -ExecutionPolicy Bypass -File serve.ps1 -NoBrowser`

### 其他平台

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```

> 也可直接用 `file://` 打开 HTML，但字体与语言记忆（`localStorage`）行为可能不稳定，建议走本地服务。

## 题库与偏好清单

- **原型测评**：经典 24 题 + 深度 72 题（24 道经典 + 48 道独立扩展题，分 5 组：安全 8 / 结构 10 / 控制 10 / 身体 14 / 边界 6）；权重与打分沿用上游公式，负权重起反向扣分作用。
- **偏好清单**：41 类 839 条，中英双语，每条含名称、说明与强度标识（温和 / 中度 / 重度 / 极限）。

| 档位 | 条目数 | 累计 | 适用 |
|---|---:|---:|---|
| 精简 Quick（tier 1） | 114 | 114 | 每类核心条目，几分钟勾完 |
| 经典 Classic（tier 2） | 389 | 503 | 日常与常见玩法的均衡版本 |
| 完整 Full（tier 3） | 336 | 839 | 全部条目，含重度与极端分类 |

- 六档偏好：5 最爱 / 4 喜欢 / 3 无感 / 2 也许 / 1 底线 / 0 未填，色值固定。
- 整类可设态度基线，未逐项填写的条目继承基线；基线为底线时自动折叠，展开后可逐项覆盖。
- 双字段条目（如「给予 / 接受」「作为支配方 / 作为臣服方」）分行作答；对比页交叉配对双方字段。
- 极端条目集中在「极限与极端玩法」分类（tier 3），只作偏好标识，不含操作教程；开始前统一显示 18+ 与知情同意提醒，勾选环节不逐类弹安全提示。
- 跨分类重复条目已合并（849 → 839），旧分享码 / 快照 / 本地答案中的旧 ID 通过 `LEGACY_ITEM_ALIASES` 自动兼容。
- 偏好清单与对比报告的长图全部由浏览器 Canvas 在本地生成并直接下载，**不经过任何图片托管或上传**。

### 对比规则

- 单字段直接比较；双字段交叉配对（A 的字段 0 ↔ B 的字段 1），取最严重结果。
- 优先级：红线冲突 > 可协商 > 双向契合 > 无需尝试 > 未填。
- 契合率 = 双向契合 ÷（双向契合 + 可协商 + 红线冲突）；仅统计双方所选档位内的条目，档位外按未填处理。

## 隐私与数据

- 所有数据只存当前浏览器 `localStorage`（`kxx_*` 键），无后端、无上传；分享码、PNG 导出与 JSON 备份均在本机完成。
- 主要键：`kxx_lang`、`kxx_draft_v1`、`kxx_prefs_v1`、`kxx_history_v1`、`kxx_snaps_v1`、`kxx_compare_a_v1`。
- 换设备或清浏览器前，请到「历史档案」导出 JSON 备份；「清空全部数据」只清 `kxx_*` 业务键，不影响语言偏好。
- 全站右上角 `中文 | EN` 一键切换并记住选择；已勾选答案与搜索条件不丢失。

## 安全与知情同意

- 本项目中的非合意情节**仅指双方事先充分沟通、约定好安全词与边界、可随时中止的角色扮演（CNC）**。
- 任何真实实践都需知情同意、安全词、事中确认与事后照护；酒后、情绪失控、强迫或胁迫状态下不进行任何实践。
- 呼吸控制、见血、穿刺、电击、身体改造等高风险项目可能造成真实伤害；本项目不提供任何操作指导，请先了解安全知识并咨询专业人士。

## 测试

三套自动化测试均无第三方依赖：

```bash
node tests/run-unit.js       # 36 项：数据完整性、规则、编解码、导出、统计
node tests/check-static.js   # 18 项：静态检查、外链 / 死链、隐私与上传断言
node tests/e2e-browser.js    # 118 项：无头 Edge + CDP 真实浏览器端到端（需 Edge）
```

端到端测试覆盖主要页面、测评与草稿、清单交互 / 分享码 / 快照 / 导出、双人对比、历史档案与中英切换，并断言全程无外部上传请求、无未捕获 JS 异常。

## 来源与授权

- **上游**：[dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow)，作者 **Dibyanshu Kumar（Lucifer）**；本仓库为非官方中文衍生版，由 [@HG6chan](https://github.com/HG6chan) 汉化、本地化与扩展，未经原作者审核或背书。
- **交互与条目参考**：
  - [SCLeoX/sm-contract](https://github.com/SCLeoX/sm-contract)（AGPL-3.0）：借鉴「整类态度 + 子项联动」「双视角作答」「分享码」「双人对比」的交互思路，并参考其玩法子项；条目名称与说明均为独立改写，未复制代码、界面或原文。
  - [adhesivecheese/kinklist](https://github.com/adhesivecheese/kinklist)（上游未附 LICENSE）：借鉴「六档清单」「中英双语」「长图导出」的产品形态，并参考其完整档主题；未复制清单文本、代码或样式文件。
  - 本地归档《双方选择》整理稿：第三轮参考其主题与选项补充 230 条，独立改写中英说明，放在 `data/kinks-data.js` 的 `ARCHIVE_*` 区块便于溯源。
- 48 道深度题、界面文案与偏好清单初版 445 条（去重后 435 条）为独立撰写；融合扩充的 174 条与归档补充的 230 条在数据文件中单独分区。
- 上游仓库未附 `LICENSE` 文件（其 README 标注 MIT，但仓库内无对应文件），因此本项目**不单独声明开源许可**；上游代码与素材版权归原作者所有。本项目不作商业用途；若原作者认为本衍生版不妥，请通过 Issue 联系，我会立即下架。

## 目录结构

```text
index.html / calculator.html / kinklist.html / compare.html / understanding.html / past.html / about.html
data/kinks-data.js   题库（分类、条目、档位、强度）
js/                  规则、存储、编解码、导出与各页面控制器
i18n.js              中英双语字典与切换
styles.css           黑金 / 霓虹粉样式
images/  vendor/     本地图片与离线依赖
serve.ps1  启动.bat   本地前台服务（关窗即停）
tests/               单元测试、静态检查、端到端测试
部署说明.md  README.en.md
```

---

感谢 **Dibyanshu Kumar（Lucifer）** 创作并开源 KinkXKnow，也感谢 **SCLeoX** 的 sm-contract 与 **adhesivecheese** 的 kinklist 带来的启发。