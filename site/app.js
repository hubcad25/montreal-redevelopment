const FEW_LOTS_COLOR = "#d3d2ce";
const ISLAND_BOUNDS = [
  [-73.98, 45.4],
  [-73.47, 45.71],
];
const CLASSES = [
  { from: 0.0, label: "Under 10%", color: "#b7d3f6" },
  { from: 0.1, label: "10 to 20%", color: "#6da7ec" },
  { from: 0.2, label: "20 to 30%", color: "#3987e5" },
  { from: 0.3, label: "30 to 50%", color: "#256abf" },
  { from: 0.5, label: "50% or more", color: "#104281" },
];

const percent = new Intl.NumberFormat("en-CA", { style: "percent", maximumFractionDigits: 0 });
const number = new Intl.NumberFormat("en-CA", { maximumFractionDigits: 0 });
const hectares = new Intl.NumberFormat("en-CA", { maximumFractionDigits: 1 });
const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });

function format(value, formatter) {
  return value === null || value === undefined ? "n/a" : formatter.format(value);
}

function fillColor() {
  const steps = ["step", ["get", "share_land_worth_more"], CLASSES[0].color];
  for (const item of CLASSES.slice(1)) {
    steps.push(item.from, item.color);
  }
  return ["case", ["get", "few_lots"], FEW_LOTS_COLOR, steps];
}

function drawLegend() {
  const items = [...CLASSES, { label: "Fewer than 10 lots (not rated)", color: FEW_LOTS_COLOR }];
  document.getElementById("legend").innerHTML = items
    .map((item) => `<li><span class="swatch" style="background:${item.color}"></span>${item.label}</li>`)
    .join("");
}

function sheet(area) {
  const rows = [
    ["Land worth more than building", format(area.share_land_worth_more, percent)],
    ["Residential lots", format(area.residential_lots, number)],
    ["Dwellings", format(area.dwellings, number)],
    ["Dwellings per hectare", format(area.dwellings_per_ha, number)],
    ["Lots built before 1960", format(area.share_built_before_1960, percent)],
    ["Vacant lots and surface parking", format(area.vacant_lots, number)],
    ["Their area (ha)", format(area.vacant_land_ha, hectares)],
    ["Population (2021)", format(area.population, number)],
    ["Median household income (2020)", format(area.median_household_income, money)],
    ["Renter households", format(area.renter_share, percent)],
  ];
  const cells = rows.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join("");
  return `<div class="sheet"><h2>Dissemination area ${area.dauid}</h2><table>${cells}</table></div>`;
}

const map = new maplibregl.Map({
  container: "map",
  bounds: ISLAND_BOUNDS,
  style: "https://tiles.openfreemap.org/styles/positron",
});

map.on("load", () => {
  map.resize();
  map.fitBounds(ISLAND_BOUNDS, { padding: 24, animate: false });
  // Draw the areas under the basemap labels so street names stay readable.
  const firstLabelLayer = map.getStyle().layers.find((layer) => layer.type === "symbol").id;
  map.addSource("areas", { type: "geojson", data: "data/areas.geojson" });
  map.addLayer(
    {
      id: "areas-fill",
      type: "fill",
      source: "areas",
      paint: { "fill-color": fillColor(), "fill-opacity": 0.8 },
    },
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

  map.on("click", "areas-fill", (event) => {
    new maplibregl.Popup().setLngLat(event.lngLat).setHTML(sheet(event.features[0].properties)).addTo(map);
  });
  map.on("mouseenter", "areas-fill", () => (map.getCanvas().style.cursor = "pointer"));
  map.on("mouseleave", "areas-fill", () => (map.getCanvas().style.cursor = ""));
});

drawLegend();
