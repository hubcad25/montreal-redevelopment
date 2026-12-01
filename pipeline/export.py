from pathlib import Path

import duckdb

from pipeline.load import DATABASE, SQL_DIR, run_sql_folder

SITE_DATA_DIR = Path("site/data")


def export() -> None:
    SITE_DATA_DIR.mkdir(parents=True, exist_ok=True)
    with duckdb.connect(DATABASE, read_only=True) as connection:
        connection.execute("LOAD spatial;")
        run_sql_folder(connection, SQL_DIR / "export")


if __name__ == "__main__":
    export()
