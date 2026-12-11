"""Rebuild the public, privacy-minimized cultural heritage research index.

Inputs are downloaded from the Odawara City official pages listed in
facility-survey.md. The raw files are deliberately not checked in: the city
heritage CSV contains addresses of private homes, and the marker PDF is not
an open-data image. Run with --heritage-csv and --marker-pdf.
"""

import argparse
import csv
import json
import re
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parent
HERITAGE_SOURCE = "https://www.city.odawara.kanagawa.jp/field/municipality/itpolicy/p25549.html"
MARKER_SOURCE = "https://www.city.odawara.kanagawa.jp/field/lifelong/property/topics/tyoumeihi.html"
BUILDING_SOURCE = "https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/"
MUSEUM_SOURCE = "https://www.city.odawara.kanagawa.jp/field/industry/urban/machihaku.html"
GUIDE_SOURCE = "https://www.city.odawara.kanagawa.jp/field/lifelong/property/kouhoushiryou/isekitanboubook.html"

BUILDINGS = [
    ("小田原文学館（旧田中光顕別邸）別館", "大正13年"),
    ("小田原文学館（旧田中光顕別邸）本館", "昭和12年"),
    ("松永記念館 葉雨庵", "大正13年"),
    ("松永記念館（旧松永安左ヱ門邸）老欅荘", "昭和21〜23年"),
    ("山月（旧共寿亭）", "大正9年"),
    ("済生堂薬局小西本店店舗", "大正14年頃"),
    ("だるま料理店主屋", "大正15年"),
    ("千世倭樓 主屋", "明治中期"),
    ("千世倭樓 土蔵", "平成12年移築"),
    ("長谷川家住宅店舗及び主屋", "昭和2年"),
    ("長谷川家住宅石蔵", "大正5年"),
    ("神戸屋ふるや店店舗及び主屋", "昭和10年代"),
    ("清閑亭", "明治末期〜大正初期"),
    ("岩瀬家住宅主屋", "安政4〜5年"),
    ("寶金剛寺庫裏", "寛政12年／昭和33年改修"),
    ("旧内野醤油店店舗兼主屋", "明治36年"),
    ("旧内野醤油店新座敷", "大正12年"),
    ("旧内野醤油店店蔵", "大正前期"),
    ("旧内野醤油店文庫蔵", "大正前期"),
    ("旧内野醤油店穀藏", "大正前期"),
    ("旧内野醤油店工場", "大正期"),
    ("旧内野醤油店稲荷社", "明治後期"),
    ("旧内野醤油店表塀", "大正12年"),
    ("旧豊島家住宅主屋", "昭和16年"),
    ("旧豊島家住宅門及び塀", "昭和16年"),
    ("小田原宿なりわい交流館（旧角吉店舗）", "昭和7年"),
    ("松永記念館 無住庵", "昭和30年頃"),
    ("旧石田家国府津別邸主屋", "大正13年／昭和50年頃改修"),
    ("旧石田家国府津別邸洋館", "昭和16年"),
]

# Broad modern districts from the city's published building list. These are
# search hints, never house coordinates or historical property boundaries.
BUILDING_DISTRICTS = [
    "南町", "南町", "板橋", "板橋", "板橋", "本町", "本町", "風祭", "風祭",
    "国府津", "国府津", "国府津", "南町", "鴨宮", "国府津",
    "板橋", "板橋", "板橋", "板橋", "板橋", "板橋", "板橋", "板橋",
    "栄町", "栄町", "本町", "板橋", "国府津", "国府津",
]

MUSEUMS = [
    ("小田原駅周辺", "小田原駅前梅干博物館（ちん里う本店）", "明治4年創業・梅干用漬け樽", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area1.html"),
    ("小田原駅周辺", "倭紙茶舗（小田原 江嶋）", "寛文元年創業・江戸末期の財産台帳・昭和3年再建商家", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area1.html"),
    ("小田原駅周辺", "のれんと味の博物館（だるま料理店）", "明治26年創業・大正15年再建・漁業写真", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area1.html"),
    ("小田原駅周辺", "漆・うつわギャラリー（石川漆器）", "漆器産業", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area1.html"),
    ("小田原駅周辺", "漬物・佃煮・惣菜工房（田中屋本店）", "食品加工業", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area1.html"),
    ("小田原駅周辺", "砂張ギャラリー鳴物館（柏木美術鋳物研究所）", "鋳物産業", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area1.html"),
    ("旧東海道", "陶彩ぎゃらりぃ（松崎屋陶器店）", "陶器商", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area2.html"),
    ("旧東海道", "ひもの工房（早瀬幸八商店）", "干物製造", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area2.html"),
    ("旧東海道", "かつおぶし博物館（籠常）", "明治26年創業・かつお節製造", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area2.html"),
    ("旧東海道", "染め織り館（山田呉服店）", "明治8年創業・染物型紙", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area2.html"),
    ("旧東海道", "かまぼこ歴史館（鱗吉）", "天明元年創業・昭和中期の製造写真", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area2.html"),
    ("旧東海道", "薬博物館（済生堂薬局小西本店）", "明治・大正の店写真と薬具", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area2.html"),
    ("旧東海道", "梅万資料館（欄干橋ちん里う）", "明治初期創業・梅加工", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area2.html"),
    ("板橋・早川", "かまぼこ博物館（鈴廣）", "蒲鉾の製造と原料", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area3.html"),
    ("板橋・早川", "木地挽き・ろくろ工房（大川木工所）", "昭和元年創業・木地挽き", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area3.html"),
    ("板橋・早川", "ひもの体験館（カネタ前田商店）", "干物製造", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area3.html"),
    ("板橋・早川", "寄木ギャラリー（露木木工所）", "寄木細工", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area3.html"),
    ("板橋・早川", "ハチミツ養蜂博物館（朝翠養蜂販売）", "大正8年創業・養蜂", "https://www.city.odawara.kanagawa.jp/field/industry/commerce/machihaku-area3.html"),
]

GUIDES = [
    "羽根尾遺跡群", "久野諏訪ノ原丘陵の遺跡", "千代遺跡群", "永塚遺跡群と下曽我遺跡",
    "高田遺跡群・下堀方形居館", "国府津三ツ俣遺跡", "石垣山・早川石丁場群関白沢支群",
    "久野遺跡群", "天神山周辺の原始・古代の遺跡", "八幡山周辺の遺跡", "酒匂遺跡群",
    "中里遺跡", "曽我遺跡群", "谷津周辺の遺跡", "小田原城総構", "別堀遺跡群",
    "小船森遺跡", "小田原城とその城下・街道沿いのくらし", "小田原城三の丸・近世武家地",
    "小田原城本丸・二の丸", "ここまでわかった！御用米曲輪",
]

PREF_ARCHIVES = [
    "内田昭光氏寄贈資料", "小田原藩士 小川家文書", "小田原藩領内浦方文書",
    "相模国足柄下郡小台村文書", "相模国足柄下郡小舟村文書", "佐倉蔵吉褒賞資料",
    "相模国足柄下郡山王原村文書", "相模国足柄上郡小田原本町 正恩寺文書",
    "小田原万年町 鈴木家文書", "相模国足柄上郡栢山村 善栄寺文書",
    "相模国足柄下郡曽我谷津村文書", "神奈川県足柄上郡酒匂村 鮮魚塩物店文書",
    "相模国足柄下郡中曽根村文書", "相模国足柄下郡永塚村文書",
]


def parse_markers(pdf):
    pages = subprocess.check_output(["pdftotext", "-layout", str(pdf), "-"], text=True).split("\f")
    digit_map = str.maketrans("０１２３４５６７８９", "0123456789")
    markers = {}
    for page_num, page in enumerate(pages[1:11], 2):
        for match in re.finditer(r"(?<!\d)([0-9０-９]{1,3})\s+([^\s0-9０-９]{1,18})", page):
            number = int(match.group(1).translate(digit_map))
            if 1 <= number <= 105:
                if number in markers:
                    raise ValueError(f"Duplicate marker {number}")
                markers[number] = (match.group(2), page_num)
    if set(markers) != set(range(1, 106)):
        raise ValueError(f"Missing marker IDs: {sorted(set(range(1, 106)) - set(markers))}")
    return markers


def build(heritage_csv, marker_pdf):
    with heritage_csv.open(encoding="cp932", newline="") as file:
        heritage = list(csv.DictReader(file))
    artifacts = []
    for row_index, row in enumerate(heritage, 1):
        name = " ".join(row["名称"].split())
        if not name or row["文化財分類"] == "削除":
            continue
        category = row["文化財分類"]
        kind = row["種類"]
        priority = "high" if any(s in category + kind for s in ("古文書", "史跡", "歴史資料", "建造物")) else "context"
        artifacts.append({
            "id": f"heritage-2023-{row_index:03d}", "name": name,
            "category": category, "kind": kind, "priority": priority,
            "source_url": HERITAGE_SOURCE, "review_state": "official_index_only",
            "boundary_verified": False,
        })
    markers = [{
        "id": f"marker-{number:03d}", "name": name, "pdf_page": page,
        "source_url": MARKER_SOURCE, "review_state": "official_map_label_transcribed",
        "boundary_verified": False,
    } for number, (name, page) in sorted(parse_markers(marker_pdf).items())]
    assert len(BUILDING_DISTRICTS) == len(BUILDINGS) == 29
    buildings = [{
        "id": f"building-{n:02d}", "name": name, "district": BUILDING_DISTRICTS[n - 1],
        "city_list_construction_period": date,
        "source_url": BUILDING_SOURCE, "review_state": "official_index_only",
        "boundary_verified": False,
    } for n, (name, date) in enumerate(BUILDINGS, 1)]
    museums = [{
        "id": f"machihaku-{n:02d}", "area": area, "name": name, "published_exhibit_or_trade": feature,
        "source_url": source, "review_state": "official_description_reviewed",
        "boundary_verified": False,
    } for n, (area, name, feature, source) in enumerate(MUSEUMS, 1)]
    guides = [{
        "id": f"guide-{n:02d}", "name": name, "source_url": GUIDE_SOURCE,
        "review_state": "official_index_only" if n not in (18, 19, 21) else "pdf_obtained_partial_read",
        "boundary_verified": False,
    } for n, name in enumerate(GUIDES, 1)]
    archives = [{
        "id": f"pref-archive-{n:02d}", "name": name,
        "source_url": "https://archives.pref.kanagawa.jp/publications/inventory/collection/odawara.html",
        "review_state": "official_index_only", "boundary_verified": False,
    } for n, name in enumerate(PREF_ARCHIVES, 1)]
    assert (len(artifacts), len(markers), len(buildings), len(museums), len(guides), len(archives)) == (148, 105, 29, 18, 21, 14)
    document = {
        "schema_version": 1, "reviewed": "2026-12-11",
        "scope": "小田原市の公式公開索引の横断調査。施設・指定品・歴史的町名碑・報告書には重複がある。網羅性は列挙した公的索引の範囲に限定。",
        "privacy": "個人宅の住所、所有者名、座標、原文・画像を収録しない。公開施設でも立地と当時の住民階層を同一視しない。",
        "source_snapshots": {
            "heritage_csv": "2023-12", "markers_pdf": "105設置場所の公開印刷用地図",
            "registered_buildings": "市の掲載29件", "street_museums": "市の掲載18館",
            "archaeology": "市が282遺跡と説明するが、全件一覧は文化財課窓口で配布する更新型分布地図にあり、本ファイルでは未収録",
        },
        "collections": {
            "official_designated_heritage_2023": artifacts,
            "historical_town_name_markers": markers,
            "registered_historic_buildings": buildings,
            "street_museums": museums,
            "archaeology_guides": guides,
            "prefectural_archives_odawara_provenance": archives,
        },
    }
    output = ROOT / "facility-survey-index-2026-12-11.json"
    output.write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(output, {key: len(items) for key, items in document["collections"].items()})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--heritage-csv", type=Path, required=True)
    parser.add_argument("--marker-pdf", type=Path, required=True)
    args = parser.parse_args()
    build(args.heritage_csv, args.marker_pdf)
