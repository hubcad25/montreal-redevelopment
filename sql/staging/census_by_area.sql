-- The profile has one row per area and characteristic; pivot it to one row per area.
-- Statistics Canada suppresses some values in small areas, which arrive as NULL.
CREATE OR REPLACE TABLE stg_census_by_area AS
SELECT
    ALT_GEO_CODE AS dauid,
    MAX(TRY_CAST(C1_COUNT_TOTAL AS INTEGER)) FILTER (WHERE CHARACTERISTIC_ID = '1') AS population,
    MAX(TRY_CAST(C1_COUNT_TOTAL AS INTEGER)) FILTER (WHERE CHARACTERISTIC_ID = '243')
        AS median_household_income,
    MAX(TRY_CAST(C1_COUNT_TOTAL AS INTEGER)) FILTER (WHERE CHARACTERISTIC_ID = '1414') AS households,
    MAX(TRY_CAST(C1_COUNT_TOTAL AS INTEGER)) FILTER (WHERE CHARACTERISTIC_ID = '1416')
        AS renter_households
FROM raw_census_profile
GROUP BY ALT_GEO_CODE;
