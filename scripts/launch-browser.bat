@echo off
chcp 65001 >nul

REM ============================================
REM research_promarkter - Chrome Canary起動バッチ
REM ============================================
REM ダブルクリックでCDP対応のChrome Canaryを起動
REM ポート: 9888
REM ============================================

set CHROME_EXE=C:\Users\solid\AppData\Local\Google\Chrome SxS\Application\chrome.exe
set PROFILE_DIR=C:\Users\solid\Desktop\antigravity_profile\research-profile-1
set PORT=9888

echo [launch] Chrome Canary を起動します...
echo [launch]   port: %PORT%
echo [launch]   profile: %PROFILE_DIR%

start "" "%CHROME_EXE%" ^
  --remote-debugging-port=%PORT% ^
  --user-data-dir="%PROFILE_DIR%" ^
  --no-first-run ^
  --no-default-browser-check ^
  --disable-component-update

echo [launch] 起動完了。CDP接続先: http://127.0.0.1:%PORT%
timeout /t 3
