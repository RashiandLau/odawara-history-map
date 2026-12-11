# 追加調査と照合状況（2026-12-11）

2026-12-12追記：[市域の家別資料・地主小作関係の調査](research/family-land-tenure.md)と[公開索引](research/family-land-tenure-2026-12-12.json)を追加。府川村1641年の名主七兵衛と小作人、永塚の1922・23年の組合、旧大窪村の1921年の小作料に関する新聞見出しなどを、家別と地域別に分けて収録。古い年代を幕末の直接証拠にはしない。

市内の資料館・史跡・旧町名碑・登録建造物・街かど博物館を横断した[調査台帳](research/facility-survey.md)と[335行の個別索引](research/facility-survey-index-2026-12-11.json)を追加した。市の公開遺跡282か所の全件名称と範囲は未取得であり、これを網羅済みとは扱わない。市の「遺跡探訪18号」と旧国府津村文書から、城下の生業・土地に関する新しい検証候補も記録した。

## 既存のGitHub調査記録

[`research/evidence-2026-12-11.json`](research/evidence-2026-12-11.json)に20件の候補がある。江戸末期に直接対応する候補は府川の稲子家と本町の小西家、明治に直接対応する候補は小西家だけである。残る18件には、古い年代の事例や時期・位置の未照合事項がある。空の`period_candidates`を各時代の直接観測に転用しない。市の公開解説を参照した記録であり、所蔵原文を全件読んだ記録ではない。

- [稲子家文書](https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/komonjyo/k-inagoke.html)：旧府川村の名主家。1790～1861年の宗門改帳は64軒を対象とする。村の人口・家族構成の分析につながるが、現時点で全64軒の資産階層と位置を抽出していない。
- [小西家文書](https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/komonjyo/k-konishike.html)：町年寄・問屋役・町名主、御用商人、幕末～明治の金融業の個別事例。上層町人の事例だが本町全戸を同じ階層に分類できない。
- [廣井家文書](https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/komonjyo/k-hiroike.html)：旧根府川村の名主と石材事業。市の解説は江戸時代の総称で、幕末当主・敷地を確定していないため、江戸末期の直接候補にはしない。

## 新たに確認した資料

| 資料 | 地理・年代の利用可能性 | この地図での扱い |
| --- | --- | --- |
| [小田原市の文久図BaseMAP](https://www.city.odawara.kanagawa.jp/odawaracastle/download/) | 配布KMZに緯度35.240735～35.263836、経度139.136344～139.171232、回転−6.645°の画像重ね合わせ情報がある。城下約348haを扱う。 | 屋敷割の照合候補。画像・派生図はまだ掲載しない。[市の著作権規定](https://www.city.odawara.kanagawa.jp/tyosaku/tyosakuetc.html)も確認。市域全体の資料ではない。 |
| [農研機構・明治初期土地利用データ](https://www.naro.go.jp/project/results/4th_laboratory/niaes/2016/niaes16_s13.html) | 1880年代の迅速測図由来、100m間隔の土地利用点。公開GeoJSONは[暫定版で精度未検証](https://github.com/wata909/habs_test)。 | 土地利用と職業・資産階層を区別する。明治の居住階層を直接塗る資料としては使用しない。測量誤差に注意。 |
| [国土地理院・地図空中写真閲覧サービス](https://service.gsi.go.jp/map-photos/) | 旧版地形図の図歴と画像を調べられる。国土地理院の空中写真整備は昭和20年代以降。 | 大正・昭和初期の図郭と作成年の照合先。現代航空写真を当時の風景と混同しない。 |
| [小田原市史の巻別案内](https://www.city.odawara.kanagawa.jp/public-i/facilities/library/liblaryinfo/shishi.html) | 近世IIIは1764～1871、近代Iは1871～1912、近代IIは1912～1945を収録。 | 巻の存在と対象年代を確認。本文は未読なので地図に未抽出の事実を追加しない。 |
| [小田原市歴史的風致維持向上計画](https://www.city.odawara.kanagawa.jp/field/c-planning/rekimachi/p08220.html) | 城下・漁業・別邸・曽我の梅・柑橘・栢山など7つの歴史的風致を記述。重点区域は旧城下町・板橋の約425ha。 | 地域産業や事例の索引として使い、市全域の世帯別階層割合とみなさない。 |
| [小田原市の酒匂工場史](https://www.city.odawara.kanagawa.jp/public/detail/11276/) | 酒匂村に1941年5月工場設置。 | 昭和初期の酒匂を単純な農村予想から「複合・判定困難」に修正。ただし工場の存在は全住民の職業を示さない。 |

## 未完了の照合

文久図の屋敷割を現代座標に合わせて公開可能な形で検証すること、宗門改帳などの原文から世帯と地番を照合すること、近代I・IIの本文と地形図の図歴を読むことが残る。現在の町丁境界の精度と歴史的階層分布の精度は別である。
