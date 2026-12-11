# 小田原の時代別・居住と生業地図

[公開サイト](https://rashiandlau.github.io/odawara-history-map/)では、江戸末期・明治・大正・昭和初期を選び、「史料に基づく表示」と「時代別の予想居住分布」を切り替えられます。iPhone Safariのピンチ、ドラッグ、国土地理院の航空写真・標準地図切替に対応します。

## 境界と精度

- 全市域と色付きの区域は`boundaries/odawara-2020.topojson`の2020年国勢調査町丁・字境界です。196個の面と市域の一つのポリゴンを収録しています。町丁の形を現代の座標で正しく表示し、隙間は灰色の市域面で埋めます。**これは歴史的な階層・居住・土地利用の正確な境界ではありません。** 当時の市域も現代と異なります。
- 史料モードは、史料で種別が記述される地区の現代区域を索引として塗り、その他は未調査・未収録の灰色で表示します。着色した町丁の全住民が同じ職業・身分だったという意味ではありません。
- 予想モードは旧街道・旧集落・沿岸部などの地名と地域史から時代別に推測します。複合・判定困難の区域を残します。町丁をタップすると予想理由と確からしさを確認できます。世帯別人口割合を再現したものではありません。
- 近代別邸は個別施設の事例であり、地区全体の富裕層分布ではありません。城地は土地利用であり居住階層ではありません。石高・資産規模別の居住分布は未判定です。
- 四角は記録の概略地点です。敷地の正確な座標や境界ではありません。現代の航空写真を歴史写真とは扱いません。個人情報を含むスクリーンショットは公開していません。
- 小田原市は[Google Earth向けの文久図BaseMAP](https://www.city.odawara.kanagawa.jp/odawaracastle/download/)を公開しています。KMLの地理座標は確認しましたが、城下周辺の画像・屋敷割はこのサイトで転載・復元していません。市の画像利用条件を確認したうえで、歴史的な区画を別途照合する必要があります。

## 主な資料

- [小田原市の城下の町割](https://www.city.odawara.kanagawa.jp/global-image/units/60592/1-20200523095935.pdf)、[文久図](https://odawara-digital-museum.jp/selection/definition/39/)、[旧町名](https://www.city.odawara.kanagawa.jp/about/introduction/history/timei.html)、[歴史的風致](https://www.city.odawara.kanagawa.jp/field/c-planning/rekimachi/p08220.html)と市の個別文化財解説。各地区・事例をタップすると個別の根拠リンクが開きます。これらの資料だけで全市の階層境界を確定できません。
- 地図タイル：[国土地理院](https://maps.gsi.go.jp/development/ichiran.html)。現代境界：[CODHの小田原市データ](https://geoshape.ex.nii.ac.jp/ka/resource/14206.html)『国勢調査町丁・字等別境界データセット』（CODH作成）「令和2年国勢調査町丁・字等別境界データ」（e-Stat）を加工 doi:10.20676/00000450（CC BY 4.0）。

`model.js`に二つの表示モードの分類と根拠、`data.js`に個別事例、`app.js`に地図処理があります。旧版の手作業概略ポリゴンは削除しました。GitHub Pages `main` ブランチ `/ (root)` を配信します。
