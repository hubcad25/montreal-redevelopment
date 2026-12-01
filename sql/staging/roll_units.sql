-- Points come in NAD83 longitude/latitude; reproject them to the Statistics Canada Lambert
-- projection of the dissemination areas so both layers share one CRS.
CREATE OR REPLACE TABLE stg_roll_units AS
SELECT
    id_provinc AS unit_id,
    rl0105a AS land_use_code,
    rl0302a AS land_area_m2,
    rl0306a AS floors,
    TRY_CAST(rl0307a AS INTEGER) AS year_built,
    rl0308a AS floor_area_m2,
    rl0311a AS dwellings,
    rl0402a AS land_value,
    rl0403a AS building_value,
    ST_Transform(ST_Centroid(geom), 'EPSG:4269', 'EPSG:3347', always_xy := true) AS geom
FROM raw_roll_units;
