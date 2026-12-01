install:
	uv sync

extract:
	uv run python -m pipeline.extract.roll
	uv run python -m pipeline.extract.census

build:
	uv run python -m pipeline.load
	uv run python -m pipeline.export

serve:
	python3 -m http.server 8000 --directory site

lint:
	uv run ruff check .
	uv run ruff format --check .

test:
	uv run pytest

.PHONY: install extract build serve lint test
