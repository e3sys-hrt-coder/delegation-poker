# Delegation Poker

チームの意思決定を支援するリアルタイム投票アプリケーションです。Management 3.0のデリゲーションポーカーをオンラインで実施できます。

## 機能

- ルーム作成・参加（ランダムなルームコードで入室）
- 参加者一覧のリアルタイム同期
- デリゲーションポーカー7段階カードでの投票
- 全員投票完了後の一斉公開（Reveal）
- 結果表示（分布グラフ + 各参加者の選択）
- ルームの自動削除（TTL: デフォルト60分）

## 技術スタック

- Next.js 16 (React 19, TypeScript)
- Socket.IO（WebSocketによるリアルタイム通信）
- Tailwind CSS
- Jest（テスト）

## 必要条件

- Node.js 18.0.0 以上
- npm 8.0.0 以上

Node.jsのバージョン確認:

```bash
node -v
```

## セットアップ

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd delegation-poker
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. 環境変数の設定

`.env.example` を参考に環境変数を設定します。

```bash
cp .env.example .env.local
```

## 環境変数

### フロントエンド (.env.local)

| 変数名 | 説明 | デフォルト値 |
|--------|------|-------------|
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IOサーバーのURL | `http://localhost:3001` |

### サーバー (server/.env)

| 変数名 | 説明 | デフォルト値 |
|--------|------|-------------|
| `PORT` | Socket.IOサーバーのポート番号 | `3001` |
| `CORS_ORIGIN` | CORSで許可するオリジン | `http://localhost:3000` |
| `ROOM_TTL_MINUTES` | ルームの有効期限（分） | `60` |

## 起動

### 開発サーバーの起動

フロントエンドとSocket.IOサーバーを同時に起動する場合:

```bash
npm run dev:all
```

個別に起動する場合:

```bash
# ターミナル1: Next.jsフロントエンド
npm run dev

# ターミナル2: Socket.IOサーバー
npm run dev:server
```

起動後、ブラウザで http://localhost:3000 にアクセスしてください。

### 本番ビルド

```bash
npm run build
npm run start
```

## テスト

### テストの実行

```bash
npm test
```

### ウォッチモードでテスト実行

```bash
npm run test:watch
```

### カバレッジレポート付きでテスト実行

```bash
npm run test:coverage
```

## Lint

```bash
npm run lint
```

## プロジェクト構成

```
delegation-poker/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── page.tsx         # ホームページ（ルーム作成・参加）
│   │   └── room/[code]/     # ルームページ
│   ├── components/          # Reactコンポーネント
│   ├── lib/                 # ユーティリティ（Socket.IOクライアント）
│   └── types/               # TypeScript型定義
├── server/                  # Socket.IOサーバー
│   ├── index.ts             # サーバーエントリーポイント
│   └── tsconfig.json        # サーバー用TypeScript設定
├── __tests__/               # テストファイル
├── .env.example             # 環境変数サンプル
├── jest.config.js           # Jest設定
└── package.json
```

## 使い方

1. ホームページで名前を入力し「Create New Room」をクリックしてルームを作成
2. 発行されたルームコードを他の参加者に共有
3. 参加者はルームコードを入力して「Join Room」で参加
4. トピック（お題）を設定
5. 各参加者が1〜7のカードから選択して投票
6. 全員が投票完了すると自動的に結果が公開される（または「Force Reveal」で強制公開）
7. 「New Round」で次のラウンドを開始

## デリゲーションポーカーの7段階

| レベル | 名称 | 説明 |
|--------|------|------|
| 1 | Tell | 私が決めて伝える |
| 2 | Sell | 私が決めて説得する |
| 3 | Consult | 相談してから私が決める |
| 4 | Agree | 一緒に決める |
| 5 | Advise | アドバイスするが相手が決める |
| 6 | Inquire | 相手が決めた後に確認する |
| 7 | Delegate | 完全に委任する |

## ライセンス

MIT
