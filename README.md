<div align="center">

<img src="images/kinkxknow.png" width="360" alt="KinkXKnow">

# KINK X KNOW · 中文版

**24 题自评 · 5 个维度 · 11 种角色原型 · 纯前端 · 可离线**

[English README](README.en.md) · [上游原版](https://github.com/dkconnect/kinkxknow) · [线上演示](https://kinkxknow.vercel.app)

</div>

---

> ### 这不是官方版本
>
> 本项目基于 [dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow)（作者 **Dibyanshu Kumar「Lucifer」**）汉化与本地化，**非原作者发布**。代码与素材版权归原作者所有，详见文末 [来源与授权](#来源与授权)。

> ### 内容提示
>
> 本项目涉及 BDSM、权力交换与性偏好等成人话题，**仅面向 18 岁及以上成年人**。内容用于自我认知与科普，不构成医疗、心理或关系咨询建议。任何实践都必须建立在**知情同意、安全词与充分沟通**之上。

---

## 这是什么

一个 BDSM 倾向自评网页应用。回答 24 道题（每题 0–10 打分），系统用一套带正负权重的矩阵算出 11 种角色原型的「共鸣度」，结果页给出主原型、理想搭配、安全建议以及各原型的相对百分比。

全部计算在浏览器内存中完成，**没有后端、不上传任何数据**。

| 模块 | 说明 | 核心功能 |
|---|---|---|
| **性癖测评** | 24 题原型自评 | 5 维度加权，算出 11 种角色共鸣度 |
| **性癖图鉴** | 图文科普知识库 | 概念分类与安全提示 |
| **关于我们** | 项目理念与宣言 | 匿名说明与创作背景 |

五个维度分别是 **安全 Safety / 结构 Structure / 控制 Control / 身体 Physical / 边界 Edge**；11 种原型为 **臣服者、叛逆型、幼态型、宠物型、绳缚爱好者、支配者、滋养者、主人、绳师、照顾者、管教者**。

---

## 快速开始

### Windows（推荐）

双击 **`启动.bat`**。会弹出一个黑色控制台窗口（标题 `KinkXKnow 127.0.0.1:8911`），打印访问地址并自动打开浏览器。

服务就在这个控制台里跑，**关掉窗口即停止服务**，不留残留进程，不后台、不隐藏、不注册开机自启。若提示端口 8911 被占用，说明已经开着一个窗口，先关掉它。

### 其他平台

项目是纯静态页，任意静态服务器都行：

```
python -m http.server 8000
# 然后打开 http://localhost:8000
```

> 直接双击 `index.html` 用 `file://` 打开也能看，但字体与语言记忆（`localStorage`）行为不稳定，建议走本地服务。

服务只绑 `127.0.0.1`，不对外开放。

---

## 打分机制

计算引擎把每道题的作答 $a_q \in [0, 10]$ 与权重矩阵 $\mathbf{W}$ 相乘，得到各原型的共鸣度：

$$S_{\text{style}} = \frac{\sum_{q \in Q} (a_q \cdot w_{q, \text{style}})}{\sum_{q \in Q} (|w_{q, \text{style}}| \cdot 10)} \times 100$$

其中 $w_{q,\text{style}}$ 是题目 $q$ 对某原型的正负权重。权重为负时起「反向扣分」作用——例如高自主性需求会压低「臣服者」的得分。公式与权重矩阵均沿用上游原版，未作改动。

---

## 中英双语切换

四个页面右上角都有胶囊开关 `中文 | EN`，当前语言高亮为金底黑字。

- 默认中文，一键切回**英文原版文案**，无需刷新，四页联动
- 选择记在 `localStorage` 的 `kxx_lang` 键，下次打开沿用
- 测评页支持**中途切换**：答题时切语言只重绘当前题，已选分数不丢；结果页切换原地重绘
- 实现方式：静态文案改用 `data-i18n="key"` 属性 + `i18n.js` 字典；题库、原型描述、结果页文案在 `script.js` 中做成 `{ zh, en }` 双语结构

---

## 相对上游改了什么

### 汉化

| 文件 | 内容 |
|---|---|
| `i18n.js` | 中英双语字典，`KXX.getLang / setLang / t / apply`，开关样式与点击绑定 |
| `index.html` | 导航、首屏标语、四张入口卡片、底部 CTA、页脚 |
| `calculator.html` | 标题、进度条、按钮、页脚；新增 0–10 分值含义提示，最后一题按钮变「查看结果」，导航补全 4 项 |
| `script.js` | 24 道题与 5 个维度的双语题干、11 种原型的双语名称/描述/理想搭配/安全建议、结果页双语文案；新增「重新测评」按钮 |
| `understanding.html` | 标题、副标题、4 张科普卡片正文，补全顶栏导航 |
| `about.html` | 页面标题、宣言全文、匿名说明、作者段落、页脚 |

切换语言时页面标题、`<html lang>`、图片 `alt` 一并切换。

### 非汉化改动（均可回滚）

1. **依赖本地化**：新增 `vendor/`，把指向 `cdn.tailwindcss.com` 与 `cdn.jsdelivr.net` 的引用改成本地文件，断网也能正常出样式，只有字体降级。
2. **修字体**：四个页面补 `Noto Serif SC` / `Noto Sans SC` 与中文回退栈（宋体、微软雅黑），中文显示正常。
3. **修破图**：科普页「恋足」卡片的上游背景图是已失效的 dribbble 链接，用仓库自带的 `images/heels.png` 重着色为 `images/feet_gold.png` 替换；首页「性癖图鉴」卡片原本指向一个网页地址（非图片），改为 `images/handrope.png`。
4. **补启动方式**：新增 `serve.ps1` + `启动.bat`（HttpListener 实现，无第三方依赖，端口 8911）。
5. **修死交互**：首页「开始探索」按钮上游没有 `onclick`，点了无反应，已补跳转。

### 术语对照

保留原味，专有名词首次出现附英文原词：

- Kink / Kinks → 性癖；Kink Calculator → 性癖测评；Understanding Kinks → 性癖图鉴
- Safety / Structure / Control / Physical / Edge → 安全 / 结构 / 控制 / 身体 / 边界
- Submissive 臣服者、Brat 叛逆型、Little 幼态型、Pet 宠物型、Rope Bunny 绳缚爱好者、Dominant 支配者、Nurturer 滋养者、Master 主人、Rigger 绳师、Caretaker 照顾者、Disciplinarian 管教者
- Safeword 安全词、aftercare 善后照护、scene check-in 场景状态确认、collaring 项圈、D/s 支配与臣服
- 品牌名 `KINK X KNOW`、作者名 Dibyanshu（Lucifer）、符号 `0=… / 10=…` 保留原样

---

## 已知问题

以下问题**来自上游，并非本版汉化引入**：

- **「历史结果」是死链**：首页第三张卡片指向 `past.html`，但上游仓库没有这个文件，线上站点也是 404；`script.js` 中没有 localStorage 写入逻辑，作答只存在内存，刷新即丢。历史记录功能实际未实现。
- 顶栏「周边商店」「赞助」是占位链接（`href="#"`），点击无反应。
- 打分需先点 0–10 中某个分值，再点「下一题」；未作答会提示「这道题还没有作答。」
- 仍有 3 张科普卡片图 + 3 张首页卡片图为外链（shutterstock、wixstatic、dreamstime 等），断网时这些图会空。
- 字体依赖 Google Fonts，断网降级为系统衬线字体，不影响使用。

---

## 目录结构

```
index.html          首页 + 功能入口卡片
calculator.html     24 题问卷界面
understanding.html  性癖图鉴科普页
about.html          关于我们 / 宣言页
i18n.js             中英双语字典 + 语言切换逻辑
script.js           StyleExplorer 类、双语音题库、权重矩阵、算分、结果页、confetti
styles.css          glassmorphism / 霓虹光晕样式
images/             本地图片资源
vendor/             本地化的 tailwind.js、confetti.browser.min.js
serve.ps1           本地静态服务（HttpListener，端口 8911，前台运行）
启动.bat            双击即用，控制台前台跑服务，关窗即停
部署说明.md         更详细的部署、汉化与回滚说明
README.en.md        上游英文原版 README
```

---

## 免责声明

KinkXKnow 仅用于教育、自我探索与娱乐目的，不构成医疗、心理或专业关系咨询。

BDSM 与另类关系动态严格依赖**知情同意、清晰沟通与安全实践**。请在参与任何活动前与伴侣建立明确边界、安全词与共识，并遵循 **RACK**（风险知情共识性癖）与 **SSC**（安全、理智、知情同意）原则。

---

## 来源与授权

- 上游项目：[dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow)
- 原作者：**Dibyanshu Kumar（Lucifer）**
- 本仓库为**非官方中文衍生版**，由 [@HG6chan](https://github.com/HG6chan) 汉化与本地化，未经原作者审核或背书
- 上游仓库未附 `LICENSE` 文件（其 README 中标注 MIT，但仓库内无对应文件），因此本项目**不单独声明开源许可**；代码与素材的版权归原作者所有
- 本项目不作商业用途。若原作者认为本衍生版不妥，请通过 Issue 联系，我会立即下架

## 致谢

感谢 **Dibyanshu Kumar（Lucifer）** 创作 KinkXKnow 并公开源码，让中文用户也有机会使用与本地化这个项目。
