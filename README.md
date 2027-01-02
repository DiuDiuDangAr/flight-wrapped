# 小飛機旅行日記

把 Google 地圖的時間軸，變成你今年的飛行動畫。

**[開始製作](https://diudiudangar.github.io/flight-wrapped/)**（免安裝、免註冊）

<img src="demo.webp" width="270" alt="示範影片：小飛機從台灣飛往東京、曼谷和新加坡，最後拉遠顯示全部航線和統計">

*示範用的是虛構行程，播放速度為 2 倍。*

## 怎麼做

1. **匯出時間軸**
   - **iPhone**：Google 地圖 App → 大頭貼 → 設定 → 個人內容 → 匯出時間軸資料
   - **Android**：手機的「設定」→ 位置 → 定位服務 → 時間軸 → 匯出時間軸資料
2. **上傳匯出的 JSON 檔**，網頁會自動找出你的飛行紀錄。沒有檔案的話，可以先用範例試試，或自己輸入行程。
3. **按「開始製作」**，錄製時請停留在畫面上。完成後可以播放、下載或分享。

沒記錄到的航班可以在「行程設定」自己新增，也能改地名、調整順序。

## 可以調整的

- 直式 9:16、方形 1:1、橫式 16:9
- 影片長度：完整、60 秒或 30 秒
- 飛行和停留的秒數、飛機和航線的顏色、暗色地圖、背景音樂
- 結尾的統計和城市名稱，預設開啟，可以在「參數設定」關閉
- 中文或英文介面，切換按鈕在首頁最下方

## 隱私

- 時間軸檔案和音樂只在你的瀏覽器裡處理，不會上傳。
- 飛行紀錄和設定會記在你的瀏覽器，下次可以接著做，隨時能在「2 上傳」清除。時間軸裡的其他移動不會存。
- 地圖圖片從 EOX 下載，所以對方會知道你載入了哪些區域。

## 在自己的電腦上執行

不需要安裝套件，也不用編譯：

```sh
git clone https://github.com/DiuDiuDangAr/flight-wrapped.git
cd flight-wrapped
python3 -m http.server 8000
```

接著打開 <http://localhost:8000>。請用最新版的 Chrome 或 Safari。

## 資料來源

- 衛星地圖：[Sentinel-2 cloudless](https://s2maps.eu) by EOX IT Services GmbH（Contains modified Copernicus Sentinel data 2016 & 2017）
- 機場位置：[OurAirports](https://ourairports.com/data/)
- 城市與機場名稱：[Wikidata](https://www.wikidata.org/)，部分名稱經人工修正
- 字型：[Cubic 11](https://github.com/ACh-K/Cubic-11)

---

**English:** Turn your Google Maps Timeline export into a video of your year of flights. [Open the page](https://diudiudangar.github.io/flight-wrapped/), switch to **EN** at the bottom of the home page, choose your exported JSON file and press **Create video**. No file? Try the sample or enter your trips by hand. Your files stay in your browser.
