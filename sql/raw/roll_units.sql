CREATE OR REPLACE TABLE raw_roll_units AS
WITH units AS (
    SELECT id_provinc, rl0105a, rl0302a, rl0306a, rl0307a, rl0308a, rl0311a, rl0402a, rl0403a
    FROM ST_Read('data/raw/roll_2026.gpkg', layer = 'b05v_unite_evaln_2026')
    WHERE code_mun = '66023'
),

points AS (
    SELECT id_provinc, geom
    FROM ST_Read('data/raw/roll_2026.gpkg', layer = 'rol_unite_p_2026')
    WHERE code_mun = '66023'
)

SELECT units.*, points.geom
FROM units
INNER JOIN points USING (id_provinc);
