# Bilibili 全螢幕原生進度條常顯

一個給 Bilibili 播放器使用的 userscript。它只在「全螢幕」或「網頁全螢幕」且控制列進入 idle 隱藏狀態後，顯示播放器原生的底部細進度條。

https://greasyfork.org/zh-TW/scripts/580014-bilibili-%E5%85%A8%E8%9E%A2%E5%B9%95%E5%8E%9F%E7%94%9F%E9%80%B2%E5%BA%A6%E6%A2%9D%E5%B8%B8%E9%A1%AF

## 行為

- 非全螢幕不介入，維持 Bilibili 原本行為。
- 全螢幕時，控制列還顯示的狀態下不搶原本控制列進度條。
- 控制列 idle 消失後，才顯示底部 4px 原生 shadow progress。
- 滑鼠移動讓控制列重新出現後，會清掉腳本加上的強制顯示狀態。
- 若影片已出現 Bilibili 的高能進度條，腳本會停用自己的強制顯示邏輯，避免蓋住高能進度條。
- 支援 `video/*`、`bangumi/play/*`、`list/*` 頁面。

## 安裝

1. 安裝 Tampermonkey、Violentmonkey 或其他 userscript 管理器。
2. 匯入 `bilibili-native-progress-always-on.user.js`。
3. 開啟 Bilibili 影片頁，進入全螢幕或網頁全螢幕後測試。

## 設計原則

這支腳本不自己計算影片進度，也不額外畫一條獨立進度條。它優先使用 Bilibili 播放器已存在的原生進度條 DOM，並只在全螢幕 idle 狀態下短暫強制顯示。

若播放器已載入 `.bpx-player-pbp` 高能進度條，腳本會把自己先前加上的強制狀態清掉，交回給 Bilibili 原生高能進度條。

## 已知限制

Bilibili 播放器 class 與 DOM 結構可能改版。若進度條突然失效，通常需要更新 selector。

## 授權

MIT License
