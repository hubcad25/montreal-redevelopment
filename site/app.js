// Six anchors of the magma scale, light to dark. The near-black end is left out so street
// labels stay readable on top of the darkest areas.
const COLORS = ["#fecf92", "#fe9f6d", "#f7705c", "#de4968", "#b73779", "#641a80"];
const NO_DATA_COLOR = "#d3d2ce";
const TOP_COUNT = 50;
const ISLAND_BOUNDS = [
  [-73.98, 45.4],
  [-73.47, 45.71],
];

const percent = new Intl.NumberFormat("en-CA", { style: "percent", maximumFractionDigits: 0 });
const precisePercent = new Intl.NumberFormat("en-CA", { style: "percent", maximumFractionDigits: 1 });
const number = new Intl.NumberFormat("en-CA", { maximumFractionDigits: 0 });
const hectares = new Intl.NumberFormat("en-CA", { maximumFractionDigits: 2 });
const money = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  notation: "compact",
  maximumFractionDigits: 0,
});

// Shares of lots are unreliable below 10 lots (one lot moves them by over 10 points), so those
// indicators grey out such areas. The other indicators do not depend on the lot count.
// Each stop is the value that gets the matching color; colors blend between stops.
// Stops are round numbers that follow the distribution across areas rather than a straight
// line, so skewed indicators such as vacant land do not leave most areas pale.
const INDICATORS = [
  {
    key: "share_land_worth_more",
    label: "Lots where land is worth more than the building",
    sharesOfLots: true,
    stops: [0, 0.1, 0.2, 0.3, 0.45, 0.7],
    formatter: percent,
  },
  {
    key: "vacant_land_share",
    label: "Vacant land and surface parking (% of area)",
    stops: [0, 0.005, 0.02, 0.05, 0.1, 0.25],
    formatter: precisePercent,
  },
  {
    key: "share_built_before_1960",
    label: "Lots built before 1960",
    sharesOfLots: true,
    stops: [0, 0.2, 0.5, 0.75, 0.9, 1],
    formatter: percent,
  },
  {
    key: "dwellings_per_ha",
    label: "Dwellings per hectare",
    stops: [0, 20, 40, 60, 90, 150],
    formatter: number,
  },
  {
    key: "renter_share",
    label: "Renter households",
    stops: [0.2, 0.4, 0.55, 0.7, 0.82, 0.95],
    formatter: percent,
  },
  {
    key: "median_household_income",
    label: "Median household income (2020)",
    stops: [40000, 55000, 65000, 75000, 95000, 140000],
    formatter: money,
  },
];

function format(value, formatter) {
  return value === null || value === undefined ? "n/a" : formatter.format(value);
}

function isRated(properties, indicator) {
  const value = properties[indicator.key];
  return value !== null && value !== undefined && !(indicator.sharesOfLots && properties.few_lots);
}

function fillColor(indicator) {
  const ramp = ["interpolate", ["linear"], ["get", indicator.key]];
  indicator.stops.forEach((value, index) => ramp.push(value, COLORS[index]));
  const missing = ["==", ["get", indicator.key], null];
  const unrated = indicator.sharesOfLots ? ["any", ["get", "few_lots"], missing] : missing;
  return ["case", unrated, NO_DATA_COLOR, ramp];
}

// The stops are evenly spaced along the bar, matching how the colors are spread on the map.
function drawLegend(indicator) {
  const ticks = indicator.stops.map((value) => `<span>${indicator.formatter.format(value)}</span>`);
  ticks[ticks.length - 1] = `<span>${indicator.formatter.format(indicator.stops.at(-1))}+</span>`;
  document.getElementById("legend").innerHTML = `
    <div class="gradient" style="background: linear-gradient(to right, ${COLORS.join(", ")})"></div>
    <div class="ticks">${ticks.join("")}</div>
    <div class="no-data"><span class="swatch" style="background:${NO_DATA_COLOR}"></span>${indicator.sharesOfLots ? "Fewer than 10 lots" : "No data"}</div>`;
}

function topAreas(features, indicator) {
  return features
    .filter((feature) => isRated(feature.properties, indicator))
    .sort((a, b) => b.properties[indicator.key] - a.properties[indicator.key])
    .slice(0, TOP_COUNT);
}

function drawTable(features, indicator) {
  const rows = topAreas(features, indicator).map((feature, index) => {
    const value = format(feature.properties[indicator.key], indicator.formatter);
    return `<tr data-dauid="${feature.properties.dauid}"><td>${index + 1}</td><td>${feature.properties.dauid}</td><td>${value}</td></tr>`;
  });
  document.getElementById("top-areas").innerHTML = rows.join("");
}

function featureBounds(feature) {
  const polygons =
    feature.geometry.type === "Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  const bounds = new maplibregl.LngLatBounds();
  polygons.flat(2).forEach((point) => bounds.extend(point));
  return bounds;
}

function sheet(area) {
  const rows = [
    ...INDICATORS.slice(0, 4).map((indicator) => [indicator.label, format(area[indicator.key], indicator.formatter)]),
    ["Residential lots", format(area.residential_lots, number)],
    ["Dwellings", format(area.dwellings, number)],
    ["Vacant lots and surface parking", format(area.vacant_lots, number)],
    ["Vacant land and surface parking (ha)", format(area.vacant_land_ha, hectares)],
    ["Population (2021)", format(area.population, number)],
    ...INDICATORS.slice(4).map((indicator) => [indicator.label, format(area[indicator.key], indicator.formatter)]),
  ];
  const cells = rows.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join("");
  return `<div class="sheet"><h2>Dissemination area ${area.dauid}</h2><table>${cells}</table></div>`;
}

function openSheet(map, feature, lngLat) {
  new maplibregl.Popup().setLngLat(lngLat).setHTML(sheet(feature.properties)).addTo(map);
}

const map = new maplibregl.Map({
  container: "map",
  bounds: ISLAND_BOUNDS,
  style: "https://tiles.openfreemap.org/styles/positron",
});

map.on("load", async () => {
  map.resize();
  map.fitBounds(ISLAND_BOUNDS, { padding: 24, animate: false });

  // Revalidate with the server so a rebuilt file is never hidden by the browser cache.
  const areas = await (await fetch("data/areas.geojson", { cache: "no-cache" })).json();
  const select = document.getElementById("indicator");
  select.innerHTML = INDICATORS.map((indicator, index) => `<option value="${index}">${indicator.label}</option>`).join("");

  // Draw the areas under the basemap labels so street names stay readable.
  const firstLabelLayer = map.getStyle().layers.find((layer) => layer.type === "symbol").id;
  map.addSource("areas", { type: "geojson", data: areas });
  map.addLayer(
    { id: "areas-fill", type: "fill", source: "areas", paint: { "fill-opacity": 0.8 } },
    firstLabelLayer,
  );
  map.addLayer(
    {
      id: "areas-outline",
      type: "line",
      source: "areas",
      paint: { "line-color": "#ffffff", "line-width": 0.5 },
    },
    firstLabelLayer,
  );

  function show(indicator) {
    map.setPaintProperty("areas-fill", "fill-color", fillColor(indicator));
    drawLegend(indicator);
    drawTable(areas.features, indicator);
  }

  select.addEventListener("change", () => show(INDICATORS[select.value]));
  show(INDICATORS[0]);

  document.getElementById("top-areas").addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const feature = areas.features.find((item) => item.properties.dauid === row.dataset.dauid);
    const bounds = featureBounds(feature);
    map.fitBounds(bounds, { padding: 80, maxZoom: 15 });
    openSheet(map, feature, bounds.getCenter());
  });

  map.on("click", "areas-fill", (event) => openSheet(map, event.features[0], event.lngLat));
  map.on("mouseenter", "areas-fill", () => (map.getCanvas().style.cursor = "pointer"));
  map.on("mouseleave", "areas-fill", () => (map.getCanvas().style.cursor = ""));
});
