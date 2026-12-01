from pathlib import Path

import duckdb

DATABASE = Path("data/montreal.duckdb")
SQL_DIR = Path("sql")


def run_sql_folder(connection: duckdb.DuckDBPyConnection, folder: Path) -> None:
    for path in sorted(folder.glob("*.sql")):
        connection.execute(path.read_text())


def load() -> None:
    with duckdb.connect(DATABASE) as connection:
        connection.execute("INSTALL spatial; LOAD spatial;")
        run_sql_folder(connection, SQL_DIR / "raw")
        run_sql_folder(connection, SQL_DIR / "staging")
        run_sql_folder(connection, SQL_DIR / "analytics")


if __name__ == "__main__":
    load()
