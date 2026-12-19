# ============================================================
#  习惯打卡 App - 一键打包脚本
#
#  怎么用：双击同目录下的【一键打包.bat】即可，不用手敲命令。
#
#  脚本会依次做这些事：
#     [1/4] 检查 Node.js
#     [2/4] 安装依赖（首次 2-5 分钟）
#     [3/4] 登录 Expo 账号（已登录会自动跳过）
#     [4/4] 云端打包 APK，并把 APK 自动放到项目文件夹里
#
#  中途失败可以直接重新双击运行，重复运行是安全的。
# ============================================================

# 注意：不能用 "Stop"。eas 这类命令行工具会往 stderr 打普通日志，
# 开启 Stop 会让 PowerShell 把它当成致命错误直接中止脚本。
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

Write-Host ""

# ---------- [1/4] 检查 Node.js ----------
Write-Host "==> [1/4] 检查 Node.js" -ForegroundColor Cyan

$nodePath = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $nodePath) {
    $fallbackDir = Join-Path $env:USERPROFILE "nodejs\node-v26.13.1-win-x64"
    if (Test-Path (Join-Path $fallbackDir "node.exe")) {
        $env:Path = "$fallbackDir;" + $env:Path
        $nodePath = Join-Path $fallbackDir "node.exe"
    }
}
if (-not $nodePath) {
    Write-Host "❌ 找不到 Node.js。" -ForegroundColor Red
    Write-Host "   请先安装 Node.js（https://nodejs.org 下载 LTS 版），装完重开窗口再双击本脚本。" -ForegroundColor Yellow
    exit 1
}

$nodeVer = (& node --version).Trim()
$major = [int]($nodeVer.TrimStart('v').Split('.')[0])
Write-Host "    Node.js $nodeVer"
if ($major -lt 20) {
    Write-Host "❌ Node.js 版本太旧（需要 20 以上），请到 nodejs.org 装新版。" -ForegroundColor Red
    exit 1
}

# ---------- [2/4] 安装依赖 ----------
Write-Host ""
Write-Host "==> [2/4] 安装项目依赖（首次 2-5 分钟，会滚很多行，正常）" -ForegroundColor Cyan

npm install --no-audit --no-fund
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ npm install 失败。如果是网络慢 / 超时，先换国内镜像再重新双击本脚本：" -ForegroundColor Red
    Write-Host "     npm config set registry https://registry.npmmirror.com" -ForegroundColor Yellow
    exit 1
}
Write-Host "    依赖安装完成" -ForegroundColor DarkGray

# ---------- [3/4] 登录 EAS ----------
Write-Host ""
Write-Host "==> [3/4] 检查 Expo 账号登录状态" -ForegroundColor Cyan

$whoamiText = (& npx eas whoami 2>$null | Out-String).Trim()
$notLoggedIn = ($LASTEXITCODE -ne 0) -or
               [string]::IsNullOrWhiteSpace($whoamiText) -or
               ($whoamiText -match '(?i)not logged in')
if ($notLoggedIn) {
    Write-Host "    还没登录，正在启动登录流程..." -ForegroundColor Yellow
    Write-Host "    浏览器会自动打开，用你注册 expo.dev 的邮箱和密码登录。" -ForegroundColor Yellow
    Write-Host "    如果浏览器没自动打开，把终端里显示的链接复制到浏览器打开。" -ForegroundColor Yellow
    Write-Host ""
    npx eas login
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ 登录失败，请重新双击本脚本再试一次。" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "    已登录为：$whoamiText" -ForegroundColor Green
}

# ---------- [4/4] 云端打包 ----------
Write-Host ""
Write-Host "==> [4/4] 云端打包 APK（5-15 分钟，可以先去做别的事）" -ForegroundColor Cyan
Write-Host ""
Write-Host "    ⚠ 下面如果出现红色文字，绝大多数是正常日志，不用慌。" -ForegroundColor Yellow
Write-Host "      特别说明：最后如果报 adb 相关的错误，那是**正常**的。" -ForegroundColor Yellow
Write-Host "      它想把 App 自动装到手机上但没装成，APK 其实已经打好了。" -ForegroundColor Yellow
Write-Host ""

# 这台电脑没装 Git，让 EAS 跳过版本控制、直接用本地目录打包
$env:EAS_NO_VCS = "1"

$buildStart = Get-Date
npx eas build -p android --profile preview
$buildExit = $LASTEXITCODE

# 从 EAS 的临时缓存里把刚打好的 APK 找出来，复制到项目文件夹
$cacheDir = Join-Path $env:LOCALAPPDATA "Temp\eas-cli-nodejs\eas-build-run-cache"
$apk = $null
if (Test-Path $cacheDir) {
    $apk = Get-ChildItem $cacheDir -Filter *.apk -File -ErrorAction SilentlyContinue |
        Where-Object { $_.LastWriteTime -gt $buildStart } |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1
}

if ($apk) {
    $dest = Join-Path $PSScriptRoot "习惯打卡-v1.0.0.apk"
    Copy-Item $apk.FullName $dest -Force
    $mb = [math]::Round((Get-Item $dest).Length / 1MB, 1)

    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host " ✅ 打包完成！APK 已经放到项目文件夹：" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "   $dest" -ForegroundColor Green
    Write-Host "   大小：$mb MB" -ForegroundColor Green
    Write-Host ""
    Write-Host " 下一步怎么装到手机："
    Write-Host "   1. 用微信【文件传输助手】把这个 .apk 发给自己"
    Write-Host "   2. 手机上点开它"
    Write-Host '   3. 系统提示「允许安装未知来源应用」 -> 允许 -> 安装'
    Write-Host '   4. 桌面出现蓝底白勾的「习惯打卡」图标'
    Write-Host ""
    Write-Host " 注意：expo.dev 那个网页链接在没登录的手机浏览器里会打不开，" -ForegroundColor DarkGray
    Write-Host "       不用管它，直接用上面这个 APK 文件就行。" -ForegroundColor DarkGray
    Write-Host ""
    exit 0
}

if ($buildExit -ne 0) {
    Write-Host ""
    Write-Host "❌ 打包失败。请把这个窗口里的内容截图或复制给 AI 助手。" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "打包已结束，但没有在本地找到 APK 文件。" -ForegroundColor Yellow
Write-Host "请到 https://expo.dev/accounts 查看构建列表并手动下载。" -ForegroundColor Yellow
Write-Host ""
