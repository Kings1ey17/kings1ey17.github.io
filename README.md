# Kingsley Liu · Portfolio Studio

[个人网站](https://kings1ey17.github.io/) · [打开管理页](https://kings1ey17.github.io/admin/) · [查看部署进度](https://github.com/Kings1ey17/kings1ey17.github.io/actions) · [绑定自己的域名](DOMAIN.md)

网站保留中英文切换、点阵「十七」、实物翻面、作品演示和联系名片。KL Studio 与前台共用同一份数据，支持电脑和手机预览。

## 物件与相册

- [行李箱](https://kings1ey17.github.io/#travel) 打开[漫游志的公开页面](https://kingsley-travels.kingsleyliu518.chatgpt.site/)。访客点击后才加载，原站新增的旅行内容会自动出现在这里。行李箱跟随当前中英文选择，进入后可以独立切换。若载入超过 10 秒，可以在原地重试或点击右上角独立打开。
- [WASD 键帽](https://kings1ey17.github.io/#keys) 和[公路车](https://kings1ey17.github.io/#cycling) 打开照片。点缩略图、左右滑动或按键盘方向键可以换图。按 Esc 返回。
- 在 [首页物件](https://kings1ey17.github.io/admin/#objects) 选择物件，找到「相册照片」。上传图片、填写中英文说明，用上下箭头排序。移除全部照片后将恢复翻面卡片或设定的旅行站入口。建议上传前去除照片的定位信息并检查画面里的隐私。

## 日常更新

| 想改什么 | 打开哪个板块 |
| --- | --- |
| 新增项目、更新演示或调整顺序 | [作品管理](https://kings1ey17.github.io/admin/#work) |
| 增加实习或研究经历、关联项目 | [个人经历](https://kings1ey17.github.io/admin/#experience) |
| 管理相册、物件封面、背面文字和跳转目标 | [首页物件](https://kings1ey17.github.io/admin/#objects) |
| 更换可公开的 PDF | [简历下载](https://kings1ey17.github.io/admin/#resume) |
| 修改姓名、城市、问候语和时区 | [个人资料](https://kings1ey17.github.io/admin/#profile) |
| 修改电话、邮箱、社交链接和勾选条件 | [联系名片](https://kings1ey17.github.io/admin/#contact) |

1. 打开板块，点具体条目或新增按钮。中英文可以一起编辑。替换简历只需选一次 PDF，首页两处下载入口会一起更新。
2. 点击 **预览**，切换中英文及电脑、手机视图。用 **保存草稿** 保存在当前浏览器。
3. 点右上角 **发布**，核对所选板块，下载更新包并解压。打开 [GitHub 上传页](https://github.com/Kings1ey17/kings1ey17.github.io/upload/main/data)，将解压出的所有文件一起拖入 `data` 目录。不要上传 ZIP 或外层文件夹。
4. 确认仓库为 `Kings1ey17/kings1ey17.github.io` 并提交到 `main`。点 **Commit changes** 后查看 [部署进度](https://github.com/Kings1ey17/kings1ey17.github.io/actions)。部署完成后，回管理页刷新或点 **检查是否已上线**。GitHub Pages 可能需要几分钟更新缓存。

也可以把更新包交给有该仓库写入权限的 AI，说明「请先核对线上版本，再把更新包里的文件提交到 Kings1ey17/kings1ey17.github.io 的 data 目录，部署后检查」。建议每次编辑前先刷新，避免多台设备同时修改同一板块。

<a id="local"></a>
## 可选的本机直接发布

如果电脑已有 Python 3.10+ 和已登录的 [GitHub CLI](https://cli.github.com/)，可以用同一套界面直接提交，免去上传更新包的步骤。CLI 当前账号需对这一个仓库有写入权限。未使用 CLI 时直接用网页版即可。

1. 下载本仓库的 [kl_studio.py](https://raw.githubusercontent.com/Kings1ey17/kings1ey17.github.io/main/kl_studio.py)，保存在电脑上。只需要这一个文件。
2. 在文件所在目录打开终端，macOS 或 Linux 运行 `python3 kl_studio.py`，Windows 运行 `py kl_studio.py`。它从指定仓库读取最新网站，并在本机浏览器打开管理页。使用期间保留终端窗口。
3. 从本机版开始编辑，依次点 **保存草稿 → 发布 → 确认发布**。提交内容限定为该仓库 `main` 分支下的六份 JSON 和所引用的新素材。如果编辑期间分支已更新，GitHub 会拒绝覆盖。请先备份草稿，再重启本机版核对差异。
4. 确认 [部署成功](https://github.com/Kings1ey17/kings1ey17.github.io/actions) 后，在终端按 Ctrl+C 退出。每次重新启动都会读取最新提交。

本机版只监听 `127.0.0.1:17617`，通过 GitHub CLI 发起提交。GitHub 凭据不会发到网页或第三方编辑服务。不要转发本机启动链接。网页与本机的草稿分开保存。单个素材上限 25 MB，本机版一次提交的更新包上限 32 MB。

## 权限与备份

管理页是公开的静态编辑器。访客只能在自己的浏览器里试改。发布需要仓库写入权限。草稿存放于 IndexedDB，清除浏览器数据、退出隐私窗口或更换域名可能导致草稿丢失。重要修改请下载备份。

提交后的文件和历史记录公开，包含联系电话和简历。隐藏条目只影响前台展示。请勿上传证件、密钥、未公开的论文原件或其他私密素材。可在 [提交记录](https://github.com/Kings1ey17/kings1ey17.github.io/commits/main/) 中对照和恢复旧版。

## 项目结构

- [`.pages.yml`](.pages.yml) 使用 [Pages CMS](https://pagescms.org/) 的配置格式，定义字段、素材类型和中英文列表。KL Studio 根据它生成表单。当前发布路径无须授权托管版 Pages CMS。
- [`data/`](data/) 存放六个内容文档和新上传的媒体。[content.js](content.js) 读取它们，供正式页面和草稿预览使用。
- [admin/](admin/) 包含管理界面及在本地加载的 [js-yaml](admin/vendor/js-yaml-LICENSE.txt) 和 [fflate](admin/vendor/fflate-LICENSE.txt)。
- [app.js](app.js)、[halftone.js](halftone.js) 和 [figures.js](figures.js) 负责前台交互、扩散动效与研究图表。[assets/](assets/) 存放初始素材。
- GitHub Pages 从 `main` 分支根目录发布。无需构建。普通静态预览可从仓库根目录运行 `python3 -m http.server 3000 --bind 127.0.0.1`。

## 回归测试

安装 Python、Playwright 和 Chromium 后，在根目录运行。测试使用本地文件和模拟提交，不写线上仓库。

```sh
python3 tests/layout.py
python3 tests/interactions.py
python3 tests/motion.py
python3 tests/ripple.py
python3 tests/studio.py
python3 tests/albums.py
python3 tests/publisher.py
```
