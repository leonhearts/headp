# research_promarkter

「調べて欲しい」を自動化するリサーチ専門プロジェクト。
依頼に基づく情報収集 → 比較分析 → レポート生成までをパイプラインで自動化。

## プロジェクト概要

| 項目 | 内容 |
|---|---|
| **用途** | 商品調査・物件検索・利益商品リサーチ等 |
| **CDPポート** | 9888 |
| **プロファイル** | `C:\Users\solid\Desktop\antigravity_profile\research-profile-1` |
| **主な対象サイト** | Amazon、楽天、SUUMO、価格.com 等 |

## ユースケース例

- 🎧 「ヘッドフォンを探してくれ」→ 条件整理 → Amazon/楽天比較 → 推薦リスト
- 🏠 「条件にあう物件を探して」→ 不動産サイトスクレイピング → 比較表
- 💰 「利益の取れる商品をリストアップ」→ ECリサーチ → 利益計算 → ランキング

## パイプライン全体像

```
[Stage 0] リサーチ依頼の受付・条件整理 → research-data/request.json
    ↓
[Stage 1] 情報収集（Web検索 → スクレイピング → データ取得） → research-data/raw/
    ↓
[Stage 2] データ整形・分析（フィルタ → スコアリング → ランキング） → research-data/analyzed/
    ↓
[Stage 3] レポート生成（AI分析 → 比較表 → 推薦リスト） → output/*.xlsx, *.md
    ↓
[Stage 4] 納品（Excel/PDF → 共有フォルダ）
```

## ディレクトリ構成

```
research_promarkter/
├── .gitignore                  # 機密ファイル保護
├── config.yaml                 # 環境設定 ★gitignore
├── config.yaml.template        # 環境設定テンプレート ✅git管理
├── package.json
├── README.md
├── research-data/              # リサーチデータ ★gitignore
│   ├── request.json            # 依頼条件
│   ├── raw/                    # 収集生データ
│   └── analyzed/               # 分析済みデータ
├── output/                     # 成果物 ★gitignore
│   ├── YYYY-MM-DD_task_report.xlsx  # Excel比較表
│   └── YYYY-MM-DD_task_report.md    # Markdownレポート
├── logs/                       # 実行ログ ★gitignore
├── docs/
│   └── action-plan.md          # 全体アクションプラン
├── .agent/
│   ├── rules/rule.md           # プロジェクトルール
│   ├── skills/
│   │   ├── web-search/         # Web検索・情報収集スキル
│   │   ├── product-compare/    # 商品比較・スコアリングスキル
│   │   └── report-generate/    # レポート生成スキル
│   └── workflows/
│       └── research.md         # /research: リサーチ実行ワークフロー
└── scripts/
    ├── launch-browser.js       # Chrome Canary起動
    ├── launch-browser.bat      # Chrome Canary起動（ダブルクリック対応）
    ├── load-config.js          # config.yamlローダー（共通モジュール）
    └── research.js             # リサーチ実行メインスクリプト（将来実装）
```

## セキュリティ

以下のファイルは `.gitignore` でgit管理外です。**絶対にコミットしないでください。**

| ファイル | 内容 | 対策 |
|---|---|---|
| `config.yaml` | ローカルパス・ポート設定 | `.template` のみコミット |
| `research-data/` | リサーチ生データ・分析データ | ディレクトリごと除外 |
| `output/` | 生成されたレポート | ディレクトリごと除外 |
| `logs/` | 実行ログ | ディレクトリごと除外 |
| `.env` | 予備（将来の拡張用） | 除外済み |

> ⚠️ **注意**: `config.yaml.template` にも実際のパス情報を書かないでください。プレースホルダーのままにしてください。

## 初回セットアップ

```bash
# 1. 依存パッケージのインストール
npm install

# 2. 設定ファイルの作成（既にconfig.yamlがある場合はスキップ）
cp config.yaml.template config.yaml

# 3. config.yaml を自分の環境に合わせて編集
#    - browser.exe: Chrome Canaryのパス
#    - browser.profile: ブラウザプロファイルのパス
#    - browser.port: CDPポート（9888）
```

## 使い方

### リサーチの実行（/research ワークフロー）

```bash
# 1. ブラウザ起動
node scripts/launch-browser.js

# 2. リサーチ実行（ワークフローに従う）
#    AIに「/research ヘッドフォンを探して」等と依頼
```

## ブラウザ環境

### Playwright CDP接続方式

このプロジェクトでは Chrome Canary をデバッグモードで起動し、Playwright CDPで接続します。

```javascript
const { chromium } = require('playwright');
const browser = await chromium.connectOverCDP('http://127.0.0.1:9888');
const ctx = browser.contexts()[0];
const page = ctx.pages()[0] || await ctx.newPage();
```

## ポートマッピング（全プロジェクト）

| プロジェクト | ポート | プロファイル |
|---|---|---|
| Shopee Research | 3333 | `shopee-research-profile` |
| Sora | 9222 | `remotion-profile` |
| Veo3 Default | 9333 | `auto_world` |
| Veo3 ASMR | 9444 | `youtube_asmrworld` |
| Wantedly投稿 | 9555 | `wantedly_daily_post` |
| note自動ブログSEO | 9556 | `note-profile-1` |
| ideal_soumu n8n | 9666 | `n8n-section-profile` |
| SNSいいね | 9777 | `sns_like` |
| **research_promarkter** | **9888** | **`research-profile-1`** |

## トラブルシューティング

| 問題 | 原因 | 対処法 |
|---|---|---|
| CDP接続失敗 | ブラウザ未起動 | `node scripts/launch-browser.js` を実行 |
| ポート競合 | 別プロジェクトが同じポート使用 | ポートマッピング表を確認 |
| スクレイピング失敗 | サイトUI変更 or ログイン切れ | ブラウザで手動アクセスして確認 |
| npm install失敗 | Node.jsバージョン不整合 | Node.js v18以上を使用 |
