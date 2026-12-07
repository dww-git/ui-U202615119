# 提瓦特纪事 · Genshin Impact

> 以「编辑杂志风」为视觉语言、以《原神》七国为内容线索的多页面静态网站。
> 主页以一段开场动画引入，随后呈现双子画面，菜单以杂志目录的形式排布在画面上方；
> 其后依次是蒙德、璃月、稻妻、须弥、枫丹、纳塔、挪德卡莱七个地区页，每页附剧情简述与地区档案。

* 课程：《计算机基础》网页设计实验
* 作者：丁文武 · U202615119 · 计算机2607班 · 指导教师 李榕 · 华中科技大学
* 交付物：整站 zip 压缩包 + `docs/实验报告.pdf`（课程 LaTeX 模板编译，28 页）

---

## 页面一览

| 文件 | 类型 | 内容 |
| --- | --- | --- |
| `index.html` | 主页 | 开场动画 → 双子画面 + 上方杂志目录菜单，本屏即为主页 |
| `mondstadt.html` | 地区页 | 蒙德 · 序章「捕风的异乡人」 |
| `liyue.html` | 地区页 | 璃月 · 序章「辞行久远之躯」 |
| `inazuma.html` | 地区页 | 稻妻 · 序章「白狐之野」 |
| `sumeru.html` | 地区页 | 须弥 · 第三章「虚空的乱章」 |
| `fontaine.html` | 地区页 | 枫丹 · 第四章「罪与罚的加冕」 |
| `natlan.html` | 地区页 | 纳塔 · 夜之国与六部族 |
| `nodkrai.html` | 地区页 | 挪德卡莱 · 第六章「空月之歌」 |
| `report.html` | 报告页 | 实验报告的网页摘要（完整报告见 `docs/实验报告.pdf`） |

## 目录结构

```
ui-U202615119/
├─ index.html            主页
├─ mondstadt.html …      七个地区页
├─ report.html           实验报告网页版
├─ .nojekyll             让 GitHub Pages 跳过 Jekyll 构建，按原样发布目录
├─ assets/
│  ├─ css/style.css      设计系统（令牌 / 排版 / 组件 / 响应式）
│  ├─ js/main.js         开场揭示、关键词高亮、滚动进场、阅读进度等
│  ├─ img/               压缩后的 jpg 与 webp 图片
│  └─ video/opening.mp4  开场动画
├─ docs/
│  ├─ 实验报告.tex       LaTeX 源文件（课程模板，XeLaTeX 编译）
│  ├─ 实验报告.pdf       成品报告（模板编译，28 页）
│  ├─ images/            报告插图：站点框架图、九张页面截图、自检结果图
│  └─ latex-template/    模板类文件、校徽（PDF 版）与中文字体
└─ README.md
```

## 实验报告的编译方式

报告采用课程提供的 `Experimental_Report.cls` 模板，用 XeLaTeX 编译：

```bash
cd docs
xelatex 实验报告.tex      # 第一遍：生成目录与图表编号
xelatex 实验报告.tex      # 第二遍：目录页码与交叉引用定稿
```

需要把 `latex-template/` 下的类文件与字体、`images/` 下的插图放在 `实验报告.tex` 同一目录。
`latex-template/Experimental_Report.cls` 相对课程原版只做了兼容改动（均已加中文注释，排版效果不变）：

1. ctex 选项列表末尾的宏改为先用 `\edef` 展开，避免新版 l3keys 把 `heading` 取成 `true{}` 而报错；
2. 封面校徽改用同目录下的 `HUSTBlack.pdf`（xdvipdfmx 无法解析 Illustrator 生成的 EPS，
   该 PDF 由课程模板自带的 `Experimental_Report.pdf` 封面矢量裁切而来）；
3. 跨平台字体回退三处 —— 缺少微软雅黑时改用 TeX Live 自带的 Fandol 字体集、
   缺少 Times New Roman 时改用 TeX Gyre Termes、缺少系统华文中宋时改用随模板附带的
   `STZhongsong.ttf`。这样报告在 Overleaf 等 Linux 在线编译平台上也能直接编译出中文，
   对应课程 FAQ 中「latex 编译出错 / 汉字显示不全」的常见问题。

> 上传编译时请把 `实验报告.tex`、`Experimental_Report.cls`、`HUSTBlack.pdf`、`HUSTGreen.eps`、
> `STZhongsong.ttf` 与 `images/` 放在同一目录，编译器选 **XeLaTeX**。


## 设计规范

| 项目 | 取值 |
| --- | --- |
| 颜色 | 纸 `#f9f8f6`、墨 `#1c1c1c`、石墨 `#6b7280`、陈玫 `#816d70`（仅用于引文标记与选中态） |
| 字体 | 标题 / 引文 / 数字用衬线体；正文 / 按钮 / 标签用无衬线体 |
| 字级 | 72 / 48 / 36 / 28 / 16 / 14 / 12px，标签 12px 全大写字距 0.2em |
| 版式 | 页宽 1200px，主视觉 45/55 分栏，正文单栏或双栏，读宽 ≤ 34em |
| 图片 | 地区页主视觉按原图比例**完整显示**（高度自适应，不裁切），图框上下留 10px 装裱边，上方不再压顶线 |
| 间距 | 8px 基准单位，区块间距 96px，容器内边距 48px（移动 24px） |
| 禁止 | 圆角、阴影、渐变、装饰性几何；层次只靠留白与 1px 发丝线 |

## 动态表现

站点仍是纯静态页面（无后端、无数据库，GitHub Pages 可直接托管），但前端做了四层动效，
全部由 `assets/js/main.js` 驱动，不引入任何第三方库：

| 动效 | 表现 | 实现 |
| --- | --- | --- |
| 开场动画 | 首页 10 秒 MP4 柱廊推进，结束后揭示封面 | `<video>` + `ended` 事件，支持跳过、键盘退出、14 秒兜底 |
| 滚动进场 | 正文区块随滚动淡入上移 18px | `data-reveal` 标记 + 滚动扫描（节流至 rAF） |
| 阅读进度 | 页面顶部 2px 墨色细线随滚动展开 | `scrollY / (scrollHeight - innerHeight)` |
| 导航状态 | 滚离页首后顶栏分隔线加深 | `.topbar.is-scrolled` 类切换 |
| 主视觉微视差 | 地区页配图随滚动位移 ≤6px | CSS 变量 `--parallax-y` + rAF 节流，图框上下留 10px 装裱边 |
| 返回顶部 | 滚动超过 420px 后右下角出现 | 固定按钮 + `scrollTo` |

开启系统「减少动态效果」时全部降级为直接显示；脚本加载失败时内容依然完整可见
（动效只是增强，不承载内容）。

> 开场视频 `assets/video/opening.mp4` 做过 **faststart** 处理（`moov` 索引盒位于文件头部），
> 浏览器可以边下边播，不必先读完整个文件——这是视频在线上能正常起播的前提。
> 视频本身已用 H.264 High Profile / CRF 27 重新编码压缩，1920×1080 原分辨率、
> 10.1 秒、约 2.0 MB（原始素材 10.8 MB），普通网络下也能很快起播。

## 本地预览

站点全部使用相对路径，双击 `index.html` 即可打开；若要完整验证视频与交互，建议起一个本地服务：

```bash
cd ui-U202615119
python -m http.server 8823 --bind 127.0.0.1
# 浏览器访问 http://127.0.0.1:8823/
```

> 首页进入后会有约 10 秒开场动画。想直接看封面可在网址后加 `?nointro`；
> 同一会话内再次访问会自动跳过动画。

## 发布到 GitHub Pages

1. 在 GitHub 新建一个仓库（建议命名 `ui-U202615119`）。
2. 把本目录推送到该仓库的 `main` 分支：

   ```bash
   cd ui-U202615119
   git remote add origin https://github.com/dww-git/ui-U202615119.git
   git push -u origin main
   ```

3. 仓库 **Settings → Pages**：Source 选 *Deploy from a branch*，Branch 选 `main`，
   Folder 选 `/ (root)`，保存后等待 1～2 分钟。
4. 访问 `https://dww-git.github.io/ui-U202615119/` 逐页检查九个页面是否正常打开。

> 提醒一：本地仓库的提交者邮箱请改成与 GitHub 账号一致的地址，否则贡献记录不会关联到本人。
> 提醒二：仓库根目录的 `.nojekyll` 是空的占位文件，用于让 Pages 跳过 Jekyll 构建流程，
> 直接按原样发布目录内容——这正是课程 FAQ 中「本地看得到图片、发布出去却 404」一类问题的根治办法。

## 打包提交

```bash
git archive --format=zip --prefix=ui-U202615119/ -o ../ui-U202615119.zip HEAD
```

`git archive` 只导出已提交的文件，天然不含 `.git` 目录。解压后的包即最终提交材料，
连同 `docs/实验报告.pdf` 一并上传。

## 素材与版权

站点中的游戏美术与开场视频来自《原神》官方公开的宣发素材，仅用于课程作业展示。
若需公开部署或二次传播，请自行确认版权与署名要求。

## 参考

* 课程实验指导：《计算机基础》网页制作实验（考试要求、常见问题、实验六）
* 剧情内容：《原神》蒙德、璃月、稻妻、须弥、枫丹、纳塔、挪德卡莱各章主线
* 技术参考：MDN Web Docs（HTML5 视频、CSS Grid 与自定义属性、ARIA、prefers-reduced-motion）
