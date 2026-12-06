# 云笺 · 手机商店发布材料

这个目录是应用商店上架所需的文字与图片素材，不代表已经提交。商店提交必须使用你的开发者账号、签名密钥和实名/资质材料，无法由代理代替点击提交。

## 当前可交付

- 签名的 Android APK：`dist/android/Yunjian-1.3.1.apk`
- Windows 原生 WebView2 包：`dist/Yunjian-Windows-1.3.1-WebView2.zip`
- 512×512 图标：`store/icon-512.png`
- 1024×500 特色图：`store/feature-graphic.png`
- 隐私政策：`store/privacy-policy.md`
- 中文商店文案：`store/listing.zh.md`
- 发布检查表：`store/release-checklist.md`

## 已确认的阻塞项

1. **Google Play**：新应用需要 AAB，且 target API 需要达到商店当季要求（当前工程 targetSdk 34，需要评估/升级到 35 并处理 Android 15 edge-to-edge）；还需要 Google Play 开发者账号、Play App Signing、隐私政策 URL、Data safety 表、内容分级和至少 2 张真实截图。
2. **国内安卓商店**：华为/小米/OPPO/vivo/应用宝通常要求开发者实名、软件著作权证书、备案/隐私政策、签名包；部分商店还要求 AAB/隐私合规检测。需要你提供主体资质。
3. **Apple App Store**：当前没有 iOS 工程，需要 macOS + Xcode 另做 iOS 外壳，不能直接提交现有 APK。
4. **截图**：当前目录没有真实运行截图。商店截图必须来自实际 App，不能用拼贴或假页面代替。需要你在 Windows/安卓上打开播放器后截 2–8 张（建议首页、歌词滚动、特效设置、曲库/收藏）。
5. **许可证**：已选择 MIT，仓库根有 `LICENSE`；再分发时保留版权与许可声明。

## 推荐顺序

1. 先安装 APK 到一台安卓真机，确认字体、文件选择器、音频播放、本地曲库和在线搜索。
2. 截真实截图，补 `store/screenshots/`。
3. 选定商店，注册开发者账号并提交资质。
4. 对 Google Play 先把工程升级到 targetSdk 35 并生成 AAB；对国内商店准备软著和备案。
5. 用正式发布密钥重新签名（不要使用仓库里的本地测试密钥）。
