/**
 * config.yaml ローダー
 *
 * プロジェクトルートの config.yaml から設定を読み込む共通モジュール。
 * 全スクリプトはこのモジュール経由で環境設定を取得すること。
 *
 * 使用例:
 *   const config = require('./load-config');
 *   console.log(config.browser.port);     // 9888
 *   console.log(config.browser.exe);      // Chrome Canaryのパス
 *   console.log(config.research.max_results); // 30
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// プロジェクトルートの config.yaml を読み込む
const CONFIG_PATH = path.join(__dirname, '..', 'config.yaml');

let _config = null;

/**
 * config.yaml を読み込んでオブジェクトとして返す
 * 一度読み込んだ結果はキャッシュする
 */
function loadConfig() {
    if (_config) return _config;

    if (!fs.existsSync(CONFIG_PATH)) {
        throw new Error(
            `設定ファイルが見つかりません: ${CONFIG_PATH}\n` +
            `config.yaml.template をコピーして config.yaml を作成してください:\n` +
            `  cp config.yaml.template config.yaml`
        );
    }

    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    _config = yaml.load(raw);

    return _config;
}

// モジュール読み込み時に即座にロード
module.exports = loadConfig();
