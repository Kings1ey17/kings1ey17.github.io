# 给 Kingsley 的个人网站绑定独立域名

示例使用 `kingsleyliu.com`。如果选了别的域名，把下面出现的示例域名换成你自己的。网站仍由 GitHub Pages 托管，发布时继续使用同一个仓库。

## 1 · 选择并注册域名

个人网站建议用 `kingsleyliu.com`，备选 `kingsley-liu.com`。普通网站域名的主机名不能含下划线，`Kingsley_Liu.com` 不适用。域名不区分大小写，你可以在名片上写 KingsleyLiu.com。

在 [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) 或 [Porkbun](https://porkbun.com/) 搜索，确认可注册和次年续费价后再下单。域名应注册在自己的账户下。建议开启双重验证和自动续费。只需要注册域名，现有 GitHub Pages 可以继续使用。

如果网页版管理页还有未发布的草稿，请先发布或下载备份。浏览器按网址分开存储，改用新域名后不会自动带上旧草稿。

## 2 · 让 GitHub 验证域名归属

1. 打开 [GitHub 个人设置 → Pages](https://github.com/settings/pages)，选择 **Add a domain**，填写 `kingsleyliu.com`。
2. 在管理 DNS 的服务商后台添加 GitHub 给出的 **TXT** 记录。主机名通常为 `_github-pages-challenge-Kings1ey17`，验证值由 GitHub 分配。以你的验证页面显示为准。部分服务商会自动补全域名，勿重复填写后缀。
3. 回 GitHub 点 **Verify**。验证成功后保留这条 TXT 记录，可以防止其他 GitHub 账号占用域名。

## 3 · 在网站仓库保存网址

进入 [Kings1ey17/kings1ey17.github.io → Settings → Pages](https://github.com/Kings1ey17/kings1ey17.github.io/settings/pages)。在 **Custom domain** 中填 `kingsleyliu.com`，点 **Save**。只填域名，不带协议、斜杠或路径。

当前发布方式为 `main` 分支根目录，GitHub 会自动添加 `CNAME` 文件。先完成这一步，再把域名解析到 GitHub。DNS 尚未生效时检查可能暂时失败。

## 4 · 到域名服务商添加 DNS 记录

以下表格每行是一条记录。TTL 使用默认值即可。在 Cloudflare 上先使用 **DNS only** 灰云模式。若管理面板要求填写完整名称，`@` 表示 `kingsleyliu.com`，`www` 表示 `www.kingsleyliu.com`。

| 类型 | 名称 | 目标 |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | kings1ey17.github.io |

`kings1ey17` 里的 `1` 是数字。CNAME 的目标只填主机名。

如果服务商预设了停放页，检查根域与 www 上冲突的旧 A、AAAA、CNAME 或转发记录。保留已有的邮箱 MX、域名验证 TXT 及其他业务记录。不要加通配符 `*`。

需要 IPv6 时，保留上表并分别为 `@` 添加四条 AAAA 记录，值为 `2606:50c0:8000::153`、`2606:50c0:8001::153`、`2606:50c0:8002::153`、`2606:50c0:8003::153`。

## 5 · 启用 HTTPS 并验收

回到 [仓库 Pages 设置](https://github.com/Kings1ey17/kings1ey17.github.io/settings/pages)，等待 DNS 检查通过、证书签发，再勾选 **Enforce HTTPS**。DNS 和证书可能需要最多 24 小时。

- 打开 `https://kingsleyliu.com` 和 `https://www.kingsleyliu.com`，确认最终进入同一个安全网址。
- 验证 `/#work`、`/#connect` 和简历下载，更新管理页收藏夹为 `https://kingsleyliu.com/admin/`。
- 以后照常提交 GitHub，域名无需反复设置。如果停用网站，先移除指向 GitHub Pages 的 DNS 记录，再移除仓库绑定，避免留下无人管理的解析。

[GitHub 域名验证文档](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) · [DNS 和 HTTPS 官方文档](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [返回管理说明](README.md)
