# Spino Math Drop

子供向けの楽しい算数学習ゲームです。スピノサウルスを操作して、落ちてくる数字をキャッチし、足し算・引き算を完成させましょう！

> **Built with [Replit](https://replit.com)** - クラウドベースの開発環境でフルスタックアプリケーションを構築しました。Replit Authによる認証、PostgreSQLデータベース、ワンクリックデプロイに対応しています。

## ゲームの特徴

### 直感的で楽しいゲームプレイ
- スピノサウルスを左右に動かして、正しい数字をキャッチ
- マウス・タッチ・キーボード（矢印キー）に対応
- タブレットやスマートフォンでも遊べます

### 段階的な難易度設計
- **最初のレベル**: 5〜9の小さな数字で足し算をスタート
- **レベルアップ後**: 10〜20の大きな数字に挑戦
- **引き算モード**: 足し算に慣れたら引き算も登場
- 5問正解ごとにスピードアップ

### やる気を引き出す仕掛け
- **3つのライフシステム**: 間違えても3回までOK
- **スコアランキング**: 名前を登録してハイスコアに挑戦
- **楽しい効果音**: 正解・不正解がすぐにわかる音声フィードバック
- **音声ナレーション**: ゲーム開始時にルールを読み上げ

### 日本語・英語の2言語対応
ゲーム内のすべてのテキストが日本語と英語で表示可能

### 落下速度の調整
スライダーで数字の落下速度を調整できます

## 技術スタック

### フロントエンド
- **React 18** + TypeScript
- **Tailwind CSS** + shadcn/ui
- **Framer Motion** - アニメーション
- **TanStack Query** - データフェッチング
- **Wouter** - ルーティング

### バックエンド
- **Express.js** + TypeScript
- **PostgreSQL** + Drizzle ORM
- **Replit Auth** - 認証（OpenID Connect）

## プロジェクト構造

```
client/               # React フロントエンド
  src/
    components/       # UIコンポーネント
      - GameHUD.tsx        # スコア・ライフ表示
      - SpinoCharacter.tsx # プレイヤーキャラクター
      - FallingItem.tsx    # 落下する数字
    pages/            # ページコンポーネント
      - Game.tsx           # メインゲーム画面
    hooks/            # カスタムフック
      - use-scores.ts      # スコア取得・送信
      - use-auth.ts        # 認証状態管理
    utils/            # ユーティリティ
      - soundEffects.ts    # 効果音（Web Audio API）
      - speechUtils.ts     # 音声読み上げ
server/               # Express バックエンド
  replit_integrations/  # Replit Auth設定
shared/               # 共有コード
  schema.ts           # データベーススキーマ
  routes.ts           # API定義
```

## セットアップ

### 必要条件
- Node.js 20以上
- PostgreSQL

### インストール

```bash
# 依存関係のインストール
npm install

# データベースのセットアップ
npm run db:push
```

### 開発サーバーの起動

```bash
npm run dev
```

アプリケーションは http://localhost:5000 で起動します

### 本番ビルド

```bash
npm run build
npm start
```

## 環境変数

| 変数名 | 説明 |
|--------|------|
| `DATABASE_URL` | PostgreSQL接続URL |
| `SESSION_SECRET` | セッション暗号化キー |

## API エンドポイント

| メソッド | パス | 説明 |
|----------|------|------|
| GET | `/api/scores` | スコアランキング取得 |
| POST | `/api/scores` | スコア登録 |
| GET | `/api/auth/user` | ログインユーザー情報 |
| GET | `/api/login` | ログイン開始 |
| GET | `/api/logout` | ログアウト |

## ライセンス

MIT
