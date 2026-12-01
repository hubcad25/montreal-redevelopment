-- 1: population 2021, 243: median household total income 2020,
-- 1414: private households by tenure, 1416: renter households.
CREATE OR REPLACE TABLE raw_census_profile AS
SELECT ALT_GEO_CODE, CHARACTERISTIC_ID, CHARACTERISTIC_NAME, C1_COUNT_TOTAL, DATA_QUALITY_FLAG
FROM read_csv(
    'data/raw/census_profile_2021_quebec.csv',
    all_varchar = true,
    encoding = 'latin-1',
    header = true
)
WHERE GEO_LEVEL = 'Dissemination area'
    AND ALT_GEO_CODE LIKE '2466%'
    AND CHARACTERISTIC_ID IN ('1', '243', '1414', '1416');
