CREATE OR REPLACE TABLE stg_dissemination_areas AS
SELECT
    DAUID AS dauid,
    LANDAREA * 100 AS land_area_ha,
    geom
FROM raw_dissemination_areas;
