# ERG 2024 PRO 中文查询系统

本项目将美国交通部 PHMSA 发布的 [2024 年英文原版](https://www.phmsa.dot.gov/sites/phmsa.dot.gov/files/2024-04/ERG2024-Eng-Web-a.pdf) 与中文辅助资料分开存储。中文不是官方译本，尚未经过独立专业审校。所有页码均为 PDF 文件页序，书内印刷页码通常比文件页序小 2。

仅适用于危险品运输事故初期。厂区事件遵循现场指挥、SOP、SDS 与风险评估，不可直接套用运输隔离距离或境外应急电话。查明运输名称、危害区、浓度、物态、容器、风向和昼夜条件。以原版及当地主管机构资料为准。

## 运行

静态根目录为 `site/`，全部路径相对，无 AI API、远程字体或在线数据库依赖。运行 `python -m http.server 7415 --directory site` 后访问 http://localhost:7415/ 。离线功能需要 HTTPS 或 localhost。首次加载并完成约 16 MB 缓存后可断网检索并打开原版。新版本更新时需更新 `site/sw.js` 的缓存版本，GitHub Actions 在构建副本中改用提交 SHA。浏览器可能清除缓存。最近查询与收藏只保存在设备本地。

## 文件与复核

- `extract.py` 使用 PyMuPDF 1.26.6 和 Poppler 的 pdftotext，从 `site/erg.pdf` 重建黄蓝索引、PDF 文本及绿表。按列坐标与指南标记识别跨行条目，采样原页底色确认绿标，按表线切分表 1，按原文列和容器分组切分表 2、3。
- `site/chem.json` 是按编号关联的扩展查找资料，每条附来源。中文名称、类别词和组分式可覆盖同编号下多个英文别名，不能替代具体运输描述。四项无编号条目的译名在 `site/local.js` 中。
- `site/zh1.json` 至 `zh4.json` 是 124 页指南译文。其他中文资料分别保存在 front、intro、appendix、supplement、glossary 数据文件中。原书图形保留在 PDF。辅助资料不随英文数据自动重译。
- PDF 阅读器采用本地 PDF.js 4.8.69，授权说明见 `site/pdfjs-LICENSE.txt`。图标与首页图形由 `artwork.py` 生成。
- 自动检查运行 `python verify.py` 与 `node audit.cjs`。移动视口和离线测试运行 `python test.py`，PWA 安装测试运行 `python pwa_test.py`。浏览器测试依赖 Python Playwright、已安装的 WebKit 及 /usr/bin/chromium。
- Pages 使用 `.github/workflows/pages.yml`，在 main 推送触发，校验后只发布 site 的构建副本。仓库需在 Pages 选择 GitHub Actions。未包含凭据。

验收范围详见 [核验报告](REPORT.md)。
