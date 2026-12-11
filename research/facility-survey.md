# 小田原市の歴史施設・史跡・遺跡・所蔵先の調査台帳

調査日：2026年12月11日。これは居住階層地図の**史料収集台帳**であり、記載された施設の所在地を過去の住民全体の階層や歴史的境界に変換しない。

## 調査範囲と進捗

機械可読の [`facility-survey-index-2026-12-11.json`](facility-survey-index-2026-12-11.json) に、市の2023年12月文化財オープンデータの有効名称148件、歴史的町名碑105基、登録建造物29件、街かど博物館18館、遺跡探訪シリーズ20号＋御用米曲輪1冊、県立公文書館が小田原伝来として掲載する14資料群を個別に列挙した。計335行だが、同一施設・文化財が別の一覧に重複する。各行の `review_state` は「一覧だけ確認」「市の解説を確認」「PDFを取得し一部を読んだ」を区別する。

公開地図の下でも分類・名称・地区名でこの台帳を検索できる。登録建造物29件の `district` は[市の登録建造物一覧](https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/)に載る所在地から**町丁程度まで**転記した。建物の詳細住所、私有建物の座標や碑の点位置は掲載しない。現代地区をタップすると当該建物が出るが、選択時代に存在したか、当時の住人の階層、旧境界は別途の検証を要する。

**市内全施設・全遺跡の網羅は未達。** 小田原市は遺跡を282か所と説明するが、更新される全件の「小田原市遺跡分布地図」は文化財課の窓口配布と案内され、今回オンラインで全282件の名称・輪郭を照合できなかった。市指定文化財は2025年5月時点で152件だが、取得可能なオープンデータは2023年12月版なので差分も未照合。個人蔵や未指定文化財、寺社の非公開文書はこの一覧だけでは網羅できない。

## 資料を調べる拠点・施設

| 施設・所蔵先 | 今回確認した資料・用途 | 状態・一次情報 |
| --- | --- | --- |
| 小田原市郷土文化館 | 近世から近代の歴史資料、考古資料、旧国府津村文書など。旧国府津村文書407点は1689～1883年で、土地・境界、税、船役・漁業、交通の分類目録が公開される。 | [施設](https://www.city.odawara.kanagawa.jp/public-i/facilities/kyodo/)・[所蔵文書](https://www.city.odawara.kanagawa.jp/public-i/facilities/kyodo/materials/history/earlymodern1.html)。文書解説は確認、原文全407点は未読。 |
| 郷土文化館分館 松永記念館 | 松永安左ヱ門ゆかりの資料、葉雨庵、老欅荘、無住庵。老欅荘は1946年以降の居住で対象の昭和初期より後。 | [市の施設案内](https://www.city.odawara.kanagawa.jp/public-i/facilities/matsunaga/)。施設解説を確認。 |
| 小田原市尊徳記念館・二宮尊徳生家 | 二宮尊徳関係資料と18世紀の中流農家住宅の実例。資料の年代・個別家と周辺農家の階層は別。 | [記念館](https://www.city.odawara.kanagawa.jp/public-i/facilities/sontoku/)・[生家の建物解説](https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/building/k-sontokuseika.html)。解説を確認。 |
| 小田原城天守閣 | 城絵図・古文書等を展示。現天守は1960年の外観復元。城下の対象時代の建造物として点表示しない。 | [市の施設案内](https://www.city.odawara.kanagawa.jp/kanko/corridor/castle/p09991.html)。解説を確認。 |
| 小田原城NINJA館（歴史見聞館）・常盤木門SAMURAI館 | 戦国史・武具に関する展示。対象4時代の居住階層の直接資料は要確認。 | [小田原城公式](https://www.odawaracastle.com/info/)。施設一覧を確認。 |
| 中央図書館（かもめ）・郷土資料 | 地方史、市史、歴史的古文書、写真、城絵図の所蔵先。市史近世III・近代I・IIの本文と原図の閲覧・目録照合が必要。 | [市の郷土資料案内](https://www.city.odawara.kanagawa.jp/public-i/facilities/library/liblaryinfo/p38068.html)。所蔵案内を確認、本文未読。 |
| 小田原文学館・白秋童謡館・尾崎一雄邸書斎 | 近代作家の住居と資料。移築された書斎の現在位置を旧居住地と混同しない。 | [文学館](https://www.city.odawara.kanagawa.jp/public-i/facilities/literature-museum/bungakukan.html)。解説を確認。 |
| 報徳博物館・報徳二宮神社 | 二宮尊徳の報徳仕法関係資料。農村の個別史料の索引先。 | [博物館](https://www.hotoku.or.jp/)・[市指定資料の解説](https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/rekishishiryou/rekishininomiya.html)。所蔵先を確認。 |
| 神奈川県立生命の星・地球博物館 | 市の文化財計画に挙がる県立展示施設。自然史主体で居住階層には直接結び付けない。 | [公式アクセス](https://nh.kanagawa-museum.jp/visit/access.html)・[市計画](https://www.city.odawara.kanagawa.jp/field/lifelong/property/plan/p40671.html)。施設を確認。 |
| 小田原宿なりわい交流館（旧角吉店舗） | 1932年の網問屋建物。宮前町周辺の魚市場と水産品取引の解説あり。 | [市の文化財解説](https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/p35617.html)。個別解説を確認。 |
| 清閑亭（旧黒田長成別邸） | 1906年に旧藩士の屋敷地を取得した近代別邸の事例。 | [市の解説](https://www.city.odawara.kanagawa.jp/public-i/facilities/seikanntei/p38205.html)。個別解説を確認。 |
| 旧内野醤油店・旧松本剛吉別邸・皆春荘・旧古稀庵庭園・三淵邸／甘柑荘 | 明治～昭和の商家・別邸群。建物の創建、移築、現在の公開状態を別々に記録する必要がある。 | [登録建造物](https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/)・[市の見学対象](https://www.city.odawara.kanagawa.jp/field/lifelong/property/topics/p42914.html)。一覧・一部個別解説を確認。 |
| 小田原市文化財課・埋蔵文化財係 | 遺跡分布地図、包蔵地台帳の確認、発掘報告書の照合先。 | [窓口案内](https://www.city.odawara.kanagawa.jp/faq/p06452.html)。全282か所の個別照合は未実施。 |
| おだわらデジタルミュージアム | 市の郷土文化館・天守閣・中央図書館・尊徳記念館・文化財課の収蔵物を横断検索できる。 | [市公式ポータル](https://odawara-digital-museum.jp/about/)。個々の原文・利用条件は別途確認。 |
| 神奈川県立公文書館（市外の所蔵先） | 小田原藩士・浦方・小台・小舟・山王原・曽我谷津・酒匂鮮魚塩物店・永塚など14資料群。 | [小田原伝来資料群一覧](https://archives.pref.kanagawa.jp/publications/inventory/collection/odawara.html)。索引確認、館内の原文は未読。 |

街かど博物館18館は索引で全館を列挙した。商店は現在営業する施設であり、創業年だけで江戸・明治の敷地位置と居住階層は確定しない。旧東海道の薬博物館には明治・大正の店写真、江嶋には江戸末期の財産台帳、だるま料理店には大正期の再建写真と漁業写真がある。[市の18館一覧](https://www.city.odawara.kanagawa.jp/field/industry/urban/machihaku.html)を参照。

## 今回読み取った新しい地図用根拠

1. [市の遺跡探訪18号「小田原城とその城下―街道沿いのくらし」](https://www.city.odawara.kanagawa.jp/global-image/units/573897/1-20230323161444_b641bfc64a3d59.pdf)のPDFを取得し、文字化された本文を一部確認。印刷ページ19～20には近世の本町を中心とする通り町の本陣・脇本陣・旅籠・商家、欄干橋町遺跡第Ⅴ地点に天保3年（1833）以後存在した旅籠の発掘例が記載される。**江戸末期の宿場職業の個別地点候補**。発掘地点の座標、敷地境界と継続年代は未照合。
2. 同号の印刷ページ25付近には、1633年の地震後の城下再整備で身分・職業による住み分けが整えられた旨が記述される。これは区域調査の重要な手掛かりだが、幕末の細かな線を確定しない。PDFの図を再配布せず、図面の年代・座標を別途照合する。
3. [旧国府津村文書](https://www.city.odawara.kanagawa.jp/public-i/facilities/kyodo/materials/history/earlymodern1.html)は1689～1883年の407点。公開解説の分類上、土地・境界21点、税・負担112点、漁業・農間稼ぎ37点、交通73点がある。目録と原文を調べれば、国府津の江戸末期・明治の生業と土地の対応を検証できる。船役金に関する公開解説は船数の変動も示すが、個別漁家の位置・資産を示すわけではない。
4. [原家文書](https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/komonjyo/k-harake.html)の公開解説は新屋村の土地・年貢、文政期の名主記録、万町の宗門改帳断簡を挙げる。後者は1728年で、この地図の幕末年代表にそのまま外挿しない。
5. [市の歴史的町名碑地図](https://www.city.odawara.kanagawa.jp/field/lifelong/property/topics/tyoumeihi.html)のPDF詳細図から105の碑番号と名称を全件転記し、欠番・重複がないことを検査した。碑の現在位置は旧町の輪郭や旧居住地そのものではない。PDF地図画像と精密な座標は再配布しない。

## これから必要な照合

- 市文化財課で最新版の遺跡分布地図と神奈川県埋蔵文化財包蔵地台帳を確認し、282件の名称・年代・範囲・公開可否を記録する。遺跡は古代から近代まであり、今回の四時代に適合するものを選ぶ。
- 市の2023年文化財CSVと2025年指定件数の差分を調べる。CSV中の個人宅住所・所有者欄は公開GitHubに複製しない。
- 遺跡探訪18号の図、19号（三の丸武家地）、20号、本市文化財調査報告書を巻ごとに読み、報告書の調査地点と現地座標を照合する。19号のPDFは取得したが画像中心で、本文の全ページは未検証。
- 史料の原本や活字翻刻、市史近世III・近代I・II、城絵図の原寸を調べる。史料に文書名があることと、世帯別階層・屋敷境界が得られたことを区別する。
- 私有の資料・非公開施設について、掲載・複製許諾を得るまではリンクと一般的な解説のみにとどめる。市の文久図画像や施設写真、PDF画像をリポジトリに転載しない。

## 由来と再現方法

- [小田原市オープンデータ一覧](https://www.city.odawara.kanagawa.jp/field/municipality/itpolicy/p25549.html)の「文化財一覧（R05.12時点）.csv」。CSVから名称・分類だけを抽出。市はオープンデータにCC BY 4.0を指定。© 小田原市、改変・住所等を除外した二次利用。148件は元CSVの空行・削除行を除いた件数。
- [市の登録建造物29件](https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/)、[街かど博物館18館](https://www.city.odawara.kanagawa.jp/field/industry/urban/machihaku.html)、[遺跡探訪20号と追加1冊](https://www.city.odawara.kanagawa.jp/field/lifelong/property/kouhoushiryou/isekitanboubook.html)、[県立公文書館14資料群](https://archives.pref.kanagawa.jp/publications/inventory/collection/odawara.html)を公式の表示と照合した。
- [町名碑PDF](https://www.city.odawara.kanagawa.jp/global-image/units/500026/1-20210902175425.pdf)は詳細図の文字のみを転記。`python research/build-survey-index.py --heritage-csv 入手CSV --marker-pdf 入手PDF` で再生成できる。元PDFや原CSVは収録しない。
