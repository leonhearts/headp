---
name: web-search
description: Web検索・情報収集スキル。Google検索、ECサイト（Amazon/楽天）、不動産サイト等からデータを収集する専門手順。
---

# Web検索・情報収集スキル

## 概要

リサーチ依頼に基づき、Webから情報を収集するスキル。
CDP接続のChrome CanaryでPlaywrightを使用し、各種サイトからデータをスクレイピングする。

## 対応サイトカテゴリ

| カテゴリ | サイト例 | 収集データ |
|---------|---------|-----------|
| EC商品 | Amazon、楽天、Yahoo!ショッピング | 商品名、価格、評価、仕様、送料 |
| 不動産 | SUUMO、HOME'S、athome | 物件名、家賃、面積、駅距離、築年数 |
| 比較情報 | 価格.com、mybest | レビュー、ランキング、スペック比較 |
| 一般検索 | Google | 上位記事の本文、見出し構造 |

## 実行手順

### 1. ブラウザ起動確認

```javascript
// CDPポートの接続確認
const config = require('./load-config');
const { chromium } = require('playwright');
const browser = await chromium.connectOverCDP(`http://127.0.0.1:${config.browser.port}`);
```

### 2. 検索実行

- Google検索、またはECサイトの検索機能を使用
- 検索クエリは依頼条件から自動構成
- 広告・スポンサー枠は除外

### 3. データ抽出

- 各ページの本文・テーブル・リスト項目を構造化して抽出
- テキスト合計がconfig.research.max_chars（デフォルト30,000文字）を超えたら停止
- ページ読み込みエラー時はスキップして次へ

### 4. ランダム待機

- ボット検出を避けるため、config.timing.random_delay_min〜max のランダム待機を挿入
- 同一ドメインへの連続アクセスは特に注意

### 5. 保存

- 収集データは `research-data/raw/` にJSON形式で保存
- ファイル名: `{date}_{source}_{category}.json`

## 注意事項

- ログイン必須サイト: 事前にブラウザで手動ログインしておくこと
- レート制限: 3回連続エラーでバッチ終了（アカウント保護）
- 文字エンコーディング: UTF-8 (No BOM) で統一
