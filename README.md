# 📅 日历微信小程序

一个简洁实用的日历微信小程序，支持月视图浏览、日期切换和每日记录。

## 功能特性

- **📆 日历月视图** — 完整 6×7 网格布局，自动补齐前后月日期
- **🔄 月份切换** — 左右箭头翻月 + 「今天」一键回到当前日期
- **📝 每日记录** — 点击任意日期添加记录，支持勾选完成、删除
- **🔴 日期标记** — 有记录的日期下方显示小红点，一目了然
- **⏰ 时间标注** — 每条记录可选时间信息，方便回顾
- **💾 数据持久化** — 使用 `wx.setStorageSync` 本地存储，关闭后不丢失
- **🎨 渐变紫色主题** — 清爽现代的视觉风格

## 快速开始

1. 下载 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 克隆仓库
   ```bash
   git clone https://github.com/cuizy/calendar-miniapp.git
   ```
3. 在微信开发者工具中打开 `calendar-miniapp/` 目录
4. 修改 `project.config.json` 中的 `appid` 为你的小程序 AppID
5. 点击编译预览

## 项目结构

```
calendar-miniapp/
├── app.json                  # 小程序配置
├── app.js                    # 应用入口
├── app.wxss                  # 全局样式
├── sitemap.json              # 站点地图
├── project.config.json       # 项目配置
└── pages/index/
    ├── index.json            # 页面配置
    ├── index.wxml            # 页面结构
    ├── index.wxss            # 页面样式
    └── index.js              # 页面逻辑
```

## 技术栈

- 微信小程序原生框架
- ES6+
- Flexbox 布局
- 本地存储 API

## License

MIT
