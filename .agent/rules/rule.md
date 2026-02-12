# research_promarkter プロジェクトルール

## プロジェクト概要

「調べて欲しい」を自動化するリサーチ専門プロジェクト。
社長や依頼者からのリサーチ依頼（商品調査、物件検索、利益商品リサーチ等）を受け、
条件に基づいた情報収集 → 比較分析 → レポート生成までを自動化するパイプライン。

### ユースケース例
- 「ヘッドフォンを探してくれ」→ 条件整理 → Amazon/楽天比較 → 推薦リスト
- 「条件にあう物件を探して」→ 不動産サイトスクレイピング → 比較表
- 「利益の取れる商品をリストアップ」→ ECリサーチ → 利益計算 → ランキング

### パイプライン全体像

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

---

## ブラウザ環境の制約と対処法

### ブラウザサブエージェントは使用不可

このプロジェクトでは**ブラウザサブエージェント（`browser_subagent`）は使用できない**。
`$HOME environment variable is not set` エラーにより、Playwright環境の初期化に失敗する。

### 代替手段: Playwright CDP接続

ブラウザ操作が必要な場合は、**Chrome Canaryを事前にデバッグモードで起動**し、
Node.jsスクリプトからPlaywright CDPで接続する方式を使うこと。

```javascript
const config = require('./load-config');
const { chromium } = require('playwright');

const browser = await chromium.connectOverCDP(`http://127.0.0.1:${config.browser.port}`);
const ctx = browser.contexts()[0];
const page = ctx.pages()[0] || await ctx.newPage();
```

### ポート・プロファイル割り当て

| 用途 | ポート | プロファイル |
|------|--------|-------------|
| Shopee Research | 3333 | `shopee-research-profile` |
| Sora動画生成 | 9222 | `remotion-profile` |
| Veo3動画生成 | 9444 | `youtube_asmrworld` |
| Wantedly投稿 | 9555 | `wantedly_daily_post` |
| note自動ブログSEO | 9556 | `note-profile-1` |
| ideal_soumu n8n | 9666 | `n8n-section-profile` |
| SNSいいね | 9777 | `sns_like` |
| **本プロジェクト（リサーチ）** | **9888** | **`research-profile-1`** |

> ⚠️ **重要**: 他プロジェクトとポートが重複しないよう注意

---

## 設定ファイル

全環境依存の設定は `config.yaml` に集約する。
スクリプト内にハードコードせず、必ず `config.yaml` を参照すること。

### ルール
- `config.yaml` は `.gitignore` で管理外。**絶対にコミットしない。**
- git管理は `config.yaml.template`（プレースホルダー入り）のみ
- スクリプトからは `const config = require('./load-config');` で一元的に読み込む
- 新しい設定を追加した場合は `config.yaml` と `config.yaml.template` の両方を更新すること

---

## ファイル構成

```
research_promarkter/
├── config.yaml              # 環境設定 ★gitignore
├── config.yaml.template     # 環境設定テンプレート ✅git管理
├── package.json             # 依存関係
├── README.md
├── research-data/           # リサーチ生データ ★gitignore
│   ├── request.json         # 依頼条件（Stage 0で生成）
│   ├── raw/                 # 収集生データ（Stage 1で生成）
│   └── analyzed/            # 分析済みデータ（Stage 2で生成）
├── output/                  # 成果物 ★gitignore
│   ├── *.xlsx               # 比較表・レポート
│   ├── *.md                 # テキストレポート
│   └── *.pdf                # PDF版レポート
├── logs/                    # 実行ログ ★gitignore
├── .agent/
│   ├── rules/rule.md        # プロジェクトルール（このファイル）
│   ├── skills/
│   │   ├── web-search/      # Web検索・情報収集スキル
│   │   ├── product-compare/ # 商品比較・スコアリングスキル
│   │   └── report-generate/ # レポート生成スキル
│   └── workflows/
│       └── research.md      # /research: リサーチ実行ワークフロー
├── scripts/
│   ├── load-config.js       # config.yamlローダー（共通モジュール）
│   ├── launch-browser.js    # Chrome Canary起動（Node.js版）
│   ├── launch-browser.bat   # Chrome Canary起動（ダブルクリック対応）
│   └── research.js          # リサーチ実行メインスクリプト（将来実装）
└── docs/
    └── action-plan.md       # 全体アクションプラン
```

---

## 命名規則

### 出力ファイル
- `YYYY-MM-DD` は**リサーチ実施日**
- `task` はリサーチタスクの短縮表記（例: `ヘッドフォン比較`, `渋谷賃貸`）
- レポート: `YYYY-MM-DD_task_report.xlsx`
- 生データ: `YYYY-MM-DD_task_raw.json`

---

## 自動実行ルール

### ユーザー承認不要（SafeToAutoRun = true）
- `git status`、`git branch`、ファイル一覧取得などの参照系コマンド
- 構文チェック（`node -c`）
- デバッグ用の一時スクリプト実行（read-only系）
- 一時ファイルの削除

### ユーザー承認必要
- ブラウザ操作系スクリプト（`research.js` 等）
- `git commit`、`git push`
- 本番ファイルの削除・上書き
- `npm install`（新規パッケージ追加時）
- Chrome Canary起動（`launch-browser.js`、`Start-Process`）
