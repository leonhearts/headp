/**
 * launch-browser.js
 *
 * Chrome CanaryをCDPモードで起動する共通スクリプト。
 * リサーチ対象サイト（Amazon、楽天、不動産サイト等）への
 * ログイン状態を保持するためのプロファイルを使用。
 *
 * Usage:
 *   node scripts/launch-browser.js
 *   node scripts/launch-browser.js --url=https://www.amazon.co.jp
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// プロジェクトルート
const PROJECT_ROOT = path.resolve(__dirname, '..');

/**
 * config.yaml を読み込む
 */
function loadConfig() {
    const configPath = path.join(PROJECT_ROOT, 'config.yaml');
    if (!fs.existsSync(configPath)) {
        console.error('[launch] config.yaml が見つかりません:', configPath);
        process.exit(1);
    }
    return yaml.load(fs.readFileSync(configPath, 'utf8'));
}

/**
 * コマンドライン引数をパース
 */
function parseArgs(argv) {
    const kv = {};
    for (const a of argv) {
        if (a.startsWith('--')) {
            const eq = a.indexOf('=');
            if (eq > 2) {
                kv[a.slice(2, eq)] = a.slice(eq + 1);
            }
        }
    }
    return kv;
}

/**
 * 指定ポートでChromeが起動しているか確認
 */
function isPortInUse(port) {
    try {
        const result = execSync(`netstat -ano | findstr :${port} | findstr LISTENING`, {
            encoding: 'utf8',
            stdio: ['pipe', 'pipe', 'pipe'],
        });
        return result.trim().length > 0;
    } catch {
        return false;
    }
}

async function main() {
    const config = loadConfig();
    const args = parseArgs(process.argv.slice(2));

    const chromeExe = config.browser.exe;
    const profileDir = config.browser.profile;
    const port = config.browser.port;
    const url = args.url || '';

    // Chrome Canaryの存在確認
    if (!fs.existsSync(chromeExe)) {
        console.error('[launch] Chrome Canary が見つかりません:', chromeExe);
        console.error('[launch] config.yaml の browser.exe を確認してください');
        process.exit(1);
    }

    // ポート使用状況を確認
    if (isPortInUse(port)) {
        console.log(`[launch] ポート ${port} は既に使用中です。既存のインスタンスに接続できます。`);
        console.log(`[launch] CDP接続先: http://127.0.0.1:${port}`);
        return;
    }

    // プロファイルディレクトリの確認・作成
    if (!fs.existsSync(profileDir)) {
        fs.mkdirSync(profileDir, { recursive: true });
        console.log('[launch] プロファイルディレクトリを作成しました:', profileDir);
    }

    // Chrome Canary起動
    console.log('[launch] Chrome Canary を起動します...');
    console.log('[launch]   exe:', chromeExe);
    console.log('[launch]   profile:', profileDir);
    console.log('[launch]   port:', port);

    const chromeArgs = [
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${profileDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-component-update',
    ];

    if (url) {
        chromeArgs.push(url);
        console.log('[launch]   url:', url);
    }

    const child = spawn(chromeExe, chromeArgs, {
        detached: true,
        stdio: 'ignore',
    });

    child.unref();

    // ポートが開くまで待機
    console.log('[launch] 起動待機中...');
    for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 500));
        if (isPortInUse(port)) {
            console.log(`[launch] ✅ Chrome Canary 起動完了`);
            console.log(`[launch] CDP接続先: http://127.0.0.1:${port}`);
            console.log('');
            console.log('[launch] ▶ リサーチ対象のサイトにログインしてください');
            console.log('[launch]   （Amazon、楽天、不動産サイト等）');
            console.log('');
            console.log('[launch] ログイン後、リサーチスクリプトを実行:');
            console.log('[launch]   node scripts/research.js --task="依頼内容"');
            return;
        }
    }

    console.error('[launch] ❌ Chrome Canary の起動に失敗しました（タイムアウト）');
    process.exit(1);
}

main().catch(e => {
    console.error('[launch] エラー:', e.message);
    process.exit(1);
});
