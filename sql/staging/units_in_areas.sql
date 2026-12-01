CREATE OR REPLACE TABLE stg_units_in_areas AS
SELECT
    units.unit_id,
    areas.dauid
FROM stg_roll_units AS units
INNER JOIN stg_dissemination_areas AS areas
    ON ST_Within(units.geom, areas.geom);
