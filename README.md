# 小田原の歴史的居住と生業

小田原市の史料で確認できる建物・居住例と、地域史に記載された生業の参考地点を地理院タイル上に表示する静的サイト。2020年国勢調査の町丁・字境界を実線で表示します。iPhone Safariのタップ・ドラッグ・ピンチに対応します。`index.html` を開くにはネット接続が必要です。

## 精度と対象

- 「史料確認」は建物・施設・土地利用という**個別事例**の存在・年代の確認です。座標は既存の試作版から引き継いだ地区付近の概略値で、番地との測量照合や歴史的境界の復元ではありません。
- 「推定」は地域史に記載された町人地・武家地・生業の参考地点です。破線の四角は地区付近の目安で、面積・世帯比率・所有地を示しません。
- 実線はCODHによる**2020年の町丁・字境界**です。幕末・明治・大正・昭和初期の階層・居住・所有地の境界ではありません。文久図に記載される幕末の武家地や町屋の区割りを地理座標に幾何補正した境界はまだ未収録です。
- 無着色の地域は時代別の身分・生業の分布が未調査または未収録です。現代の住民を分類しません。
- 1912年と1926年は元号の変わる年です。日付不明の1926年築の建物は大正・昭和のどちらかへ断定して追加していません。
- 写真は現在の航空写真。史料画像や個人情報を含むスクリーンショットはこのリポジトリに収録していません。

## 史料とデータ

各記録に小田原市の出典リンクを付けています。中心資料は[小田原市の城絵図総説](https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/rekishishiryou/rekishisiroezu.html)、[文久図](https://odawara-digital-museum.jp/selection/definition/39/)、[町人地](https://www.city.odawara.kanagawa.jp/about/introduction/history/timei.html)、[武家地](https://www.city.odawara.kanagawa.jp/about/introduction/history/timei-copy.html)、[文化財建造物](https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/)です。地図タイルは[国土地理院](https://maps.gsi.go.jp/development/ichiran.html)の標準地図・シームレス写真です。境界データは[CODHの小田原市データ](https://geoshape.ex.nii.ac.jp/ka/resource/14206.html)から取得します。『国勢調査町丁・字等別境界データセット』（CODH作成）「令和2年国勢調査町丁・字等別境界データ」（e-Stat）を加工 doi:10.20676/00000450（CC BY 4.0）。

`data.js` には公開史料に関する最小限の地名・説明・概略座標のみを収録しています。Leaflet 1.9.4 の CSS は公式配布ファイルを同梱（ライセンスは `vendor/LICENSE.txt`）、JavaScript は CDN から読み込みます。GitHub Pages の `main` ブランチ `/ (root)` で公開できます。
