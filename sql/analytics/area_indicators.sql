CREATE OR REPLACE TABLE area_indicators AS
WITH residential_units AS (
    SELECT units.*, areas.dauid
    FROM stg_roll_units AS units
    INNER JOIN stg_units_in_areas AS areas USING (unit_id)
    WHERE units.land_use_code LIKE '1%'
        AND units.land_value IS NOT NULL
        AND units.building_value IS NOT NULL
),

-- Condominium units of one building share a single point. Summing them gives one row per lot,
-- so a 100-unit condo tower counts once, like a duplex.
lots AS (
    SELECT
        dauid,
        SUM(land_value) AS land_value,
        SUM(building_value) AS building_value,
        SUM(dwellings) AS dwellings,
        MIN(year_built) AS year_built
    FROM residential_units
    GROUP BY dauid, ST_AsText(geom)
),

-- 9100: undeveloped land, 4621: surface parking lot. Both can take new housing without demolition.
vacant_land AS (
    SELECT
        areas.dauid,
        COUNT(*) AS vacant_lots,
        SUM(units.land_area_m2) / 10000 AS vacant_land_ha
    FROM stg_roll_units AS units
    INNER JOIN stg_units_in_areas AS areas USING (unit_id)
    WHERE units.land_use_code IN ('9100', '4621')
    GROUP BY areas.dauid
),

area_roll AS (
    SELECT
        dauid,
        COUNT(*) AS residential_lots,
        SUM(dwellings) AS dwellings,
        -- Where the land is worth more than the building on it, the building adds little value:
        -- the classic signal of an underused lot.
        AVG(CASE WHEN land_value > building_value THEN 1.0 ELSE 0.0 END) AS share_land_worth_more,
        AVG(CASE WHEN year_built < 1960 THEN 1.0 ELSE 0.0 END) AS share_built_before_1960
    FROM lots
    GROUP BY dauid
)

SELECT
    area_roll.*,
    area_roll.dwellings / areas.land_area_ha AS dwellings_per_ha,
    COALESCE(vacant_land.vacant_lots, 0) AS vacant_lots,
    COALESCE(vacant_land.vacant_land_ha, 0) AS vacant_land_ha,
    COALESCE(vacant_land.vacant_land_ha, 0) / areas.land_area_ha AS vacant_land_share,
    census.population,
    census.median_household_income,
    census.renter_households / NULLIF(census.households, 0) AS renter_share,
    -- Below 10 lots, a single lot moves a share by more than 10 points; the map greys these out.
    area_roll.residential_lots < 10 AS few_lots
FROM area_roll
INNER JOIN stg_dissemination_areas AS areas USING (dauid)
LEFT JOIN vacant_land USING (dauid)
LEFT JOIN stg_census_by_area AS census USING (dauid);
