from pathlib import Path

from pipeline.extract.archive import extract_member
from pipeline.extract.download import download

ROLL_URL = "https://donneesouvertes.affmunqc.net/role/ROLE2026_GEOPACKAGE.zip"
ROLL_SHA256 = "194ff5da58f46af592715a8baae82c37166997c42160c0c046c5dec1b035b2b4"
ROLL_MEMBER = "Role2026_geopackage/Role_2026_2.gpkg"

RAW_DIR = Path("data/raw")


def extract_roll() -> Path:
    archive = RAW_DIR / "ROLE2026_GEOPACKAGE.zip"
    geopackage = RAW_DIR / "roll_2026.gpkg"
    download(ROLL_URL, archive, ROLL_SHA256)
    extract_member(archive, ROLL_MEMBER, geopackage)
    return geopackage


if __name__ == "__main__":
    extract_roll()
