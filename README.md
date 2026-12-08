# 釉片转纹

釉片校样员上传带掩膜方图，分别核验半转和四转，查看冲突像素与补缺供样。

## 在 Linux 上运行

需要 Node.js 20 或更新版本和 npm。前端是原生 HTML、CSS、JavaScript 和 Canvas。服务端使用 Node.js 标准库。仓库没有 npm 依赖。

```sh
npm run build
npm start
```

浏览器打开 `http://127.0.0.1:4133`。要更改监听地址或端口，可以运行 `HOST=0.0.0.0 PORT=4133 npm start`。`.env.example` 列出可用的环境变量。

## 输入、操作与输出

- 边长 4 至 128 像素的方形 PNG/WebP 或含 RGB、掩膜和核验参数的 JSON。透明度小于 128 的像素视为缺失。
- 首页自动加载合成样例。可用页面参数重新计算，也可展开「编辑计算输入」，修改 JSON 后点击「应用 JSON」。
- JSON 保留半转及四转覆盖、冲突掩膜、缺口和供样坐标。PNG 下载保留预览中的透明欠证区。
- `GET /api/glaze-orbit/example` 返回可提交的样例。`POST /api/glaze-orbit/inspect` 接收 `application/json`。

## 验证

```sh
npm run build
npm run check
npm run verify:http
```

构建检查所有 JavaScript 模块语法并加载代表性样例。领域检查运行 10 项确定性算例，HTTP 冒烟检查调用同一服务入口。使用固定中心和普通 RGB 距离。透视校正、色卡测量和专业修复审批留待后续。

## 多次补拍修复

在页面的「多次补拍修复」区域载入样例后，可以编辑输入 JSON 并重新运行。HTTP 客户端可用 `GET /api/glaze-orbit/restoration` 获取样例输入，向同一地址 `POST` JSON 获取计算结果。原有样例与计算端点继续可用。

- **补拍配准与冲突**。合格补拍图以方向和源像素提供来源；直测色冲突时停用补缺。不能用旋转推断覆盖直测冲突。
- **显式批准与保护底图**。只应用主动批准的缺损像素，原图其余掩膜不变。待证像素和原图可见像素不能批准。

导出文件名为 `glaze-restoration.png`。
