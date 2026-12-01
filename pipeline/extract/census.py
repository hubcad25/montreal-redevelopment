import hashlib
from pathlib import Path

from pipeline.extract.archive import extract_member

# Statistics Canada blocks scripted downloads with a browser check, so both archives are
# downloaded by hand and only verified here.
BOUNDARY_URL = (
    "https://www12.statcan.gc.ca/census-recensement/2021/geo/sip-pis/boundary-limites/"
    "files-fichiers/lda_000b21a_e.zip"
)
BOUNDARY_SHA256 = "cb8e00a1165d8f309a62884860112944ea5acc177bb926d966b4a51fbd0c9ecb"
PROFILE_URL = (
    "https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/details/"
    "download-telecharger/comp/GetFile.cfm?Lang=E&FILETYPE=CSV&GEONO=006"
)
PROFILE_SHA256 = "f133d818d5078f3d4a6c68e3568653f4a1aab5e5e98b316723bd4b1ce0055c6d"

RAW_DIR = Path("data/raw")
CHUNK_SIZE = 1024 * 1024


def check_manual_download(path: Path, url: str, sha256: str) -> None:
    if not path.exists():
        raise FileNotFoundError(f"Download {url} in a browser and save it as {path}")
    digest = hashlib.sha256()
    with path.open("rb") as file:
        while chunk := file.read(CHUNK_SIZE):
            digest.update(chunk)
    if digest.hexdigest() != sha256:
        raise ValueError(f"{path} does not match the expected SHA-256 {sha256}")


def extract_census() -> None:
    boundaries = RAW_DIR / "lda_000b21a_e.zip"
    check_manual_download(boundaries, BOUNDARY_URL, BOUNDARY_SHA256)
    for extension in ["shp", "shx", "dbf", "prj"]:
        member = f"lda_000b21a_e.{extension}"
        extract_member(boundaries, member, RAW_DIR / member)

    profile = RAW_DIR / "98-401-X2021006_eng_CSV.zip"
    check_manual_download(profile, PROFILE_URL, PROFILE_SHA256)
    extract_member(
        profile,
        "98-401-X2021006_English_CSV_data_Quebec.csv",
        RAW_DIR / "census_profile_2021_quebec.csv",
    )


if __name__ == "__main__":
    extract_census()
