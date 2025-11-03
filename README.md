# 🧠 Brain Rot Tracker

ショート動画の視聴習慣を可視化して管理するWebアプリ + ブラウザ拡張機能

## 📖 概要

「Brain Rot Tracker」は、TikTokやYouTube Shortsなどのショート動画コンテンツの視聴時間を自動的にトラッキングし、視聴習慣を可視化・管理するためのアプリケーションです。

### 主な機能

- ✅ **自動トラッキング**: ブラウザ拡張機能がYouTube ShortsとTikTokの視聴時間を自動記録
- 📊 **統計表示**: 日次/週次/月次の視聴時間をグラフで可視化
- 🎨 **カスタマイズ可能なテーマ**: 5種類のアクセントカラーから選択可能
- 🌙 **ダークモード**: 目に優しいダークテーマを標準搭載
- ⏰ **制限時間設定**: プラットフォームごとに制限時間を設定
- 🔔 **アラート機能**: 制限時間到達時に通知を表示
- 🎯 **プラットフォーム別分析**: YouTube Shorts、TikTok、Instagram Reelsごとの統計

### 対応プラットフォーム

- ✅ **YouTube Shorts** - 完全対応
- ✅ **TikTok** - 完全対応
- ⏳ **Instagram Reels** - 今後対応予定

## 🛠️ 技術スタック

- **Frontend**: Next.js 15, React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Supabase (PostgreSQL)
- **Charts**: Recharts
- **UI Components**: shadcn/ui with customizable color themes
- **Browser Extension**: Chrome Extension Manifest V3

## 📋 前提条件

- Node.js 18以上
- npm
- Supabaseアカウント（無料プラン可）
- Chrome/Edge ブラウザ

## 🚀 セットアップ

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd brain_rot
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. 環境変数の設定

既に`.env.local`ファイルが作成されていますが、必要に応じて以下の変数を確認・更新してください：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

## 🔧 ブラウザ拡張機能のインストール

### Chrome/Edge の場合

1. ブラウザで `chrome://extensions/` を開く
2. 右上の「デベロッパーモード」を有効化
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. プロジェクトの `extension` フォルダを選択
5. 拡張機能がインストールされたら、リロードボタン（🔄）をクリック

### 重要: サイトアクセス権限の確認

拡張機能をインストール後、以下を確認してください：

1. `chrome://extensions/` で「Brain Rot Tracker」を見つける
2. 「詳細」をクリック
3. 「サイトへのアクセス」セクションで、以下のいずれかが有効になっているか確認：
   - ✅ 「すべてのサイト」
   - ✅ 「特定のサイト」で `youtube.com` と `tiktok.com` が含まれている

**注意**: この設定が無効だと、コンテンツスクリプトが動作しません。

### アイコンについて

現在、拡張機能用のアイコンは含まれていません。`extension/icons/`ディレクトリに以下のサイズのアイコンを追加してください：

- icon16.png (16x16px)
- icon48.png (48x48px)
- icon128.png (128x128px)

## 📊 データベース構造

### viewing_sessions テーブル

視聴セッションの記録を保存します。

| カラム名 | 型 | 説明 |
|---------|------|------|
| id | uuid | 主キー |
| platform | text | プラットフォーム名 |
| start_time | timestamp | 開始時刻 |
| end_time | timestamp | 終了時刻 |
| duration | integer | 視聴時間（秒） |
| video_url | text | 動画URL |
| created_at | timestamp | 作成日時 |

### daily_limits テーブル

プラットフォームごとの日次制限時間を保存します。

| カラム名 | 型 | 説明 |
|---------|------|------|
| id | uuid | 主キー |
| platform | text | プラットフォーム名 |
| limit_minutes | integer | 制限時間（分） |
| created_at | timestamp | 作成日時 |
| updated_at | timestamp | 更新日時 |

## 🎮 使い方

### 基本的な流れ

1. **拡張機能をインストール**: Chrome/Edgeに拡張機能を追加
2. **ショート動画を視聴**: YouTube ShortsやTikTokを視聴すると自動的に時間が記録されます
3. **ダッシュボードで確認**: Webアプリで統計を確認
4. **制限時間とテーマを設定**: 設定ページで各プラットフォームの制限時間やアクセントカラーを調整

### ダッシュボード機能

- **期間切り替え**: 今日/今週/今月のボタンで期間を切り替え
- **サマリーカード**: 総視聴時間、平均セッション時間、最も使用したプラットフォームを表示
- **グラフ**: 日別の視聴時間推移を棒グラフで表示
- **プラットフォーム別**: プラットフォームごとの視聴時間と割合を表示
- **最近のセッション**: 最新10件のセッション詳細を表示

### 設定機能

設定ページ（右上の「⚙️ 設定」リンク）で以下を設定できます：

- **カラーテーマ**: 5種類のアクセントカラー（エメラルド、インディゴ、ティール、アンバー、コーラル）から選択
- **日次制限時間**: プラットフォームごとの1日あたりの視聴時間上限（5分〜180分）
- **アラート**: 制限時間の80%および100%到達時に通知

## 🔔 アラート機能

- **80%到達**: 制限時間の80%に達したときに警告通知
- **100%到達**: 制限時間に達したときにアラート通知

## 📁 プロジェクト構造

```
brain_rot/
├── app/                    # Next.js App Router
│   ├── api/               # APIルート
│   │   ├── stats/        # 統計データAPI
│   │   └── limits/       # 制限時間API
│   ├── settings/         # 設定ページ
│   ├── layout.tsx        # ルートレイアウト
│   ├── page.tsx          # ダッシュボードページ
│   └── globals.css       # グローバルスタイル
├── extension/             # ブラウザ拡張機能
│   ├── manifest.json     # 拡張機能の設定
│   ├── scripts/          # スクリプトファイル
│   │   ├── background.js # バックグラウンドスクリプト
│   │   └── content.js    # コンテンツスクリプト
│   ├── popup/            # ポップアップUI
│   │   ├── popup.html
│   │   └── popup.js
│   └── icons/            # アイコン（要追加）
├── lib/                   # ユーティリティ
│   └── supabase.ts       # Supabaseクライアント
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## 🚧 今後の拡張予定

- [ ] Instagram Reelsのトラッキング対応
- [ ] ユーザー認証機能
- [ ] 週次/月次レポート機能
- [ ] 目標設定機能
- [ ] データエクスポート機能

## 🐛 トラブルシューティング

### 拡張機能が動作しない

1. 拡張機能がインストールされているか確認
2. サイトアクセス権限が有効になっているか確認（上記「重要: サイトアクセス権限の確認」を参照）
3. YouTube Shorts（`youtube.com/shorts/*`）またはTikTok（`tiktok.com/*`）ページで動作します
4. 拡張機能を読み込み直した後、ページをリロードしてください
5. ブラウザのコンソールでエラーを確認

### データが表示されない

1. ブラウザ拡張機能が正しくインストールされているか確認
2. Supabaseの接続情報が正しいか確認（`.env.local`）
3. ブラウザのコンソールでAPIエラーを確認

### 通知が表示されない

1. ブラウザの通知設定で拡張機能からの通知が許可されているか確認
2. 拡張機能のmanifest.jsonに`notifications`権限があるか確認

## 📝 ライセンス

MIT License

## 🤝 コントリビューション

プルリクエストを歓迎します！バグ報告や機能提案は、GitHubのIssuesでお願いします。

---

**Brain Rot Tracker** - ショート動画依存を可視化して、健康的なデジタル習慣を取り戻しましょう！
