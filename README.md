# render-socketio-chat

Node.js（Express）+ Socket.io で作ったシンプルなチャットアプリです。
Render の Web Service としてそのままデプロイできます。

## ファイル構成

| ファイル | 役割 |
| --- | --- |
| `server.js` | Express + Socket.io サーバー |
| `public/index.html` | チャット画面（CSS・JS 込み） |
| `package.json` | 依存関係と `npm start` |
| `render.yaml` | Render Blueprint の設定 |

## ローカルで動かす

```bash
npm install
npm start
```

ブラウザで http://localhost:3000 を開き、別のタブやウィンドウでも同じ URL を開くとチャットできます。

## Render へのデプロイ

1. このフォルダを GitHub リポジトリに push する
2. Render ダッシュボードで **New → Web Service** を選び、リポジトリを接続する
3. 次のとおり設定する

   | 項目 | 値 |
   | --- | --- |
   | Runtime | Node |
   | Build Command | `npm install` |
   | Start Command | `npm start` |

4. **Create Web Service** を押す

`render.yaml` を置いてあるので、**New → Blueprint** でリポジトリを選ぶと上記設定を自動で読み込ませられます。`plan` は指定していないので、作成時にワークスペース側の既定プランを確認してください。

## 補足

- ポートは Render が渡す `PORT` 環境変数を使い、`0.0.0.0` で listen しています。
- Socket.io のクライアント JS はサーバーから配信しているので、CDN は不要です。
- メッセージ履歴と在室者情報はサーバーのメモリ上にだけ持ちます。再起動やデプロイのたびに消えます。
- 無料インスタンスは、しばらくアクセスがないとスリープします。
- インスタンスを複数に増やす場合は、Socket.io の Redis アダプター（`@socket.io/redis-adapter`）が必要です。1 インスタンスなら不要です。
