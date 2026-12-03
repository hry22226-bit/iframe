'use strict';

const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Render は待ち受けポートを PORT 環境変数で渡してくる
const PORT = process.env.PORT || 3000;

// Render のリバースプロキシ経由でも client IP を正しく取得できるようにする
app.set('trust proxy', 1);

app.use(express.static(path.join(__dirname, 'public')));

// ヘルスチェック用
app.get('/healthz', (_req, res) => res.send('ok'));

// ---- チャット本体の状態（メモリ上のみ。再起動すると消える） ----
const users = new Map(); // socket.id -> ユーザー名
const history = []; // 直近のメッセージ
const HISTORY_LIMIT = 50;

function broadcastUsers() {
  io.emit('users', users.size);
}

io.on('connection', (socket) => {
  // 入室
  socket.on('join', (name) => {
    if (users.has(socket.id)) return; // 二重入室は無視

    const username = String(name ?? '').trim().slice(0, 20) || '名無し';
    users.set(socket.id, username);

    socket.emit('history', history);
    socket.broadcast.emit('system', `${username} さんが入室しました`);
    broadcastUsers();
  });

  // メッセージ送信
  socket.on('chat', (text) => {
    const username = users.get(socket.id);
    if (!username) return; // 入室前の送信は無視

    const message = String(text ?? '').trim().slice(0, 500);
    if (!message) return;

    const data = { id: socket.id, username, text: message, time: Date.now() };
    history.push(data);
    if (history.length > HISTORY_LIMIT) history.shift();

    io.emit('chat', data);
  });

  // 退室
  socket.on('disconnect', () => {
    const username = users.get(socket.id);
    if (!username) return;

    users.delete(socket.id);
    socket.broadcast.emit('system', `${username} さんが退室しました`);
    broadcastUsers();
  });
});

// Render では 0.0.0.0 で listen しないと外部からアクセスできない
server.listen(PORT, '0.0.0.0', () => {
  console.log(`listening on port ${PORT}`);
});
