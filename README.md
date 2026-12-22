# Habit Tracker · 习惯打卡

> 轻量级、本地优先的安卓习惯打卡 App —— 点一下，记录今天。

一款给自己用的安卓习惯打卡应用：添加习惯、每日打卡、连签天数、日历回顾、完成率统计。  
无账号、无网络请求——所有数据只留在你自己的手机里。

---

## 功能

- ✅ **今日打卡**：点一下习惯行即打卡/取消，顶部显示今日完成进度
- 📆 **日历**：按月查看每天的完成情况（绿=全部完成，橙=部分完成）
- 📊 **统计**：本周/本月完成率、每个习惯的连续天数、历史最长、近 30 天完成率
- ⚙ **管理**：新建 / 编辑 / 删除习惯，16 个图标 + 8 种颜色可选
- 📱 **本地存储**：关掉 App 数据还在；不联网、不上传、不需要账号

## 截图

| 今日 | 日历 | 统计 |
|---|---|---|
| ![今日](assets/screenshots/today.png) | ![日历](assets/screenshots/calendar.png) | ![统计](assets/screenshots/stats.png) |

## 技术栈

- **React Native 0.88 + Expo SDK 58 + TypeScript**
- 数据存储：AsyncStorage（本地 KV）
- 构建方式：**EAS 云端构建**，产物为 Android APK
- 应用包名：`com.littlebuns.habittracker`

## 快速开始

### 环境要求

- **Node.js 20+**（推荐 LTS 版）
- 一个免费的 [expo.dev](https://expo.dev) 账号（用于云端构建）

### 构建 APK

**Windows 一键（推荐）：**

```powershell
双击项目文件夹里的【一键打包.bat】
```

脚本会自动：检查 Node → 安装依赖 → 检查/登录 Expo 账号 → EAS 云端打包 → 把 APK 自动复制到项目文件夹。

**手动（任何系统）：**

```bash
npm install
npx eas login
npx eas build -p android --profile preview
```

构建完成后，APK 会在终端给出的 expo.dev 构建页面上（需要登录 expo.dev 才能下载），或由一键脚本自动放到项目文件夹里。

## 安装到手机

1. 把得到的 `.apk` 文件传到安卓手机（微信「文件传输助手」、QQ 或 USB 都行）
2. 手机上点开它 → 系统提示「允许安装未知来源应用」→ 允许
3. 安装完成后，桌面出现蓝底白勾的「习惯打卡」图标

首次安装会有「未知来源」提示，任何非应用商店的 APK 都会这样，属正常现象。

## 项目结构

```text
habit-tracker/
├── 一键打包.bat          Windows 一键构建入口
├── setup.ps1             构建脚本本体
├── App.tsx               入口，底部 4 个页签
├── index.ts              根组件注册
├── app.json              App 名称 / 图标 / 包名配置
├── eas.json              EAS 打包配置（preview = APK）
├── package.json          依赖与脚本
├── assets/icon.png       App 图标
└── src/
    ├── types.ts          数据类型
    ├── dates.ts          日期工具
    ├── streaks.ts        连续天数 / 完成率算法
    ├── storage.ts        本地存储读写
    ├── theme.ts          颜色与图标库
    ├── HabitsContext.tsx 全局状态（增删改打卡）
    ├── components/       通用组件（习惯行、表单弹窗、页签、安全区容器）
    └── screens/          4 个页面（今日 / 日历 / 统计 / 管理）
```

## 数据与隐私

- 所有数据只保存在手机本地的 App 私有目录里，不联网、不上传、不需要账号
- 卸载 App 会清空数据，请谨慎
- 以后计划加「导出 / 导入备份」功能

## 构建说明
本项目使用 Expo EAS 云端构建。`app.json` 中的 `projectId` / `owner` 为作者本地构建配置；如果你 fork 本项目，请先运行 `npx eas init` 关联到你自己的 Expo 账号后再执行 `一键打包.bat`。

## 常见问题

**Q: npm install 很慢或报网络错误？**
先换国内镜像再重试：

```powershell
npm config set registry https://registry.npmmirror.com
```

**Q: 打包时提示 "Free tier builds may be queued"？**
免费账号要排队，放着等就行，最慢可能 30 分钟以上。

**Q: 手机提示「应用未安装」/「解析包错误」？**

- 确认手机是 64 位安卓（近 5 年的手机基本都是）
- 手机剩余存储留 500MB 以上
- 如果之前装过同名 App，先卸载旧版再装

**Q: expo.dev 的构建页链接打不开？**
那个页面需要浏览器登录 expo.dev 账号才能查看；手机上未登录时显示 No internal distribution build exists at this URL 属正常。直接用 APK 文件安装即可。

## 路线图

- [ ] 数据导出 / 导入备份
- [ ] 每日定时提醒通知
- [ ] 成就徽章（连续 7 / 30 / 100 天）
- [ ] 热力图
- [ ] 深色模式

## 作者与开发说明

- 作者：Littlebun1
- 本项目为个人学习与自用原型，由作者构思、拆解需求并主导开发与迭代。
- 代码生成、调试与文档整理过程中使用了 DeepSeek Harness / DeepSeek API 作为 AI 辅助工具。

## 许可证

本项目暂未指定开源许可证。若未另行说明，默认版权归作者所有；如需转载或复用，请先联系作者。
