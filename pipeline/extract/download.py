import hashlib
import urllib.request
from pathlib import Path

# The Montréal open data portal rejects some default user agents (RBAC: access denied).
HEADERS = {"User-Agent": "montreal-redevelopment"}
CHUNK_SIZE = 1024 * 1024


def download(url: str, destination: Path, sha256: str) -> None:
    if destination.exists():
        return
    destination.parent.mkdir(parents=True, exist_ok=True)
    # Write to a temporary name so an interrupted download is never mistaken for a complete one.
    partial = destination.with_name(destination.name + ".part")
    digest = hashlib.sha256()
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=60) as response, partial.open("wb") as output:
        while chunk := response.read(CHUNK_SIZE):
            digest.update(chunk)
            output.write(chunk)
    received = digest.hexdigest()
    if received != sha256:
        partial.unlink()
        raise ValueError(f"{url} has changed: expected SHA-256 {sha256}, got {received}")
    partial.rename(destination)
