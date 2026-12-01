-- DAUID starts with the census division code; 2466 is the island of Montréal.
CREATE OR REPLACE TABLE raw_dissemination_areas AS
SELECT DAUID, LANDAREA, geom
FROM ST_Read('data/raw/lda_000b21a_e.shp')
WHERE DAUID LIKE '2466%';
