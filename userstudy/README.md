# EBB 焦点转换问卷

`site/` 是静态站点。桌面端左上角显示说明和按钮，左下角显示带焦点的原图，右侧上下显示 A、B。窄屏会将说明和原图放在对比图上方。界面默认中文，可随时切换英文。

每份新答卷独立打乱 24 个场景的展示顺序。每位参与者随机分配 8 张 AnyBokeh、8 张 FlashReFocus、8 张 Genfocus，与 ours_k12 成对比较。每题独立随机排列 A/B。至少答完 6 题后可以提交。刷新页面会恢复当前浏览器的分配和答案。提交成功后，可点「再填一份」开始新答卷。每份答卷都使用独立的匿名编号。

## 配置 Google Sheets

1. 创建一张 Google Sheet，打开「扩展程序 → Apps Script」，复制 `apps-script/Code.gs` 到编辑器。
2. 在 Apps Script 的项目设置中新增脚本属性 `SPREADSHEET_ID`，值为 Google Sheet URL 中 `/d/` 与下一条斜线之间的 ID。
3. 选择「部署 → 新建部署 → 网页应用」，执行身份选自己。访问权限选允许参与者匿名访问的「任何人」。复制部署后以 `/exec` 结尾的 URL，填入 `site/config.js`。
4. 首次有效提交时会创建 `Responses` 工作表。每份问卷只为已答题目写入记录（6–24 行），记录场景、A/B 方法、选择、胜出方法、对照方法、语言和匿名答卷 ID。重复提交同一答卷 ID 会返回成功且只记一次。

发布说明见 [Google Apps Script Web Apps](https://developers.google.com/apps-script/guides/web)。正式发放前，可用无痕窗口完成一份答卷，确认页面显示提交成功且 Sheets 收到 24 行。

## 部署 GitHub Pages

在单独的问卷仓库中保留 `userstudy/site/` 路径，将 `github-pages.yml` 放到仓库的 `.github/workflows/` 下。提交静态文件与图片，在仓库 Settings → Pages 中选择 GitHub Actions，再到 Actions 手动运行 **Publish EBB user study**。该工作流只发布 `userstudy/site`。参考 [GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)。

更新实验图片后，在 flux2 仓库中运行 `python3 userstudy/prepare_assets.py` 重新导出素材，随后重新发布。导出保留原 JPG 像素。不要在同一批受试者作答期间更换刺激图。如果已发放后要更换图片，应在 `survey.js` 中更新本地存储键以开始新一轮问卷。

本地预览可在此目录运行 `python3 -m http.server 8000 --directory site`，打开 `http://localhost:8000`。
