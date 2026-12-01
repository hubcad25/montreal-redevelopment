-- Simplify in metres (Lambert) before reprojecting to longitude/latitude for the web map:
-- 5 m is invisible at city zoom and cuts the file size several times.
COPY (
    SELECT
        indicators.dauid,
        indicators.residential_lots,
        CAST(indicators.dwellings AS INTEGER) AS dwellings,
        ROUND(indicators.share_land_worth_more, 3) AS share_land_worth_more,
        ROUND(indicators.share_built_before_1960, 3) AS share_built_before_1960,
        ROUND(indicators.dwellings_per_ha, 1) AS dwellings_per_ha,
        indicators.vacant_lots,
        ROUND(indicators.vacant_land_ha, 2) AS vacant_land_ha,
        ROUND(indicators.vacant_land_share, 3) AS vacant_land_share,
        indicators.population,
        indicators.median_household_income,
        ROUND(indicators.renter_share, 3) AS renter_share,
        indicators.few_lots,
        ST_Transform(
            ST_SimplifyPreserveTopology(areas.geom, 5),
            'EPSG:3347',
            'EPSG:4326',
            always_xy := true
        ) AS geom
    FROM area_indicators AS indicators
    INNER JOIN stg_dissemination_areas AS areas USING (dauid)
    -- A fixed order keeps the file identical between builds, so Git only shows real changes.
    ORDER BY indicators.dauid
) TO 'site/data/areas.geojson'
WITH (FORMAT gdal, DRIVER 'GeoJSON', LAYER_CREATION_OPTIONS 'COORDINATE_PRECISION=5');
