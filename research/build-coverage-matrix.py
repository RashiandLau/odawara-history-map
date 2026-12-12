#!/usr/bin/env python3
"""Create a conservative, reproducible audit matrix for every modern polygon and era.

Existing notes are deliberately not assigned to polygons by matching a place name.
Several polygons share a name, and the historical area may have different limits.
"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOUNDARIES = ROOT / "boundaries/odawara-2020.topojson"
OUTPUT = ROOT / "research/coverage-matrix.csv"
PERIODS = ("edo_late", "meiji", "taisho", "showa_early")
FIELDS = (
    "geometry_id", "modern_key_code", "modern_area", "period", "evidence_review",
    "historical_area_match", "boundary_review", "household_relation_review",
    "source_ids", "review_note", "next_action",
)


def main():
    topology = json.loads(BOUNDARIES.read_text(encoding="utf-8"))
    features = topology["objects"]["town"]["geometries"]
    ids = [feature["properties"]["R2KAxx_ID"] for feature in features]
    if len(ids) != 196 or len(ids) != len(set(ids)):
        raise ValueError("Expected 196 unique geometry IDs; inspect the boundary source")
    with OUTPUT.open("w", newline="", encoding="utf-8") as output:
        writer = csv.DictWriter(output, fieldnames=FIELDS)
        writer.writeheader()
        for feature in sorted(features, key=lambda f: f["properties"]["R2KAxx_ID"]):
            p = feature["properties"]
            for period in PERIODS:
                writer.writerow({
                    "geometry_id": p["R2KAxx_ID"],
                    "modern_key_code": p["KEY_CODE"],
                    "modern_area": p["S_NAME"],
                    "period": period,
                    "evidence_review": "not_linked_to_this_polygon",
                    "historical_area_match": "not_checked",
                    "boundary_review": "modern_2020_only",
                    "household_relation_review": "not_checked",
                    "source_ids": "",
                    "review_note": "",
                    "next_action": "link_old_area",
                })
    print(f"{len(features)} modern polygons × {len(PERIODS)} periods = {len(features) * len(PERIODS)} audit rows")


if __name__ == "__main__":
    main()
