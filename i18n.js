"use strict";
// 中英文切換：以中文原文當鍵，{0} {1} 是代入的值；沒有翻譯就顯示中文
const EN = {
    '小飛機旅行日記': 'Little Plane Travel Diary',
    '飛行紀錄': 'Flight Log',
    '三步驟，做出你今年的飛行動畫': 'Your year of flights, as a video',
    '步驟': 'Steps',
    '1 匯出紀錄': '1 Export',
    '2 上傳': '2 File',
    '3 製作': '3 Create',
    '示範影片：小飛機飛過東京、曼谷和新加坡，最後顯示全部航線和統計': 'Demo: a little plane visits Tokyo, Bangkok and Singapore, ending with all routes and stats',
    '示範影片 - 2倍速播放': 'Demo - 2x speed',
    '開始 ↓': 'Start ↓',
    '下一步：上傳檔案 ↓': 'Next: choose your file ↓',
    '下一步：調整與製作 ↓': 'Next: adjust and create ↓',
    '3. 調整、預覽、製作': '3. Adjust, preview, create',
    '還沒有飛行紀錄，請先': 'No flights yet. First, ',
    '上傳檔案': 'choose your file',
    '檔案讀好了': 'Your file is ready',
    '行程會記在這個瀏覽器，下次可以接著做。': 'Trips are remembered in this browser only.',
    '清除記住的行程': 'Clear saved trips',
    '再按一次，清除行程和設定': 'Press again to clear trips and settings',
    '已經接回上次的行程': 'Your trips from last time are back',
    '繼續 ↓': 'Continue ↓',
    '影片長度': 'Video length',
    '完整': 'Full',
    '完整（約 {0} 秒）': 'Full (about {0} sec)',
    '{0} 秒': '{0} sec',
    '最短約 {0} 秒': 'Shortest, about {0} sec',
    '沒有檔案也能玩': 'No file? Try it anyway',
    '用範例試試': 'Try a sample',
    '自己輸入行程': 'Enter my trips',
    '這是範例行程，按「預覽前 5 秒」看看效果': 'These are sample trips. Press Preview 5 sec to see how it looks',
    '選好年份，輸入去過的地方，再按「開始製作」': 'Pick a year, enter the places you flew to, then press Create video',
    '1. 手機匯出移動紀錄': '1. Export your Timeline from your phone',
    '🍎 Apple（iPhone）': '🍎 Apple (iPhone)',
    '打開 Google 地圖 App': 'Open the Google Maps app',
    '點右上角的大頭貼': 'Tap your profile picture at the top right',
    '進入「設定」→「個人內容」（有些版本叫「位置與隱私權」）': 'Go to Settings → Personal content (called Location & privacy in some versions)',
    '點「匯出時間軸資料」': 'Tap Export Timeline data',
    '選「儲存到檔案」，檔名通常是 location-history.json': 'Choose Save to Files. The file is usually named location-history.json',
    '打開手機的「設定」（不是在地圖 App 裡）': 'Open your phone’s Settings (not the Maps app)',
    '進入「位置」→「定位服務」→「時間軸」': 'Go to Location → Location services → Timeline',
    '點「匯出時間軸資料」，再按「繼續」': 'Tap Export Timeline data, then Continue',
    '存到「下載」資料夾，檔名通常是 Timeline.json（中文手機可能是「時間軸.json」）': 'Save it to Downloads. The file is usually named Timeline.json',
    '2. 上傳檔案': '2. Choose the file',
    '[ 上傳檔案 ]': '[ Choose file ]',
    '檔案只在你的瀏覽器裡處理，不會上傳。': 'Files stay in your browser, never uploaded.',
    '地圖從 EOX 下載，對方會知道載入的區域。': 'Maps load from EOX, which sees the areas.',
    '預覽前 5 秒': 'Preview 5 sec',
    '開始製作': 'Create video',
    '進度': 'Progress',
    '行程設定': 'Trips',
    '年份': 'Year',
    '影片標題': 'Video title',
    '我飛去了哪裡？': 'Where did I fly?',
    '依日期排序': 'Sort by date',
    '增加行程': 'Add a flight',
    '家的設定': 'Home',
    '家在哪裡': 'Where is home',
    '多近算到家 km': 'Counts as home within km',
    '降落拉近秒數': 'Landing zoom, sec',
    '閃爍停留秒數': 'Stop at home, sec',
    '家的視野 km': 'Home view width, km',
    '旋轉角度': 'Rotation, degrees',
    '參數設定': 'Video options',
    '時間（秒）': 'Timing (seconds)',
    '起飛拉近': 'Takeoff zoom',
    '每段飛行': 'Each flight',
    '降落拉近城市': 'Landing zoom to city',
    '城市旋轉停留': 'Rotate over city',
    '結尾拉遠': 'Final zoom out',
    '全景停留': 'Hold final view',
    '鏡頭與外觀': 'Camera and style',
    '飛行視野 km': 'Flight view width, km',
    '城市視野 km': 'City view width, km',
    '城市旋轉角度': 'City rotation, degrees',
    '結尾畫面': 'Final view',
    '全部航線': 'All routes',
    '整個世界': 'Whole world',
    '畫面比例': 'Aspect ratio',
    '直式 9:16': 'Portrait 9:16',
    '方形 1:1': 'Square 1:1',
    '橫式 16:9': 'Landscape 16:9',
    '飛機顏色': 'Plane color',
    '航線顏色': 'Route color',
    '飛機大小': 'Plane size',
    '目的地閃爍': 'Pulse at destination',
    '顯示累計里程': 'Show total distance',
    '結尾顯示統計': 'Show stats at the end',
    '結尾標出城市': 'Label cities at the end',
    '暗色地圖': 'Dark map',
    '[ 背景音樂 ]': '[ Background music ]',
    '點這裡選音檔（可略過）': 'Choose an audio file (optional)',
    '下載影片': 'Download',
    '分享影片': 'Share',
    '{0}附近': 'Near {0}',
    '{0}（{1} 段）': '{0} ({1})',
    '{0} 年有 {1} 段飛行': 'Flights found in {0}: {1}',
    '{0} 年沒有飛行紀錄，可以到「行程設定」按 + 新增': 'No flights found in {0}. You can add some with + under Trips',
    '放進影片': 'Include in video',
    '刪除這段行程': 'Delete this flight',
    '出發地': 'From',
    '目的地': 'To',
    '出發地名稱': 'Origin name',
    '目的地名稱': 'Destination name',
    '日期': 'Date',
    '使用這個座標': 'Use these coordinates',
    '{0}，可輸入城市、國家或機場代碼': '{0}: type a city, country or airport code',
    '只改名稱，位置仍是{0}': 'Rename only, location stays {0}',
    '找不到，試試英文、機場代碼，或「名稱 緯度,經度」': 'No match. Try an airport code, or “name latitude,longitude”',
    '找不到「{0}」，這段先不會放進影片': 'Couldn’t find “{0}”, so this flight is left out of the video',
    '拖曳或按上下鍵調整順序': 'Drag, or press up and down, to reorder',
    '讀不懂這個檔案，請選時間軸匯出的 JSON': 'Couldn’t read this file. Please choose the JSON exported from Timeline',
    '{0} 年': '{0}',
    '累計 {0} km': '{0} km in total',
    '共飛了 {0} 段': 'Total flights: {0}',
    '共飛了 {0} 段，去過 {1} 個城市': 'Flights: {0}, cities: {1}',
    '離家最遠：{0}（{1} km）': 'Farthest: {0} ({1} km)',
    '總里程繞地球 {0} 圈': '{0} times around the Earth',
    '已暫停，請回到這個畫面': 'Paused. Please come back',
    '剛才離開了畫面，已從中斷的地方接著錄': 'You left the page. Recording picked up where it stopped',
    '完成，但中途離開過畫面，請播放一次確認': 'Done, but you left the page midway. Play it once to check',
    '預覽結束，下面是之前做好的影片': 'Preview finished. Your earlier video is below',
    '沒看到分享選單？這個瀏覽器可能不支援，請改用「下載影片」，再從相簿或檔案分享': 'No share menu? This browser may not support it. Use Download, then share from your photos or files',
    '正在開啟分享選單…': 'Opening the share menu…',
    '無法分享（{0}），請改用「下載影片」，再從相簿或檔案分享': 'Couldn’t share ({0}). Use Download, then share from your photos or files',
    '請至少勾選一段航程，並選好目的地': 'Select at least one flight that has a destination',
    '這個瀏覽器不能錄影，請用 Chrome 或 Safari': 'This browser can’t record video. Please use Chrome or Safari',
    '準備中': 'Getting ready',
    '載入地圖中': 'Loading maps',
    '地圖 {0}/{1}，接著錄影約 {2} 秒': 'Maps {0}/{1}, then about {2} sec of recording',
    '地圖 {0}/{1}，接著預覽約 {2} 秒': 'Maps {0}/{1}, then about {2} sec of preview',
    '錄製中，請停留在這個畫面': 'Recording. Please stay on this screen',
    '預覽中': 'Previewing',
    '錄製中，請停留在這個畫面（{0} 張地圖沒載到，部分會較模糊）': 'Recording. Please stay on this screen (map tiles missing: {0}, some areas may be blurry)',
    '預覽中（{0} 張地圖沒載到，部分會較模糊）': 'Previewing (map tiles missing: {0}, some areas may be blurry)',
    '{0}%　剩下約 {1} 秒': '{0}%, about {1} sec left',
    '完成': 'Done',
    '預覽結束': 'Preview finished',
    '完成，可以直接播放或暫停': 'Done. Play or pause it right here',
    '完成的影片': 'Finished video',
    '製作失敗：{0}': 'Couldn’t create the video: {0}',
};
const EN_CITY = { '台灣': 'Taiwan', '高雄': 'Kaohsiung', '新加坡': 'Singapore', '吉隆坡': 'Kuala Lumpur', '峇里島': 'Bali', '曼谷': 'Bangkok', '清邁': 'Chiang Mai', '東京': 'Tokyo', '大阪': 'Osaka', '福岡': 'Fukuoka', '沖繩': 'Okinawa', '札幌': 'Sapporo', '首爾': 'Seoul', '釜山': 'Busan', '香港': 'Hong Kong', '澳門': 'Macau', '上海': 'Shanghai', '北京': 'Beijing', '胡志明市': 'Ho Chi Minh City', '河內': 'Hanoi', '峴港': 'Da Nang', '馬尼拉': 'Manila', '普吉島': 'Phuket', '杜拜': 'Dubai', '倫敦': 'London', '巴黎': 'Paris', '法蘭克福': 'Frankfurt', '洛杉磯': 'Los Angeles', '舊金山': 'San Francisco', '紐約': 'New York', '雪梨': 'Sydney' };
let lang = 'zh';
try {
    if (localStorage.getItem('lang') === 'en')
        lang = 'en';
}
catch { } // 無痕模式可能不能讀，就用中文
const t = (key, ...args) => (lang === 'en' ? EN[key] ?? key : key).replace(/\{(\d)\}/g, (_, i) => args[i]);
// 狀態文字記住原文和代入值，切換語言時才能重新顯示
const said = new Map();
function say(id, key, ...args) {
    said.set(id, [key, ...args]);
    document.getElementById(id).textContent = t(key, ...args);
}
// 頁面上固定的文字：載入時記下中文原文
const fixed = [];
(function collect(node) {
    if (node.nodeType === 3) {
        const key = node.data.trim();
        if (EN[key])
            fixed.push(() => node.data = t(key));
        return;
    }
    if (node.id === 'lang')
        return;
    for (const a of ['aria-label', 'data-t'])
        if (EN[node.getAttribute?.(a)]) {
            const key = node.getAttribute(a);
            fixed.push(() => node.setAttribute(a, t(key)));
        }
    [...node.childNodes].forEach(collect);
})(document.documentElement);
function showLang() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
    fixed.forEach(f => f());
    said.forEach((v, id) => document.getElementById(id).textContent = t(...v));
    document.getElementById('lang').setAttribute('aria-checked', String(lang === 'en'));
}
