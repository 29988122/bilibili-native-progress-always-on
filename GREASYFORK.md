# GreasyFork 發布資料

## Script name

Bilibili 全螢幕原生進度條常顯

## Description

僅在 Bilibili 全螢幕或網頁全螢幕且控制列隱藏時，顯示播放器原生底部進度條。非全螢幕不介入，控制列顯示時也不搶原本控制列進度條；若影片已有高能進度條，腳本會停用自己的強制顯示邏輯。

## Additional info / README

這支 userscript 的目標是改善 Bilibili 全螢幕觀看時，控制列 idle 消失後完全看不到播放進度的問題。

行為：

- 非全螢幕不介入。
- 全螢幕 / 網頁全螢幕時，控制列顯示中維持 Bilibili 原本的控制列進度條。
- 控制列 idle 隱藏後，才顯示底部 4px 原生 shadow progress。
- 滑鼠移動讓控制列重新出現後，會清掉腳本加上的強制顯示狀態。
- 影片若出現 Bilibili 高能進度條，腳本會停用自己的底部 shadow progress 顯示，避免蓋住或影響高能進度條互動。
- 支援 `https://www.bilibili.com/video/*`、`https://www.bilibili.com/bangumi/play/*`、`https://www.bilibili.com/list/*`。

本腳本不自己計算影片進度，也不額外繪製自製進度條；它使用 Bilibili 播放器既有的原生進度條 DOM。

## Category

影音

## Language

繁體中文

## License

MIT

## Applies to

- `https://www.bilibili.com/video/*`
- `https://www.bilibili.com/bangumi/play/*`
- `https://www.bilibili.com/list/*`

## Source code URL

https://github.com/29988122/bilibili-native-progress-always-on
