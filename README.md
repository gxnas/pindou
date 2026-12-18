# 拼豆图纸生成器（Cloudflare Workers 版）

把图片转换成 MARD 221 色号拼豆图纸的纯前端工具。原应用是单个 HTML 文件，本仓库把它改造成可直接部署到 Cloudflare Workers 的项目。

图片识别、配色和导出都在浏览器本地完成，服务端不接收也不保存用户图片。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `public/index.html` | 应用主体，样式、脚本和色卡数据全部内联 |
| `src/index.js` | Worker 入口，补充安全响应头并处理路径回退 |
| `wrangler.toml` | Workers 部署配置 |

## 本地运行

需要 Node.js 18 或更高版本。

```bash
npm install
npm run dev
```

打开终端输出的本地地址即可使用。

## 部署到 Cloudflare Workers

1. 登录 Wrangler：`npx wrangler login`
2. 确认 `wrangler.toml` 中的 `name = "pindou"` 在你的账号下未被占用
3. 执行部署：`npm run deploy`
4. 终端会输出形如 `https://pindou.<子域>.workers.dev` 的访问地址

查看线上日志可用 `npm run tail`。

## 转换说明

原 HTML 没有外部脚本、样式表、字体或远程接口依赖，因此不需要改写业务代码，作为静态资源交给 Workers Assets 托管即可。Worker 入口额外做了两件小事：

- 统一添加 `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options` 响应头
- 无扩展名路径未命中资源时回退到 `index.html`，避免直接访问子路径出现 404

首页设置了 1 小时的浏览器缓存；修改 `public/index.html` 后重新部署即可生效。
