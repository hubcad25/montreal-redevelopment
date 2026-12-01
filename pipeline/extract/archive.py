import shutil
import zipfile
from pathlib import Path


def extract_member(archive: Path, member: str, destination: Path) -> None:
    if destination.exists():
        return
    # Write to a temporary name so an interrupted extraction is never mistaken for a complete one.
    partial = destination.with_name(destination.name + ".part")
    with (
        zipfile.ZipFile(archive) as zip_file,
        zip_file.open(member) as source,
        partial.open("wb") as output,
    ):
        shutil.copyfileobj(source, output)
    partial.rename(destination)
