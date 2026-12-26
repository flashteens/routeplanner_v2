# 驗證紀錄

日期：2026-10-02。實際執行環境為 Node.js 25.2.1、Playwright 1.55.1、Chromium Headless Shell 140.0.7339.186。

## 已通過

- `npm test`：47 項測試全數通過（16 項既有回歸測試 + 13 項 RoFT／編輯器案例 + 6 項轉折點／台北官網／車站格式案例 + 12 項復原紀錄案例）。比對所有支援交通選項下未修改的舊版路段、方向及時間，以及未涉及已修正路線的抽樣站對；RoFT 另驗證 6 號線預設北環與特殊礦車的兩種順序、同月台換車計數、YYL 合併、B1 僅供下車及直通 L7、地獄站位、四方向折線、快速／普通車共線偏移、方向與里程預設值。新增案例核對單次新增只產生一個轉折點、台北 119 個既有站名／站碼、排版重建、轉乘站主幹相對位置及全程／區間車共用線形。環狀輕軌支線核對主線 displayLineId、共用線形及零轉乘直通；車站格式驗證三種大小、八個方向、舊文件相容及不合法 symbol。保留座標、多語搜尋、官方票價、錯誤參數及不合法 JSON 驗證。
- `npm run build`：正式版 React / Vite 建置成功。
- `npm run verify`：四套系統 API 與共用路由的 JSON 結果一致；CORS、錯誤參數、伺服器 HTML 及 JSON-LD 正常。
- Headless Chromium：多語及座標搜尋、地圖選站與路徑 highlight、旅程縮放與站名完整顯示、複製文字、三語切換、Preview 主題及手機排版通過；沒有未處理的頁面 JavaScript 錯誤。
- Editor：修改站名、實際滑鼠拖曳車站與轉折點、右鍵刪除轉折點、保留原始遊戲座標與里程、JSON 載入／儲存、無效 JSON 保護，以及試算後返回編輯器的資料保留通過。新增區間在修改路線與車站後推算方向／里程、保留手動方向覆寫、切換轉乘時里程歸零，也已通過瀏覽器操作驗證。
- Editor 操作回歸：按下車站（含略微拖動）及站名會同步切換左側設定；symbol 型態／方向能修改、復原及重做。中英文站名拖曳保留抓取偏移並切換八方向，且不更動車站位置；縮放時站名與站點的畫面間距不變。側欄及 Shift 點選都僅新增一個轉折點；實際按鈕操作放大至超過 64 倍，編輯器上限為 128 倍。台北地圖只顯示實體路線及支線的圖例。
- 未下載保護：儲存到文字框仍提醒、切換系統的取消／接受、透過連結離開的原生 beforeunload、未提交草稿關閉視窗後取消、下載 JSON 後清除提醒，以及後續修改重新提醒通過。
- 復原紀錄：核心測試驗證混合移動方式的分組、不同目標／屬性分組、重做分支清除、100 組上限、零變更組別移除、車站刪除的連接／別名／票價與清單順序還原、無效 before／after、非法動作／資料鍵及無效歷史鏈。每次載入、回放與匯出前都驗證可行性，失敗保留原資料；損壞 JSON 保留可驗證的連續後段、無法回放的未來紀錄與外層結構捨棄、回放失敗後正常新增紀錄及替換重做分支亦通過。
- 瀏覽器復原流程：方向鍵及滑鼠移動 A、移動 B、修改 B 站名分為三組，可逐組復原／重做；快捷鍵重做、無效站名草稿保留、取消草稿、新修改清除重做分支、JSON 重載保留歷史位置、清除紀錄的取消／確認及保留路網通過。切換搭乘／轉乘時草稿不會串到其他欄位。損壞 JSON 的拒絕／部分載入選擇、保留紀錄的重做，以及模擬執行中紀錄損壞後拒絕復原、繼續編輯並正常復原／重做亦通過。
- 離線：斷網後重新整理、站名搜尋、地端路由及語言切換通過。切換 FTMC → TRTC 後，路網快取只包含 `/data/trtc.json`；三語文件都已快取。
- `routeplanner_old/` 全部 1,437 個檔案與實作前 SHA-256 一致。

桌面 viewport 為 1440 × 1000，手機為 390 × 844。WSL 測試瀏覽器唯讀使用主機既有的中日文字型，字型索引快取保存在 `.browser-cache/`。

本機截圖由驗證程式產生，位於 `test-results/planner-desktop.png`、`planner-mobile.png`、`editor-desktop.png`、`roft-map.png`、`roft-line6.png`、`taipei-official-layout.png` 及 `editor-history.png`；這些產物不加入 Git。

## 容量與範圍

瀏覽器及附屬測試快取約 326 MiB。整個新版目錄約 566 MiB，包含約 60 MiB 的 `node_modules/`、175 MiB 的 `.npm-cache/` 以及建置與截圖；這些開發產物不需要隨正式網站發布。

路由比對包含所有支援選項的完整邊集合，站對則採固定抽樣，未宣稱窮舉全部站對。測試涵蓋本機正式模式，尚未部署外部主機，也未建置 Docker image。

## 搬機後的舊檔檢查範圍（2026-10-03）

經使用者確認，舊網站雜湊檢查排除 `.git/` 下的版本控制與工具設定，仍以原始 `docs/legacy-hashes.json` 基準檢查其餘全部檔案；不重建基準，也不修改舊專案。搬機核對時，1,437 個基準項目中唯一差異是 `.git/sourcetreeconfig.json`；65 個非 `.git` 檔案全部一致。上述 2026-10-02 驗證結果是原電腦紀錄，不代表新電腦已完成完整驗證。

## 公開測試改善驗證（2026-10-03）

本次環境為 Node.js 22.22.1、Playwright 1.55.1、Chromium Headless Shell 140.0.7339.186。主機是 Ubuntu 26.04；保留 lockfile 的 Playwright 版本，安裝及驗證時以 `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64` 使用其 Ubuntu 24.04 瀏覽器版本，並補齊 `libnspr4`、`libnss3`、`libasound2t64`。中日字型仍唯讀使用 Windows 主機字型。這些是本機測試準備，不是網站執行相依。

- `LEGACY_ROOT=../routeplanner_old_copy/htdocs/mcsubwaymap npm test`：51 項通過、0 失敗、0 跳過，包含舊版路由比對及新增的呈現／自訂頁尾歷史測試。移除預設偏好後，舊版比對仍依條件名稱對應原始選項，避免索引偏移造成錯誤比對。
- `npm run build`：正式建置成功。
- `LEGACY_ROOT=../routeplanner_old_copy/htdocs/mcsubwaymap PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64 npm run verify`：API、CORS、參數、爬蟲文字頁、原有瀏覽器互動及離線流程全部通過；四套系統、三種語言的主要連結、非官方標題及四種偏好均已核對。
- 單選起點或終點時的多語站名、代碼、XYZ、可搭乘路線及 RoFT Wiki 搜尋連結，地圖起訖模式切換，以及附圖案例的三語走道／直通措辭通過。文字路線頁使用同一套措辭。
- 編輯器只保留開檔／下載，檔案讀取完成前停用按鈕；驗證使用實際 JSON 檔案載入與下載，保留無效內容保護、草稿、歷史修復、復原／重做及未下載提醒。JSON 頁尾說明可編輯、預覽並復原。
- 390 × 844 Chromium 觸控模擬：透過原生 CDP touch events 驗證查詢頁雙指放大／縮小、縮放中心維持、編輯器從車站開始雙指縮放不移動車站或新增歷史，以及縮放後單指拖曳車站可復原。手機編輯器地圖在設定欄之前，控制鈕移到圖外，避免選站後地圖位移及控制鈕遮住端點站。這是 Chromium 觸控模擬，不代表已在所有實體手機或 Safari 上驗證。
- 排除 `.git/` 後，65 個舊網站檔案均符合原始 SHA-256；未改動舊專案，未執行資料遷移。

新增截圖為 `test-results/planner-touch.png` 與 `test-results/editor-touch.png`，不加入 Git。此次僅執行本機驗證與提交，沒有 push 或觸發 Render 部署。


## 共線彎道排列驗證（2026-10-04）

繪圖由現有站點位置與控制點推算共線區間；跨轉彎傳遞一致方向，連續直線保留固定排列位置，偏移線以交點接圓角。跨車站的同線彎道由兩條 edge 分攤同一條二次曲線，避免接縫。繪圖副本會合併放不下圓角的微小折角／短斜角，省略站點符號下的短接入段；縮小到總覽時，平行間距不超過既有圓角半徑。上述處理不新增 JSON 欄位，也不改動車站位置、XYZ 或可編輯的控制點。

- `LEGACY_ROOT=../routeplanner_old_copy/htdocs/mcsubwaymap npm test`：57 項通過，0 失敗、0 跳過。新增 6 項曲線幾何測試，檢查八個旋轉方向及鏡射、正反向連線、不同 edge 順序、跨站接合、普通／快車部分共線、微小折角、真正分岔及互不連接的直線。
- 正式版與預覽版 RoFT 全路線一起計算，對 X3 的 GB–FH、FH–DG 共線車種取樣曲線並檢查交點；涵蓋要求間距 2、5、10、25、50（超出圓角半徑時使用繪圖上限）。輸入 JSON 前後完全一致。
- `npm run build` 與完整 `npm run verify` 通過，包括既有桌面與手機觸控、編輯器節點拖曳／新增／復原及 JSON 讀寫、離線重新載入。65 個非 `.git` 舊網站檔案雜湊均符合原基準。
- `test-results/x3-curves.png` 是全路線計算後只顯示 X3 的本機 Chromium 截圖，供對照彎道；不加入 Git。Service worker 更新至 `ftmc-v2-8`，讓使用者取得新版繪圖程式。

驗證環境沿用 Node.js 22.22.1 與既有 Playwright／Chromium。此次只在本機修改與提交，未 push 或部署 Render。


## 站點與站名 rendering 驗證（2026-10-05）

- 未勾選顯示站名時，M／I／L 分別在 3／6／12 倍縮放顯示；手動勾選、起訖站、hover 與編輯選中仍顯示名稱。八方向的標籤距離以單位向量計算，避免對角線增加至 sqrt(2) 倍；延展標記的標籤從實際邊界保留 7 像素間距。
- 從實際 SVG 路徑推算停靠點，校正圓角處的車站標記。中型站使用可旋轉長圓形／圓角矩形，大型站擴大圓形；形狀只由 incident edges 的停靠點決定。未停靠的經過線在標記外避讓。總覽時根據鄰站距離限制最小標記尺寸，以免吞掉附近站點；仍覆蓋所有停靠點。
- 共用短站點接入段不再把兩段 FT 環狀線拉出 V 字形。這些計算只用 rendering 副本，沒有改動任何 JSON、車站 XYZ 或編輯控制點。
- 新增 8 項測試，涵蓋站名門檻／強制顯示、八方向距離、圓角站點、中型／大型標記與 passing edge 避讓，以及正式／預覽版 NWM、GH、GB、WS03、WS04。實際路線檢查涵蓋 units 0.125、1、2、4、16、32；覆蓋停靠線並對未停靠路線做線段取樣，確認沒有進入上述中大型站標記。另包含彎曲的經過線。
- 新增瀏覽器驗證逐次放大時實際出現的 station type、勾選顯示全部、站點 SVG 類型及 JSON 下載。`test-results/stations-north.png`、`stations-central.png` 是實際 SVG 的北方森林與中心地區截圖；只平移 SVG viewBox 取景，維持原來的縮放比例，不加入 Git。
- `npm run build` 及完整 `npm run verify` 通過，包含桌面、手機原生 pinch、編輯器操作／歷史／檔案讀寫、離線載入與 65 個舊網站雜湊。既有標籤測試改為量測延展標記邊界的間距；控制點右鍵測試改點重疊圓形仍露出的部分。

本次測試入口合計 65 項，其中 63 項通過、2 項既有預覽資料比對失敗。`npm test` 在第一個檔案失敗後中止，其餘測試檔已逐一執行。兩個失敗都來自本次之前已提交的 `0d9b22e`：HEC → WS05 的 WS 路線改為 30 秒，與舊版 27.5 秒不同；`e01075` 的原始 points 有非正交／45 度段。後者亦用 HEAD 原始 map-geometry.js 在 `/tmp` 重跑確認相同失敗。保留使用者已提交的 JSON 修改，沒有改路由或放寬既有斷言。Rendering 會對原始 points 補出正交／45 度線段。

Service worker 更新至 `ftmc-v2-9`。環境沿用 Node.js 22.22.1、Playwright 1.55.1 與 Chromium。僅本機修改與提交，未 push 或部署。


## 避讓路線的四種斜率與圓角（2026-10-05）

移除橢圓取樣後以小直線串接的避讓方式。改由原 SVG 的二次曲線控制點還原轉折，再以可視格點搜尋規劃水平、垂直、正／負 45 度的繞行路徑，使用既有 `roundedPath` 與 `map.cornerRadius` 接合。避讓預留圓角空間，並檢查圓角後的路徑不穿入站點。無須避讓的 edge 保留原 SVG 字串，編輯 JSON 與站點修正機制不變。

- `map-stations` 9 項測試通過。正式／預覽版全路線在 units 0.125、1、2、4、16、32 下逐段檢查實際 SVG 的 L 指令，只允許四種斜率，並保留停靠端點覆蓋與未停靠線的站點排除檢查。
- 新增中型／大型站八方向旋轉、圓角半徑 3／12／24 的避讓案例，確認直線斜率、Q 圓角存在且切入距離不超過設定半徑、起終點不變、曲線位於站點外。曲線本身沿用圓角，因此曲線切線不受四種直線斜率限制。
- 共 37 項 rendering、editor-map、editor-history 與 presentation 測試通過；`npm run build` 與完整瀏覽器驗證通過，新增實際頁面 SVG 直線斜率檢查。手機 pinch、編輯操作、離線與 65 個舊檔雜湊均通過。前節記錄的兩項既有預覽資料差異仍保留，本次未改路由或 JSON。
- Service worker 更新至 `ftmc-v2-10`。本機修改與提交，不 push。


## 反序共線、小型站接合與大型站外框（2026-10-05）

路線在執行短折角合併、圓角及接合計算前，先以整組節點決定一致的幾何方向；最後反轉 SVG 指令來保留原本的行進方向與單向箭頭。未停靠線避讓亦使用同樣的幾何方向。這使 ABCDEF 與 FEDCBA 共用相同曲線控制點，避免 SAL／SAL2、SAL／SAL0 因反向簡化得到不同線形。原本提供給版面生成與編輯器的 `octilinearPoints` 介面及行為不變。

小型站保留原始路線接合點，不刪除其端點短接入段；兩側的同一條顯示路線可接成共同圓角。南村森林 SE12 的各停靠端點已相接，小型站仍使用半徑 3 像素的圓形，未改成中大型站，也未放大標記。大型站外框改為 3 像素，中型與小型站保持 1.5 像素。

- 40 項 geometry、station rendering、editor-map、editor-history 與 presentation 測試通過。新增任意比例自動折點、短斜角、封閉端點的正反向一致性，以及正式／預覽環線反向支線與 SE12 接合檢查；units 涵蓋 0.125、1、2、8、32。既有 X3 排列、四種直線斜率、圓角與未停靠線避讓仍通過。
- `npm run build` 與完整 `npm run verify` 通過。瀏覽器新增大型站外框是中型站兩倍的檢查，以及 `stations-sal-west.png`、`stations-sal-south.png` 實際 SVG 截圖；截圖放在忽略的 `test-results/`，不加入 Git。手機 pinch、編輯操作、離線、檔案下載與 65 個舊網站檔案雜湊均通過。
- 既有 RoFT 測試單獨重跑為 12 通過、1 失敗；本次開始前的 `56c82f9` 已把預覽版 NX02 的圖上位置改為 (-484, -143)，因此固定舊位置 (-500, 0) 的斷言失敗。前節的路由時間資料差異仍未處理。本次保留既有 JSON，不改路由，也不放寬既有資料斷言。

Service worker 更新至 `ftmc-v2-11`。未改 JSON 結構或內容；只做本機修改與提交，不 push。


## 空白地圖編輯器（2026-10-05）

`/editor?conf=_blank` 及編輯器右上角的「(空白地圖)」會建立一份獨立、符合 schemaVersion 2 的空文件。共用工廠提供伺服器 HTML 與瀏覽器初始資料，不新增第五個公開 JSON 或系統登錄；查詢首頁與 API 清單仍為原本四套地圖。空白文件可下載、重新開啟及在編輯器內試算，重新整理會回到空白，編輯成果仍須下載保存。

車站、路線與路段的新增規則抽出為編輯器與單元測試共用函式。瀏覽器三站兩段的試算發現既有方向推算在 90° 轉彎處可能改用不同方位代碼，使同一條線無法直通；已讓相接的既有行車方向優先於幾何方位，仍保留既有不透明方向代碼及 XYZ 里程推算。

- 新增 8 項單元測試：空文件驗證與渲染、文件彼此獨立、不完整路網的新增防護、先加站或先加線與初始重疊站位、移動站位／折點／雙向試算、Undo 回到空白與 Redo／JSON 往返、不合法或重複 ID，以及同線轉彎直通。`node tests/blank-editor.test.js` 全部通過，並納入 `npm test`。既有 editor-map、editor-history、geometry、station rendering 與 presentation 測試亦通過。
- 既有 RoFT 測試重跑為 12 通過、1 失敗；仍為前節記錄的 NX02 位置資料與固定舊斷言不符。本次未修改四套地圖 JSON 或既有資料斷言。
- `npm run build` 與完整 `npm run verify` 通過；新增實際瀏覽器三語直接入口、首頁隱藏／編輯器切換、過早新增路段防護、三站兩段加折點、Undo／Redo、JSON 下載重開、同線轉彎試算及離線重新載入／新增車站。瀏覽器無 JavaScript runtime error，也未請求不存在的 `/data/_blank.json`。實際編輯截圖為忽略的 `test-results/editor-blank.png`。65 個舊網站檔案雜湊不變。

Service worker 更新至 `ftmc-v2-12`，空白地圖直接使用本機文件，不抓取不存在的 JSON。只做本機修改與提交，不 push。


## 方向文字與批次套用（2026-10-06）

編輯器在正反向方向代碼下方新增可展開的方向文字，中英文欄位有範例 placeholder；既有日文與其他語言從 JSON 物件鍵值動態顯示。文字維持選填。批次按鈕依實際 `lineId`、方向代碼及不同路段數量更新，包含相同組合的 `directionLabel` 與 `reverseDirectionLabel`，不以 `displayLineId` 合併不同服務路線。確認訊息依完整語言物件分組，優先顯示目前語言，只有同文字而其他語言不同時才補一種其他語言。接受後覆蓋全部語言，整批記錄為一個可 Undo／Redo 的操作；取消不修改資料或歷史。

使用者確認：搭車正向必填，只有雙向搭車要求反向必填；步行正反向均選填，但任何有填的正反向代碼都不可相同。UI 顯示欄位錯誤並阻擋無效草稿；匯入的無效方向可繼續修正，但不可下載或試算。既有 JSON schema 與路由不變。

- 新增 9 項 `editor-directions` 單元測試全部通過：必填／不可重複、路線＋方向範圍、跨正反向覆蓋與其他欄位不變、空白 optional 文字、各語言的確認分組、一次 Undo／Redo／JSON 歷史、實際 RoFT SAL_CCW 範圍、步行與單向／雙向例外。既有空白編輯器、history、editor-map、geometry、station rendering、presentation 測試也通過。
- `npm run build` 與完整 `npm run verify` 通過。瀏覽器檢查中英日欄位、收合預設、placeholder、確認列出相同中文但不同英文的內容、取消與覆蓋、正反向交叉套用、其他路線與方向不變、一次 Undo／Redo、下載驗證、步行選填與不可重複、單向與雙向反向必填、手機無橫向溢出；無 JavaScript runtime error。手機截圖在忽略的 `test-results/editor-directions-mobile.png`。65 個舊檔雜湊不變。
- 未修改四套地圖 JSON，也未修改抵達後方向欄位或路由演算法。前述 NX02 位置與路由時間的既有測試資料差異仍保留。Service worker 更新至 `ftmc-v2-13`，只做本機提交，不 push。

抵達後方向欄位目前只有以下 RoFT 路段使用，台北捷運與 Newisle 沒有設定：

| 行進方向 | 路線 | 正式／預覽路段 ID | 上車方向 → 抵達後方向 |
| --- | --- | --- | --- |
| 翡翠平原 EP → 翡翠西站 YY02 | YYL | e00419／e00426 | YYL_E → YYL_W |
| 駱駝島 CMI → 甘蔗北鎮 NSV | L6 | e00614／e00622 | L6_CAMEL → L6_S |
| 駱駝島 CMI → 起司狗旅館 CH | L6 | e00615／e00623 | L6_N → L6_S；反向 CH → CMI 明確設定 L6_CAMEL → L6_CAMEL（與省略時相同） |
| 神鎬之碑 YY03 → 翡翠西站 YY02（反向） | YYL | e01088／e01087 | YYL_BRANCH_E → YYL_W |


## 撤回 arrival 文字，改為代碼欄位圖解（2026-10-06）

使用者要求查核 arrival 文字是否由查詢頁使用。搜尋顯示新增文字只在編輯器、資料驗證與測試被讀寫；`shared/router.js` 使用 arrival 代碼切換抵達後的方向狀態，產生查詢步驟時仍只讀一般 `directionLabel`／`displayDirectionLabel`。因此以本機 revert commit `a97622c` 完整撤回 `cdcba4a`，包括 arrival 文字、批次與額外驗證，恢復原本兩個 optional 代碼欄位。四套 JSON 不變。

原本正向與反向 arrival 代碼標籤右側加入問號按鈕，以三語說明其直通用途、留白時沿用 direction／reverseDirection，以及不直接顯示在查詢結果的性質。簡單 inline SVG 用 9 字形環線＋幹線展示 A → J 的 IN 行車狀態在 J 改為 LOOP，繼續直通 J → B。圖例有語言化的圖像描述與說明文字，不改路由或資料結構。

滑鼠停留可展開、移開收合；點擊可固定或收合。手機以點擊開關，並可用關閉按鈕或點外部關閉；鍵盤可開啟，Escape 關閉。問號與輸入 label 分開，閱讀說明不會編輯資料、操作歷史或增加未儲存狀態。

- 既有方向文字、空白地圖、編輯歷史、editor-map、geometry、station rendering 與 presentation 測試通過，`npm run build` 與完整 `npm run verify` 通過。
- 新增 `verify-arrival-help.js`：三語滑鼠停留與鍵盤操作、兩個原欄位值及 optional 行為不變、9 字形 SVG／圖像描述、閱讀不產生歷史或未儲存狀態；真實 touch context 驗證點擊開關、關閉按鈕、點外部收合及手機無水平溢出。手機截圖在忽略的 `test-results/editor-arrival-help-mobile.png`。無 JavaScript runtime error，65 個舊檔雜湊不變。

Service worker 更新至 `ftmc-v2-15`，避免 revert 暫時回到舊快取版本。既有資料比對差異仍保留。只做本機提交，不 push。

編輯器欄位說明檢查涵蓋三語搭乘／步行／站內轉乘時間、反向時間、係數斜率、條件式時間、系統設定的三個 JSON 欄位，以及手機點選、畫面邊界、說明文件部署網址與閱讀後不產生編輯紀錄。WS 的正反向時間另以所有查詢選項組合驗證。

2026-10-07：上述欄位說明瀏覽器驗證與 65 個舊網站檔案雜湊檢查通過。完整 `npm test` 的既有預覽版 NX02 站位斷言仍預期 `(-500, 0)`，但目前 JSON 為 `(-484, -143)`，因此該項失敗；本次未變動此站位或斷言。四套 V1 路由比對、新增 WS 時間測試及其餘七個單元測試檔均通過。

2026-10-07 更新：NX02 站位為作者手動調整的預期資料，移除固定座標斷言。路段斜率改檢查 renderer 自動補線後的 octilinearPoints，允許編輯錨點使用任意位置；保留 Beno 對應覆蓋率及地獄車站相對位置驗證。含 V1 比對的完整 `npm test` 已全部通過。


## 編輯器連接、轉乘圖與熟悉程度（2026-10-10）

連接新增使用遞增 `eNNNNN` ID，納入現有資料及保留的 Undo／Redo ID。起訖站沿用查詢頁車站搜尋（名稱、代碼、別名、遊戲 XYZ 距離）；未選定／無效草稿不會清空端點，也不能被下載。三個頁籤各自使用符合其搜尋功能的提示。新增車站使用目前地圖可視中心，保持既有縮放與平移。

切換 kind 時整筆清理不適用欄位並記錄單次 Undo。驗證與路由忽略匯入 transfer 的 ride/walk 殘留欄位。轉乘圖忠實保留不帶方向的路線 ID、帶方向的路線 ID、站內及站外節點，沒有新增或合併端點；按路段 ID／端點排序固定位置，選擇與時間不影響排版。支援點選、鍵盤、縮放、平移、單雙向箭頭、異向時間、站外步行清單與手機備援選單。

四套 JSON 改用 `delayWhenUnfamiliar` 與 V1 共用公式 `time * (0.2 * coefficient + 0.8) + 5/3 * (coefficient - 1)`；正反向及 variants 同樣適用，舊 JSON 斜率仍可讀取。保留既有會延誤的站外步行，補正預覽版 DR 六條連接的延誤設定。依使用者確認，北捷 e00316／e00320 基本步行秒數去掉 V1 誤加的 30 秒，改為 600／360 秒；V1 保持現狀。車站、路線、連接 ID、座標、實際端點與地圖線形和 HEAD 完全相同；僅清除各 kind 不使用的殘留欄位。欄位說明與資料文件已更新。

新增 9 個單元測試，完整 96 項含 V1 路由對照通過。瀏覽器驗證涵蓋自動 ID、XYZ 搜尋與無效草稿、transfer 清理與 Undo／Redo、完整端點與排版穩定、可視中心新增車站及手機寬度；桌機與手機截圖為忽略的 `test-results/editor-transfer-graph*.png`。搜尋欄位初始值與外部更新在畫面呈現前同步，避免快速輸入被初始站名覆蓋。

舊網站唯讀雜湊基準只更新作者本次新增 DR／修正資料所改的 `preview/config.ftmc.json` 與 `preview/ft_mcsubway.js`；本次工作沒有修改任何 V1 檔案，檢查仍排除 `.git/`。Service worker 更新至 `ftmc-v2-17`。僅本機修改與 FlashTeens 本機提交，不 push。

完整 `npm run build`、`npm test`、`npm run verify` 均通過，65 個 V1 網站檔案符合唯讀基準。


## 車站／路段批次編輯與車站連接警示（2026-10-17）

依使用者確認的五項設計，加入 CSV 原地批次編輯：全站清單、單條路線的搭乘／步行清單、單站轉乘清單。第一步編輯，第二步完整列出新增／修改／刪除與前後值，確認後才原子套用為單一 Undo／Redo 群組。保留原編號的路段不改轉折點，未列出的資料保留；新編號採既有規則並避開此次明確指定的編號及保留歷史。刪站比照原編輯器連帶清理相關路段、別名與票價參照，全部列在確認頁。CSV 語法、跨範圍覆蓋、重複編號、參照、數值、JSON 與方向檢查不通過時不套用。清空條件式時間的行為與一般編輯器相同。對話視窗明確提示 CSV 不是完整地圖備份、完整資料仍須下載 JSON。

新增站以最多五個既有鄰站的三維遊戲距離做平方反比加權，推估圖中 XY；不讓新站順序或已刪參考站影響估算。缺少座標／參考站時採開啟視窗當下的地圖中心，確認頁加註需手動核對。既有站改遊戲座標仍保留圖中位置。

編輯器新增地圖三角警示與下方可點選清單：沒有到站路段、站內動線分成多組、或部分對外路段沒有接入站內轉乘。檢查站內動線時忽略箭頭方向，依既有路由語意處理不限方向端點與 arrivalDirection；圖形端點仍分開保留。排除同一路線可直接續乘的普通中途站；檢查全部已設定路段，與目前選項無關。只提供提示，不阻擋修改、不變更資料、不出現在查詢頁，也不寫入 JSON。

新增 13 項單元測試，涵蓋 CSV 引號／換行、四套地圖所有清單無變更往返、保留隱藏欄位、k-NN 與無參考座標、整批刪除與單組 Undo／Redo、自動編號、範圍隔離、異常輸入、條件式時間及三種警示。瀏覽器驗證涵蓋第二次確認前不更動資料、返回／取消、無效輸入、路段折點與多語文字、轉乘範圍與編號、警示補齊即時消失、點選警示站名、三語說明、手機邊界／焦點／Escape 與查詢頁隔離。站名顯示的既有測試改為只檢查站名直接子元素，避免把新增的「!」警示當站名。截圖保存於忽略的 `test-results/editor-batch-review.png` 與 `editor-batch-mobile.png`。

舊網站雜湊基準的兩筆預覽檔案已對齊作者先前的 commit `a8865c5`（2026-10-10 13:25:51 +08:00，FlashTeens）：更新地圖連結與 DR02／DR03 標籤方向。該提交早於本次工作；舊專案忽略行尾後沒有未提交內容變動。其餘 63 筆基準不變，仍排除 `.git/`。本次未修改任何 V1 檔案或四套 V2 路線資料。Service worker 更新至 `ftmc-v2-18`。

驗證結果：`npm run build`、109 項單元測試及完整 `npm run verify` 通過，65 筆舊網站唯讀雜湊符合上述基準。最終批次功能另驗證空白地圖省略別名欄位時不會產生無意義的修改；新增 13 項與桌機／手機批次瀏覽器驗證再次通過。僅本機修改與 FlashTeens 提交，未 push。


## 編輯器欄位恢復、連續新增與定位導覽（2026-10-17）

修正兩個起訖站搜尋欄位先清空後互相阻擋的問題：獨立車站選取不再先提交另一個未完成欄位，補齊後自動清除待提交提示。兩端暫時相同時保留編輯器草稿，不提交無效的中間網路狀態，修復後原子提交；取消可恢復原路段。

選取既有搭乘／步行路段後新增，深拷貝適用資料但清空轉折點，以原目的地作新出發站、目的地留白。選取轉乘新增時沿用車站、來源與其他資料，只清空目標。未完成項目以編輯器草稿呈現，可修改文字、時間、勾選及 JSON 欄位；不進入正式地圖、JSON 或編輯歷史。完成後一次新增為單一可復原群組，取消不產生紀錄。未完成時切換項目／頁籤、下載或預覽會提示完成或取消。保留沒有選取既有路段時的原預設行為。

車站頁提供查看既有轉乘／新增第一條轉乘的入口；動線圖提供返回車站按鈕。第一條轉乘取該站對外 ride/walk 的前兩條不同路線 ID，不附方向；只有一條只填來源，沒有則兩者留白。未完整的第一條轉乘沿用草稿流程。清單選取車站與 ride/walk 時地圖只平移，不變更縮放；能容納時顯示整個項目，超過視窗則置入路線中點，已可見不移動。地圖直接選取不重新定位，避免干擾拖曳。線路篩選時仍允許顯示目前清單聚焦的項目。

舊 k-NN 以三維 XYZ 距離加權平均既有圖上位置，會將範圍外的新站拉回舊站群，並讓高度影響結果。改用水平 XZ 找最近五站，分別加權擬合正向的 X→圖中 X、Z→圖中 Y，採局部線性外推；不足或斜率非正值時借用正向尺度並錨定最近站。高度完全不參與。依本次既有資料，菇菇小鎮附近 T01／T02／T03 約為 (3718,91)、(3768,91)、(3818,91)，全部在菇菇小鎮右側且順序正確。測試檢查真實地圖相對順序與高度不影響結果，不將作者未來可調整的站位寫死；獨立合成線性資料驗證兩軸精確換算與單參考站退化處理。

新增 7 項單元測試，涵蓋複製欄位／折點清空、首條轉乘預設、草稿隔離與 Undo、實際反轉案例、線性／退化換算及固定縮放平移。新增瀏覽器驗證涵蓋兩端清空後原值／交換站位恢復、取消不動原資料、未完成項目阻擋匯出／切換、完成新增的 Undo／Redo、ride/walk/transfer 複製、轉乘雙向跳轉與零／一路線預設、校正後站點可見、超長路段中點平移及手機操作。截圖保存於忽略的 `test-results/editor-repairs.png` 與 `editor-repairs-mobile.png`。

四套 V2 路線資料、警示待處理項目及 V1 檔案均未修改，不新增 JSON 欄位。Service worker 更新至 `ftmc-v2-19`。僅本機修改與 FlashTeens 本機提交，不 push。

`npm run build`、116 項單元測試與完整 `npm run verify` 均通過；65 個 V1 檔案符合唯讀雜湊基準。既有批次編輯、離線、方向文字、轉乘圖、站點／路線 rendering 與手機手勢回歸檢查全部通過。


## Shared AI Context and Public V2 Verification (2026-10-21)

- Added `AGENTS.md`, a shared `.agents/README.md`, seven domain-rule files, a decision index, and four accepted decision records. The 14 context Markdown files use English and include code-quality requirements, structural boundaries, and bounded pre-change architecture checkpoints. Relative links and required sections were checked. Decision records distinguish current contracts from historical implementations and rejected alternatives.
- `.gitignore` now allows only the shared context entry/rules/decision Markdown paths while continuing to ignore local skills, lock metadata, personal context, and tool caches. No private V1 code or workstation-specific prerequisite was added to shared context.
- Contributor identity is contributor-specific; the originating owner session still uses FlashTeens. Local-only changes/commits and no unauthorized push/deployment remain the workflow. Runtime packages and the Node/Docker paths are unchanged.
- To make the public-V2 requirement executable, `scripts/verification-context.js` selects the optional legacy file audit. Missing default V1 input now skips only that final audit with an explicit coverage statement; full V2 browser/API/offline/editor checks still run. `--skip-legacy` selects V2-only verification; `--require-legacy` or an explicit `LEGACY_ROOT` requires an available directory unless explicitly skipped. Conflicting flags and explicitly unavailable required sources fail. Existing V1 parity cases remain separate and unchanged.
- Added four audit-mode tests. With no V1 configured: `npm test` reported 120 total, 112 passed, 8 optional V1 comparisons skipped, 0 failed. With the read-only V1 checkout configured: 120 passed, 0 skipped, 0 failed. These counts are this run's evidence, not permanent requirements.
- `npm run build` passed. Default `npm run verify` without a V1 checkout passed all V2 browser/API/mobile/offline/editor scenarios and explicitly skipped the unavailable V1 file audit. `--api-only --skip-legacy` also passed with an intentionally unavailable configured V1 path. A separate `--api-only --require-legacy` run with the real read-only checkout passed API/HTML checks and all 65 protected legacy hashes.
- README distance-display rows were aligned with the author's existing disabled RoFT distance flags. Historical stored-slope and migration descriptions now point to current rules. Network JSON, application/runtime behavior, schema, private V1 source, and existing hash baselines were not changed.
- Inspection also found the pre-existing exact-string service-worker revision replacement mismatch between `server/index.js` and the manually incremented `public/sw.js` version. The offline rules document that cache-version inspection is required; this task did not claim to fix that separate runtime issue.
- No Docker image build or deployment was performed. This work is a local commit only; no push.


## Preview Transfer Repair: RB and SE13 (2026-12-08)

- The owner explicitly authorized synchronized V1/V2 changes to these two preview stations only, overriding the general V1 read-only default for this narrowly scoped task. Release networks and all other stations remain unchanged. The SE13 target typo was clarified to `SAL0 <-> #SE13.4.N` rather than the already-existing SAL connection.
- V1 local commit `5880148` (FlashTeens) adds exactly seven transfer definitions to `preview/ft_mcsubway.js`. All are bidirectional and retain the existing familiarity formula. No V1 release files or other preview files were edited.
- V2 appends `e01293` through `e01299` to `public/data/ftmc_preview.json`, copying the corresponding existing transfer settings without renumbering/editing any old edge. Base/reverse seconds are equal:

| Station | Added transfer | Seconds | Existing reference |
| --- | --- | ---: | --- |
| RB | RHL6 <-> SAL2 | 15 | SAL2 <-> RHL |
| RB | RHL6 <-> L1 | 17.5 | L1 <-> RHL |
| RB | SAL <-> L1 | 17.5 | L1 <-> SAL2 |
| RB | SAL <-> RHL | 15 | SAL2 <-> RHL |
| RB | SAL <-> RHL6 | 15 | SAL2 <-> RHL |
| SE13 | SAL0 <-> Z2:E | 20 | Z2:E <-> SAL |
| SE13 | SAL0 <-> #SE13.4.N | 15 | #SE13.4.N <-> SAL |

- New transfers use `delayWhenUnfamiliar: true`, zero distance/fare, and the shared formula. No additional unrestricted/westbound Z2 direct transfer was introduced. Existing SAL transfer relations remain intact.
- Added a V2-owned regression case for exact transfer pairs, inherited seconds, reverse direction, familiarity coefficients, and route usability in both directions. The complete suite with V1 configured passed: 121 tests, 0 skipped, 0 failed, including legacy option-profile/route comparisons. Production build passed.
- A before/after audit confirmed exactly seven appended V2 edges with every pre-existing V2 field/edge unchanged. Both target warnings disappeared; the complete warning entries for every other station are identical to the pre-task snapshot. The same audit found only the authorized V1 preview source changed among all protected legacy files.
- A focused production browser check confirmed both target transfer graphs contain eight edges, preserve the required literal route/direction nodes, have no target warning markers/list entries, retain other warnings, and produce no JavaScript errors. Screenshots are ignored artifacts at `test-results/preview-transfers-RB.png` and `preview-transfers-SE13.png`.
- The SHA-256 baseline was advanced only for the explicitly authorized `preview/ft_mcsubway.js` change in V1 commit `5880148`; all other hash entries remain unchanged. This documents an intentional owner-requested V1 update, not an attempt to conceal an unauthorized write.
- Both repositories use local commits authored/committed as FlashTeens. No push or deployment was performed.

Post-update strict API/HTML verification and the 65-file legacy audit passed with the one authorized baseline change. Both working-tree scopes were checked; release files remain unchanged.


## Preview Notchland Subway Lines: NV/NVX and NY/NYX (2026-12-26)

- The owner explicitly authorized synchronized V1/V2 preview-only additions for Notchland Subway Vermilion Line (`NV` commuter `#ee8888`, `NVX` express `#f4aaaa`) and Yellow Line (`NY` commuter `#e8ee44`, `NYX` express `#f4ff66`), plus station `NV12` Scatsnow Community (alias `NY12`, coordinates `(-930, 42, 450)`, estimated map position `(-397, 216)`, `symbol: "I-5"`) and interior transfer lobby `#PV.B3F` (Notchland Subway Transfer Lobby). `NV-11` remains omitted while under construction; release networks remain unchanged.
- Existing station codes updated: `NV` (`+NV-10`), `PV` (`+NV-13`, `+NY-13`), `BX_SP` (`+NY-11`, upgraded to `symbol: "I-8"`). `NV` (`M-7`) and `PV` (`I-8`) symbols and existing station positions remain unchanged; new ride edges keep `points: []` for subsequent manual editor refinement. Preview `updated` metadata advanced to `Dec. 26, 2026` / `2026.12/26`, and `public/data/systems.json` `ftmc_preview.stationCount` updated to `306`.
- Travel times include 10s departure dwell at every station (`NV`/`NVX`/`NY`/`NYX`) and remain available across all `enableExpressCarts` levels. Transfers at `NV`, `PV`, and `BX_SP` cover both commuter and express services sharing each platform; `NV12` uses platform-specific transfers (`NV:NV_N <-> NY:NY_S` and `NV:NV_S <-> NY:NY_N` at 5s; cross-floor pairs at 17.5s, with `countsAsTransfer: true` on the two same-line cross-floor pairs). All 26 added transfers use `delayWhenUnfamiliar: true` and the shared familiarity formula.
- V1 local commit `4a0b083` (FlashTeens) updates only `preview/ft_mcsubway.js` and `preview/config.ftmc.json`. `docs/legacy-hashes.json` advances only those two explicitly authorized preview entries; all other 63 protected legacy hashes remain unchanged.
- Added a V2-owned regression test in `tests/roft.test.js` covering release isolation, line/station metadata, all 12 directional ride timings across every `enableExpressCarts` level, express/commuter routing, `NV12` platform-specific 5s/17.5s transfers, all 26 transfer pairs across familiarity coefficients `1`/`4`/`7`, and zero editor warnings on `NV`/`NV12`/`PV`/`BX_SP`.
- Verification results (Node.js 22.22.1, Vite 7.3.8, Playwright 1.55.1, Chromium Headless Shell; using existing installed `node_modules`, no `npm ci` or Docker build performed):
  - Pure V2 `npm test`: 114 passed, 8 optional V1 comparisons skipped, 0 failed.
  - With V1 configured (`LEGACY_ROOT=../routeplanner_old_copy/htdocs/mcsubwaymap npm test`): 122 passed, 0 skipped, 0 failed, including full V1 edge/route parity across all option profiles.
  - `npm run build`: production build passed.
  - `LEGACY_ROOT=../routeplanner_old_copy/htdocs/mcsubwaymap PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64 npm run verify -- --require-legacy`: API/CORS/HTML, full browser/mobile/touch/offline/map-rendering/editor/batch/repair suites, and the 65-file legacy SHA-256 audit all passed.
- Local commits only in both repositories (author/committer `FlashTeens <flashteens.tw@gmail.com>`); no push or deployment was performed.
- Follow-up (2026-12-26): Per owner request for the planned 2026-12-27 preview release, updated preview `updated` metadata to `Dec. 27, 2026` / `2026.12/27` in V1 commit `fad0a59` (`preview/config.ftmc.json`) and V2 (`public/data/ftmc_preview.json`), and advanced only the `preview/config.ftmc.json` entry in `docs/legacy-hashes.json`. Re-verified with `npm run build`, V1-enabled `npm test` (122 passed, 0 skipped, 0 failed), and strict `--api-only --require-legacy` verification (API/HTML + 65 legacy hashes). Local commits only; no push or deployment.
