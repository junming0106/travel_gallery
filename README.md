# travel_gallery

旅遊地圖手冊：以 React + Vite 製作的日本旅遊相簿。

- 首頁為日本 2D 地圖，hover 京都會以虛線連到老照片風格的相片
- 地圖下方為千本鳥居（伏見稻荷）視差封面

## 開發

```
npm install
npm run dev
```

## 圖片素材

- `public/assets/伏見稻荷/`：伏見稻荷相關圖片
- `public/assets/勝尾寺素材/`：勝尾寺相關圖片

## 資料來源

地圖資料：地球地図日本（國土地理院），經 [dataofjapan/land](https://github.com/dataofjapan/land) 轉為 TopoJSON。
