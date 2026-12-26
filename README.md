# REIPOR · 瑞普户外家具

A bilingual outdoor furniture showcase and enquiry website. Pure HTML, CSS and JavaScript; no build service, database or paid dependency is required to serve the site.

## 网站内容

- 英文／中文切换，适配电脑与手机。
- 首页、产品分类、产品详情、空间灵感、品牌／工厂／展厅、商业合作、联系页面。
- 32 组产品展示，分类筛选、关键词搜索、收藏、询盘清单和数量调整。
- 联系表单校验、询盘文件下载；配置邮箱后可通过访客的邮件应用准备询盘邮件。
- 产品图来自提供的 PDF 图册。复制原始图片或无损显示 PNG，未重新缩小或有损压缩。`IMAGE-SOURCES.json` 保留来源页与文件哈希。

## 本地预览

在仓库目录运行：

```sh
python -m http.server 4173
```

打开 `http://localhost:4173/`。Windows 也可右键 `start-preview.ps1` 使用 PowerShell 运行。不要直接双击 HTML 文件，因为产品数据通过 `fetch` 读取，需要 HTTP 服务。

## 日常修改

| 修改内容 | 文件 |
|---|---|
| 邮箱、电话、WhatsApp、展厅地址与时间 | `site.config.json` |
| 产品标题、描述、分类、展示图片与图片组 | `assets/js/products.json` |
| 首页和其他静态页面中英文案、公共页头页脚 | `build_site.py` |
| 排版、字体、颜色、手机端样式 | `assets/css/style.css` |
| 搜索、收藏、询盘、语言切换 | `assets/js/app.js` |
| 图片文件 | `assets/images/` |

修改 `build_site.py` 后，运行 `python build_site.py` 重新生成 HTML。也可以直接编辑 HTML；但之后再次运行生成器会覆盖直接改过的 HTML。页面文案使用 `data-en`、`data-zh` 存放两种语言。

`prepare_assets.py` 是从本地已提取图册复制原图的辅助脚本；仓库里的图片已经准备好，正常维护和部署不需要再次运行它。

### 联系方式

当前按要求暂未填入真实联系方式。以下为字段说明，不要把示例当作实际信息：

```json
{
  "email": "",
  "phone": "",
  "whatsapp": "",
  "showroomAddress": {"en": "", "zh": ""},
  "showroomHours": {"en": "", "zh": ""},
  "siteUrl": ""
}
```

WhatsApp 填国际区号加号码的纯数字。填写邮箱后，表单会打开访客的邮件应用，由访客核对并发送。**当前未连接服务器收件接口，不会虚假显示发送成功。** 如需访客在网页上直接提交到收件箱，后续应接入真实表单服务或后端。

语言、收藏和询盘产品清单保存在访客浏览器；表单姓名、邮箱和留言不会自动保存到浏览器，也不会发送到未配置的服务。

### 产品与品牌资料

产品英文系列名和 `RP-…` 编号是网站整理标签，方便后续替换；不是已核实的工厂型号。详细尺寸、材料参数、认证、价格、库存与交期暂不杜撰，请后续用正式产品资料补充。

品牌采用已确认的“自有工厂、自有展厅”介绍。未提供厂房或真实展厅实拍；相关页面采用产品细节／图册空间图片，并标明图片性质。后续可替换为实拍。

## 部署与后续域名

可以部署到任何静态托管服务。所有路径均为相对路径，同时支持仓库子路径和独立域名。

### GitHub Pages 预览

仓库 **Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save**。首次发布完成后，GitHub 会显示实际访问地址。预期仓库路径为 `https://DD-svg-gif.github.io/reipor-outdoor/`；请以 Pages 页面显示的发布结果为准。

提交的 `.nojekyll` 避免不必要的 Jekyll 处理。网站没有后端，不含在线支付；日后选择正式商用托管平台时，按业务需要检查该平台的用途条款。

### 购买域名后

1. 选定正式托管服务，部署此仓库。
2. 在托管服务添加自己的域名，按其给出的记录配置 DNS。
3. 启用 HTTPS，并把 `site.config.json` 的 `siteUrl` 更新为正式地址。
4. 填真实联系资料与询盘接收方式，核对产品型号和参数，更新隐私说明。

此版本不预先写入 `CNAME` 或不存在的域名，避免后续绑定冲突。

## 验证

已通过桌面和手机宽度检查、分类／收藏筛选、搜索、语言切换、图片组、询盘数量、联系表单校验、询盘下载和无接收端时的明确提示。`check-site.cjs` 使用 Playwright 执行浏览器检查；它不是网站运行依赖。

## 素材说明

此仓库公开不代表产品图片可由第三方自由再分发。品牌和图片相关权利归对应权利人；未为图片附加开放授权。
