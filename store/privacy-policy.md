# 云笺隐私政策 / Privacy Policy

生效日期：2026-12-06

云笺是一款本地优先的古风歌词播放器。它没有账号系统，不收集、不上传你的本地音乐、歌词、自定义字体或背景图片。

## 本机保存的数据

- 你导入的音频与 LRC 歌词：保存在当前设备/浏览器的 IndexedDB 中。
- 字体、背景、字号、颜色、歌词偏移等设置：保存在当前设备/浏览器的本地存储中。
- 收藏夹：保存在当前设备/浏览器的本地存储中。

这些数据不会发送到云笺的服务器。清除 App 数据、浏览器站点数据或 Windows 版的 `YunjianData` 文件夹会删除它们。

## 联网功能

只有你主动搜索、播放试听或获取歌词时才会联网：

- **Apple Music / iTunes Search API**：发送搜索关键词，接收公开目录中的歌曲信息和 30 秒试听地址；试听音频由 Apple CDN 提供。
- **LRCLIB**：发送歌曲标题、歌手、专辑、时长等查询信息，接收公开歌词。
- 外部链接（Apple Music、网易云音乐、QQ 音乐）会在系统浏览器中打开，适用对应平台的隐私政策。

云笺不接入广告、统计 SDK、账号登录或支付。上述第三方服务可能记录请求 IP、User-Agent 等常规网络信息，具体以其隐私政策为准。

## 权限

Android 版仅申请 `INTERNET` 用于搜索、试听和歌词查询。选择本地文件通过系统文件选择器完成，不申请读取整个存储空间的权限。

## 儿童

云笺不面向儿童单独收集信息，也没有账号或社交功能。

## 联系

问题与数据删除请求请通过 GitHub Issues 提交：

https://github.com/xiao-ye433/yunjian-player/issues

---

Yunjian is a local-first player. It has no account system and does not upload your local audio, lyrics, custom fonts, or background images. Local files and settings stay in the browser/App storage. Network requests occur only for Apple Music preview search, LRCLIB lyric lookup, and links you open. The Android app requests only the INTERNET permission.
