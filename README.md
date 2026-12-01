# Montréal redevelopment

Where in Montréal is residential land worth more than the buildings on it? This repo joins the 2026 Québec property roll to 2021 census dissemination areas and maps the result.

Map: https://hubcad25.github.io/montreal-redevelopment/

## Data

- **2026 Québec property roll** (MAMH, Données Québec): one point per assessment unit, with land value, building value, year built, dwellings and land use. 437,192 units in the City of Montréal. Values are set by the City's assessors at the July 1, 2024 reference date.
- **2021 dissemination area boundaries** and **2021 Census Profile** (Statistics Canada): population, households, renter households and median household income.

## Method

1. Each roll unit is placed in its dissemination area with a point-in-polygon join in DuckDB (99.9% of units match).
2. Condominium units of one building share a point; they are summed into one lot, so a condo tower counts once, like a duplex.
3. For each area, using residential lots only:
   - share of lots where the land is worth more than the building, the usual signal of an underused lot;
   - share of lots built before 1960;
   - dwellings per hectare;
   - vacant land and surface parking (land use codes 9100 and 4621), as a share of the area's land.
4. Census variables are joined by dissemination area. Shares of lots are not shown for areas with fewer than 10 residential lots.

## Run

Requires [uv](https://docs.astral.sh/uv/).

```bash
make install
make extract   # downloads the roll; see below for the census files
make build     # loads DuckDB and writes site/data/areas.geojson
make serve     # map at http://localhost:8000
```

Statistics Canada blocks scripted downloads. Download these two files in a browser and save them in `data/raw/` before `make extract`; their SHA-256 is checked:

- `lda_000b21a_e.zip` (dissemination area boundaries)
- `98-401-X2021006_eng_CSV.zip` (Census Profile by dissemination area)

The URLs are in `pipeline/extract/census.py`.

## Limitations

- Assessed values, not sale prices. How a property's value is split between land and building is the assessor's choice.
- Zoning, heritage protection and the City's rules on demolishing rental housing are not taken into account.
- The indicator describes where redevelopment pays; it is not validated against actual demolitions or new construction.
- Census data is from 2021 and the roll from 2026. Population change 2016-2021 is not published for 2021 dissemination areas.
- About 200 ha of vacant land lies in areas with no residential lots and does not appear on the map.
