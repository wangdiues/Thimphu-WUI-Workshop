// ---------------------------------------------------------------------------------- 1. settings
// EPSG:5266 uses metres. The 10 m and 50 m transforms use the same grid origin,
// so a 50 m cell covers a 5-by-5 block of 10 m cells. The explicit transforms
// fix both pixel size and grid alignment for downstream comparisons.
// https://epsg.io/5266
// https://developers.google.com/earth-engine/guides/exporting_images
var DZONGKHAG  = 'Wangdue Phodrang';                         // change to run another dzongkhag
var BUFFER_M   = 5000;                           // context buffer, as for Thimphu
var CRS        = 'EPSG:5266';                    // DRUKREF 03 / Bhutan National Grid
var GRID_10M   = [10, 0, 0, 0, -10, 0];
var GRID_50M   = [50, 0, 0, 0, -50, 0];
var FOLDER     = 'wangdue-phodrang_WUI_GEE';                 // Google Drive folder for every export
var PREFIX     = 'wangdue-phodrang';
var DW_YEARS   = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

// ---------------------------------------------------------------------------------- 2. study area
// The dzongkhag asset is the project boundary source. Record its source agency
// and vintage separately when citing it, since the asset ID only identifies its location.
// The GeoJSON preserves both polygons. Land-cover rasters use the rectangular extent,
// so they can contain pixels outside the Bhutan-clipped buffer. WorldPop and GLO-30
// use padded rectangles. The R input script uses the buffer polygon as an analysis mask.
// If access is restricted, substitute your authorised national asset and field.
var dzongkhags = ee.FeatureCollection('users/wangdiues/Dzongkhags');
var dz      = dzongkhags.filter(ee.Filter.eq('DzgName', DZONGKHAG));
if (dz.size().getInfo() !== 1) throw new Error('Check district spelling and DzgName in the boundary asset.');
var dzGeom  = dz.geometry(1);
var bhutan  = dzongkhags.geometry(1);
var buffer  = dzGeom.buffer(BUFFER_M, 1).intersection(bhutan, 1);
var region  = buffer.bounds(1);                  // rectangle used for every raster export

print('Dzongkhags in the asset', dzongkhags.aggregate_array('DzgName'));
print(DZONGKHAG + ' area (km2)', dzGeom.area(1).divide(1e6));
print(DZONGKHAG + ' + 5 km buffer area (km2)', buffer.area(1).divide(1e6));

Map.centerObject(dz, 10);
Map.addLayer(ee.Image().paint(dzongkhags, 0, 1), {palette: ['888888']}, 'All dzongkhags');
Map.addLayer(ee.Image().paint(ee.FeatureCollection([ee.Feature(buffer)]), 0, 2), {palette: ['0000FF']}, 'Context buffer (5 km)');
Map.addLayer(ee.Image().paint(dz, 0, 3), {palette: ['FF0000']}, DZONGKHAG);

var studyArea = ee.FeatureCollection([
  ee.Feature(dzGeom,  {layer: 'dzongkhag',      dzongkhag: DZONGKHAG, name: DZONGKHAG}),
  ee.Feature(buffer,  {layer: 'context_buffer', dzongkhag: DZONGKHAG, name: DZONGKHAG + ' + 5 km (Bhutan only)'})
]);
Export.table.toDrive({
  collection: studyArea, description: PREFIX + '_study_area', folder: FOLDER,
  fileNamePrefix: PREFIX + '_study_area', fileFormat: 'GeoJSON'
});

// ---------------------------------------------------------------------------------- 3. Dynamic World 2016-2026
// Per year: most frequent label of each 10 m pixel (mode), then the share of each class in every 50 m cell
// (25 x 10 m pixels), in percent. valid_obs = mean number of cloud-free images per 10 m pixel.
// Band order matches the Thimphu files: trees, grass, crops, shrub, built, bare, water, valid_obs.
// 255 = no data (no cloud-free image in that 50 m cell).
// Source: Brown et al. (2022), Dynamic World V1, DOI 10.1038/s41597-022-01307-4.
// https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1
// The annual mode uses each valid 10 m label in the calendar-year date window.
// If an export is run before a year ends, that year's composite uses the observations available then.
// The 50 m means summarize where each annual class occurs over valid input pixels.
// Flooded vegetation and snow/ice are valid labels omitted from the exported shares.
// Omitted classes and integer rounding mean the seven shares need not sum to 100.
// `valid_obs` includes zeros for masked counts filled before aggregation. It is a rounded
// mean capped at 254. A cell may have `valid_obs` of 0 and class shares encoded as 255.
// The R input script converts the stored value 255 to NA.
// https://developers.google.com/earth-engine/apidocs/ee-image-reduceresolution
var DW_CLASSES = {trees: 1, grass: 2, crops: 4, shrub: 5, built: 6, bare: 7, water: 0};
var DW_NAMES = ['trees', 'grass', 'crops', 'shrub', 'built', 'bare', 'water'];

function dwShares(year) {
  var col = ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1')
    .filterBounds(region)
    .filterDate(year + '-01-01', (year + 1) + '-01-01');
  var label10 = col.select('label').reduce(ee.Reducer.mode())
    .reproject({crs: CRS, crsTransform: GRID_10M});
  var obs10 = col.select('label').count().unmask(0)
    .reproject({crs: CRS, crsTransform: GRID_10M});
  var shares = ee.Image.cat(DW_NAMES.map(function (n) {
    return label10.eq(DW_CLASSES[n]).rename(n);
  }));
  var to50 = function (img) {
    return img.reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 64})
              .reproject({crs: CRS, crsTransform: GRID_50M});
  };
  return to50(shares).multiply(100).round()
    .addBands(to50(obs10).round().min(254).rename('valid_obs'))
    .unmask(255).toUint8()
    .set('year', year, 'images', col.size());
}

DW_YEARS.forEach(function (y) {
  Export.image.toDrive({
    image: dwShares(y), description: PREFIX + '_dw_' + y + '_shares_50m', folder: FOLDER,
    fileNamePrefix: PREFIX + '_dw_' + y + '_shares_50m',
    region: region, crs: CRS, crsTransform: GRID_50M, maxPixels: 1e10
  });
});
var dw2023 = dwShares(2023);
print('Dynamic World images used in 2023', dw2023.get('images'));
Map.addLayer(dw2023.select('built').updateMask(dw2023.select('built').neq(255)).clip(buffer),
             {min: 0, max: 100, palette: ['ffffff', 'C4281B']}, 'Dynamic World 2023 built share (%)', false);

// ---------------------------------------------------------------------------------- 4. ESA WorldCover 2021
// Share (0-1) of each 50 m cell in tree cover (10), shrubland (20), grassland (30), cropland (40),
// built-up (50) and bare / sparse vegetation (60) or snow and ice (70).
// Source: ESA WorldCover 2021 v200, DOI 10.5281/zenodo.7254221.
// https://developers.google.com/earth-engine/datasets/catalog/ESA_WorldCover_v200
// The 50 m bands are fractions of valid input area on a 0-1 scale.
// `wc_bare` pools bare/sparse vegetation and snow/ice. Unexported classes such
// as permanent water contribute to the denominator, so the six bands may sum to less than 1.
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map');
var wc10 = wc.reproject({crs: CRS, crsTransform: GRID_10M});
var wcShares = ee.Image.cat([
  wc10.eq(10).rename('wc_tree'), wc10.eq(20).rename('wc_shrub'), wc10.eq(30).rename('wc_grass'),
  wc10.eq(40).rename('wc_crop'), wc10.eq(50).rename('wc_built'), wc10.eq(60).or(wc10.eq(70)).rename('wc_bare')
]).reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 64})
  .reproject({crs: CRS, crsTransform: GRID_50M}).toFloat();
Export.image.toDrive({
  image: wcShares, description: PREFIX + '_worldcover_2021_shares_50m', folder: FOLDER,
  fileNamePrefix: PREFIX + '_worldcover_2021_shares_50m',
  region: region, crs: CRS, crsTransform: GRID_50M, maxPixels: 1e10
});
Map.addLayer(wcShares.select('wc_tree').clip(buffer), {min: 0, max: 1, palette: ['ffffff', '006400']}, 'WorldCover 2021 tree share', false);

// ---------------------------------------------------------------------------------- 5. WorldPop 2020 constrained
// Kept on its own ~100 m grid; R moves it to 50 m and keeps the total. Cells outside settlements are 0.
// Source: WorldPop constrained, unadjusted age/sex population collection, Bhutan 2020.
// https://developers.google.com/earth-engine/datasets/catalog/WorldPop_GP_100m_pop_age_sex_cons_unadj
// `population` is estimated people per source cell. The R input script converts counts
// to people per square metre, averages density onto the 50 m grid, and converts back
// to people per cell. It prints source and regridded buffer totals as a check.
var pop = ee.ImageCollection('WorldPop/GP/100m/pop_age_sex_cons_unadj')
  .filter(ee.Filter.eq('country', 'BTN')).filter(ee.Filter.eq('year', 2020))
  .first().select('population').unmask(0).toFloat();
Export.image.toDrive({
  image: pop, description: PREFIX + '_worldpop_2020_constrained', folder: FOLDER,
  fileNamePrefix: PREFIX + '_worldpop_2020_constrained',
  region: region.buffer(1000, 1).bounds(1), crs: 'EPSG:4326',
  crsTransform: [0.0008333333299530071, 0, 88.75124966, 0, -0.0008333333300871342, 28.324583422], maxPixels: 1e10
});
print('WorldPop 2020 people in ' + DZONGKHAG, pop.reduceRegion({reducer: ee.Reducer.sum(), geometry: dzGeom, scale: 100, maxPixels: 1e10}));
Map.addLayer(pop.selfMask().clip(buffer), {min: 0, max: 20, palette: ['ffffcc', 'fd8d3c', '800026']}, 'WorldPop 2020 constrained', false);

// ---------------------------------------------------------------------------------- 6. Copernicus GLO-30 DEM
// Native 1 arc-second grid; R resamples to 50 m (bilinear) and derives slope and aspect.
// Source: Copernicus DEM GLO-30, release 2024_1.
// https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_DEM_GLO30_2024_1
// GLO-30 is a digital surface model, so canopy and structures can affect its elevation.
// Heights are in metres relative to EGM2008. The 1,500 m export padding supplies
// extra coverage around the study-area extent. `scripts/05_fire_mgmt_sites.R`
// projects the elevation to 50 m and derives slope and aspect.
var demCol = ee.ImageCollection('COPERNICUS/DEM/GLO30_2024_1').filterBounds(region).select('DEM');
var dem = demCol.mosaic().setDefaultProjection(demCol.first().projection()).toFloat();
Export.image.toDrive({
  image: dem, description: PREFIX + '_dem_glo30', folder: FOLDER, fileNamePrefix: PREFIX + '_dem_glo30',
  region: region.buffer(1500, 1).bounds(1), crs: 'EPSG:4326',
  crsTransform: [0.0002777777777777778, 0, 88.99986111111112, 0, -0.0002777777777777778, 28.000138888888888], maxPixels: 1e10
});
Map.addLayer(dem.clip(buffer), {min: 1500, max: 5000, palette: ['006837', 'ffffbf', 'a50026', 'ffffff']}, 'GLO-30 elevation', false);

// ---------------------------------------------------------------------------------- 7. Open Buildings V3
// One point per building (polygon centroid) with its confidence and footprint area. All confidences are
// kept; R applies the 0.70 threshold and tests 0.65-0.80, as for Thimphu.
// Source: Google Research Open Buildings V3 polygon collection.
// https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings_v3_polygons
// The spatial filter selects intersecting footprints before centroid conversion,
// so some exported centroids can lie outside the buffer. `area_in_meters` is the
// original footprint area in square metres. `confidence` is the detection score.
// The 0.70 filter below only controls the map preview. The GeoJSON retains every
// selected feature, and `scripts/02_wui_map.R` applies the analysis threshold.
var ob = ee.FeatureCollection('GOOGLE/Research/open-buildings/v3/polygons')
  .filterBounds(buffer)
  .map(function (f) {
    return ee.Feature(f.geometry().centroid(1), {
      full_plus_code: f.get('full_plus_code'), confidence: f.get('confidence'), area_in_meters: f.get('area_in_meters')
    });
  });
print('Open Buildings V3 footprints touching the buffer', ob.size());
Export.table.toDrive({
  collection: ob, description: PREFIX + '_open_buildings_v3', folder: FOLDER,
  fileNamePrefix: PREFIX + '_open_buildings_v3', fileFormat: 'GeoJSON'
});
Map.addLayer(ob.filter(ee.Filter.gte('confidence', 0.7)), {color: 'yellow'}, 'Open Buildings V3 (confidence >= 0.70)', false);
