# 发布检查表

## 通用

- [ ] 选定开源许可证（MIT / Apache-2.0），补 `LICENSE`
- [ ] 用正式发布密钥签名，不再使用 `keys/local-release.jks`
- [ ] 在至少一台真实安卓机安装测试
- [ ] 测试本地音频选择、多个文件、LRC、字体、音频播放
- [ ] 测试在线搜索、LRCLIB、外链跳转
- [ ] 准备 2–8 张真实截图
- [ ] 准备隐私政策公开 URL
- [ ] 填写数据安全/权限说明
- [ ] 确认包名 `com.yunjian.player`、版本号、图标、应用名
- [ ] 确认 `targetSdk` 符合目标商店当季要求
- [ ] 清理测试日志、调试数据和本地签名密钥

## Google Play

- [ ] Google Play 开发者账号（一次性注册费）
- [ ] 生成 AAB（当前工程只产出 APK）
- [ ] targetSdk 升级到当季要求，并处理 Android 15 edge-to-edge
- [ ] Play App Signing / 上传密钥
- [ ] 商店资料、隐私政策、Data safety、内容分级
- [ ] 内部测试轨道 → 封闭测试 → 正式发布

## 国内安卓商店（华为/小米/OPPO/vivo/应用宝等）

- [ ] 开发者实名认证（企业或个体）
- [ ] 软件著作权证书（通常必需）
- [ ] ICP备案/隐私政策 URL（按商店要求）
- [ ] 隐私合规检测与权限说明
- [ ] 正式签名 APK/AAB
- [ ] 应用截图、图标、简介、分类
- [ ] 各商店的软件包名称/版本号一致

## Apple App Store

- [ ] 当前没有 iOS 工程；需要 macOS + Xcode 另做 WebView 外壳
- [ ] Apple Developer Program
- [ ] App Store Connect 资料、隐私营养标签、截图
- [ ] TestFlight 测试后提交审核

## 插件市场

- [ ] GitHub 仓库公开
- [ ] 仓库创建满 1 天
- [ ] 添加 `dsh-plugin` topic
- [ ] 确认根 `package.json` 有 `dsh.bundle.patch`
- [ ] 用 `dsh plugin add` 从 GitHub 实际安装一次
- [ ] 向 `awesome-dsh-plugin/awesome-dsh-plugin` 提交 `data/plugins/xiao-ye433__yunjian-player.yml`
- [ ] 等市场收录（通常一天内）
