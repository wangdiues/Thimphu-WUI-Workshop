/* Abbreviations: every abbreviation in the page text (not in code, links, buttons or section toggles) gets a dotted
   underline; a click, tap, Enter or Space opens a small card with its full form and what it means here.
   Esc, a click elsewhere or a second click closes it. One file for both workshop sites (2026-12-09). */
(() => {
  if (window.__abbr) return;
  window.__abbr = true;
  const A = {
    // Burn and spectral indices
    NBR: ["Normalized Burn Ratio", "(NIR − SWIR2) / (NIR + SWIR2). Healthy vegetation scores high and burned ground low, so a drop after a fire marks the burn."],
    dNBR: ["differenced Normalized Burn Ratio", "Pre-fire NBR minus post-fire NBR. A larger value means a bigger drop, usually more severe burning."],
    RdNBR: ["Relativized differenced Normalized Burn Ratio", "dNBR divided by a function of pre-fire NBR, so burns in sparse and in dense vegetation can be compared."],
    RBR: ["Relativized Burn Ratio", "dNBR divided by (pre-fire NBR + 1.001) (Parks et al. 2014). A stable way to compare severity across vegetation of different density."],
    NDVI: ["Normalized Difference Vegetation Index", "(NIR − Red) / (NIR + Red). Higher values mean more green, healthy vegetation."],
    CBI: ["Composite Burn Index", "A field score from 0 (unburned) to 3 (highest severity), built from ratings of fire effects in each vegetation layer of a plot."],
    FIREMON: ["Fire Effects Monitoring and Inventory System", "The US Forest Service field protocol that includes the Composite Burn Index (CBI)."],
    FRP: ["Fire Radiative Power", "Heat radiated by a fire at the moment of a satellite detection, in megawatts (MW). It measures fire intensity, not burn severity."],
    MW: ["Megawatt", "One million watts. Fire radiative power (FRP) is given in MW."],
    FWI: ["Fire Weather Index", "The Canadian rating of fire danger from temperature, humidity, wind and rain."],
    // Light and bands
    NIR: ["Near-infrared", "Light just beyond red (about 0.8 µm). Healthy leaves reflect it strongly; it drops after a fire."],
    SWIR: ["Shortwave infrared", "Light at about 1.6–2.3 µm. Burned, dry ground reflects more of it than green vegetation."],
    SWIR2: ["Shortwave infrared band 2", "The longer SWIR band (about 2.2 µm: Sentinel-2 band 12, Landsat band 7), used in NBR."],
    B8A: ["Sentinel-2 band 8A", "The narrow near-infrared band (865 nm), used as NIR in NBR."],
    RGB: ["Red, green, blue", "A natural-colour image made from the three visible bands."],
    TOA: ["Top of atmosphere", "Reflectance as measured above the atmosphere, before atmospheric correction."],
    SR: ["Surface reflectance", "Reflectance corrected for the atmosphere, as if measured at the ground."],
    L1C: ["Level-1C", "The Sentinel-2 product with top-of-atmosphere reflectance on a map grid."],
    L2A: ["Level-2A", "The Sentinel-2 product with surface reflectance and the scene classification layer (SCL)."],
    SCL: ["Scene Classification Layer", "The Sentinel-2 Level-2A band that labels each pixel as cloud, shadow, water, vegetation and so on; used to mask clouds."],
    // Satellites, sensors and products
    MSI: ["MultiSpectral Instrument", "The 13-band camera on the Sentinel-2 satellites."],
    OLI: ["Operational Land Imager", "The multispectral camera on Landsat 8 and Landsat 9."],
    PALSAR: ["Phased Array type L-band Synthetic Aperture Radar", "The radar on the ALOS and ALOS-2 satellites; it sees through cloud and is used for forest and biomass maps."],
    "PALSAR-2": ["Phased Array type L-band Synthetic Aperture Radar-2", "The radar on the ALOS-2 satellite; it sees through cloud and is used for forest and biomass maps."],
    "S-NPP": ["Suomi National Polar-orbiting Partnership", "The NASA/NOAA satellite that carries the VIIRS sensor."],
    SAFE: ["Standard Archive Format for Europe", "The folder format in which Sentinel images are delivered (names end in .SAFE)."],
    UMD: ["University of Maryland", "Home of the Hansen global forest change maps (tree cover loss)."],
    README: ["README (read me)", "A short text file that explains what a folder or data set holds."],
    MODIS: ["Moderate Resolution Imaging Spectroradiometer", "A NASA sensor on the Terra and Aqua satellites. It detects active fires at 1 km and maps burned area at 500 m."],
    VIIRS: ["Visible Infrared Imaging Radiometer Suite", "A sensor on the Suomi NPP, NOAA-20 and NOAA-21 satellites. It detects active fires at 375 m."],
    FIRMS: ["Fire Information for Resource Management System", "The NASA service that distributes MODIS and VIIRS active-fire detections."],
    LANCE: ["Land, Atmosphere Near real-time Capability for EOS", "The NASA system that delivers satellite data within hours; FIRMS uses it for the most recent detections."],
    MCD64A1: ["MODIS burned-area product", "A monthly 500 m map of burned pixels with the day of burning, from the MODIS sensors."],
    GEDI: ["Global Ecosystem Dynamics Investigation", "A NASA laser instrument on the International Space Station that measures forest height and structure."],
    ALOS: ["Advanced Land Observing Satellite", "A Japanese (JAXA) satellite series; its data give elevation models and forest maps."],
    DEM: ["Digital Elevation Model", "A raster of ground height. Slope and walking time are calculated from it."],
    DW: ["Dynamic World", "Google and WRI's 10 m land-cover map made from Sentinel-2 images."],
    WC: ["WorldCover", "ESA's 10 m global land-cover map."],
    FTM: ["Forest Type Map", "Bhutan's national map of forest types."],
    AGB: ["Above-ground biomass", "The mass of living vegetation above the soil, usually in tonnes per hectare."],
    LULC: ["Land use and land cover", "Maps of what covers the ground and how the land is used."],
    CHELSA: ["Climatologies at High resolution for the Earth's Land Surface Areas", "A 1 km global climate data set."],
    CCI: ["Climate Change Initiative", "The ESA programme that produces long climate records such as land cover and biomass."],
    GRIB: ["General Regularly-distributed Information in Binary form", "A file format for weather and climate data."],
    STAC: ["SpatioTemporal Asset Catalog", "A standard way to list and search satellite images and other map files."],
    // The WUI
    WUI: ["Wildland–urban interface", "Where buildings meet or mix with wildland vegetation: intermix (houses among the vegetation) and interface (houses next to it)."],
    US: ["United States", "Here: field plots measured in the United States."],
    "US@rule": ["United States (the US WUI rule)", "The Radeloff et al. (2005) United States definition of the WUI: at least 6.17 buildings per km² with 50% or more wildland vegetation, or within 2,400 m of a vegetation patch of at least 5 km² (500 m radius). Practical 01 starts from it and Practical 02 calibrates it for Thimphu."],
    UK: ["United Kingdom", ""],
    // Maps and coordinates
    GIS: ["Geographic Information System", "Software for storing, analysing and mapping geographic data."],
    QGIS: ["QGIS (formerly Quantum GIS)", "Free, open-source desktop GIS software."],
    GPS: ["Global Positioning System", "Satellite navigation that gives a position on the ground; used to find and record field plots."],
    CRS: ["Coordinate reference system", "Defines how map coordinates relate to places on the Earth."],
    EPSG: ["EPSG registry (European Petroleum Survey Group)", "Numbered codes for coordinate systems: EPSG:5266 is the Bhutan National Grid, EPSG:4326 is latitude and longitude (WGS 84)."],
    UTM: ["Universal Transverse Mercator", "A worldwide set of map zones measured in metres; Bhutan lies in zones 45N and 46N."],
    WGS: ["World Geodetic System", "WGS 84, the global datum used by GPS. Latitude and longitude in WGS 84 are EPSG:4326."],
    WGS84: ["World Geodetic System 1984", "The global datum used by GPS. Latitude and longitude in WGS 84 are EPSG:4326."],
    DRUKREF: ["DRUKREF 03", "Bhutan's national geodetic reference frame, the basis of the Bhutan National Grid (EPSG:5266)."],
    OSM: ["OpenStreetMap", "The free, volunteer-made world map; source of roads and other features."],
    UTC: ["Coordinated Universal Time", "The world reference time. Bhutan time is UTC + 6 hours."],
    BTT: ["Bhutan Time", "UTC + 6 hours."],
    // Files and computers
    CSV: ["Comma-separated values", "A plain-text table: one row per line, columns separated by commas. Opens in Excel or R."],
    PDF: ["Portable Document Format", "A document file that looks the same on every computer."],
    PNG: ["Portable Network Graphics", "An image file without quality loss; used for the figures."],
    JPG: ["JPEG (Joint Photographic Experts Group)", "A compressed image format for photographs."],
    GeoTIFF: ["Georeferenced TIFF (Tagged Image File Format)", "A raster image file that also stores its map coordinates."],
    GeoPackage: ["GeoPackage (.gpkg)", "One open file that holds map layers (points, lines, polygons and rasters) with their attributes; opens in QGIS, ArcGIS and R."],
    ZIP: ["ZIP archive", "One compressed file that holds many files and folders."],
    JSON: ["JavaScript Object Notation", "A text format for structured data."],
    GeoJSON: ["GeoJSON", "JSON for map features: points, lines and polygons with their attributes."],
    KML: ["Keyhole Markup Language", "The Google Earth file format for points, lines and polygons."],
    GPX: ["GPS Exchange Format", "A file of GPS waypoints and tracks that handheld GPS units and phone apps can load."],
    KB: ["Kilobyte", "About a thousand bytes of file size."],
    MB: ["Megabyte", "About a million bytes of file size."],
    GB: ["Gigabyte", "About a billion bytes of file size or memory."],
    RAM: ["Random-access memory", "The computer's working memory. R holds the rasters it works on here."],
    URL: ["Uniform Resource Locator", "A web address."],
    API: ["Application programming interface", "A way for programs to request data from a service."],
    AI: ["Artificial intelligence", ""],
    ID: ["Identifier", "A code that names one record, such as one fire or one plot."],
    CC: ["Creative Commons", "CC BY is the Creative Commons Attribution licence: free to reuse with credit to the author."],
    // Statistics
    CI: ["Confidence interval", "The range that is likely to contain the true value; 95% CI is the usual choice."],
    IQR: ["Interquartile range", "The spread of the middle half of the values, from the 25th to the 75th percentile."],
    TP: ["True positive", "Predicted yes and actually yes: here, a building flagged as exposed that did have fire nearby."],
    TN: ["True negative", "Predicted no and actually no."],
    FP: ["False positive", "Predicted yes but actually no: a false alarm."],
    FN: ["False negative", "Predicted no but actually yes: a miss."],
    PPV: ["Positive predictive value", "The share of predicted positives that are correct: TP / (TP + FP)."],
    NPV: ["Negative predictive value", "The share of predicted negatives that are correct: TN / (TN + FN)."],
    // Organisations and services
    DoFPS: ["Department of Forests and Park Services", "Bhutan's forest department; it records the fire incidents used in these practicals."],
    FMID: ["Forest Monitoring and Information Division", "The DoFPS division that runs the National Forest Inventory and forest mapping."],
    NFI: ["National Forest Inventory", "Bhutan's national network of measured forest plots, run by DoFPS (FMID)."],
    NLCS: ["National Land Commission Secretariat", "Bhutan's agency for land records, cadastral maps and the national grid."],
    NSB: ["National Statistics Bureau", "Bhutan's statistics agency; source of census data."],
    NSSC: ["National Soil Services Centre", "Bhutan's soil survey agency; source of the soil map."],
    MoIT: ["Ministry of Infrastructure and Transport", "Bhutan's ministry responsible for roads and infrastructure."],
    MoESD: ["Ministry of Education and Skills Development", "Bhutan's education ministry; source of school locations."],
    MoH: ["Ministry of Health", "Bhutan's health ministry; source of hospital and health-centre locations."],
    BPC: ["Bhutan Power Corporation", "Bhutan's electricity utility; source of power-line locations."],
    RBP: ["Royal Botanical Park", "The Royal Botanical Park at Lamperi (Dochula). Fire lines and burning plans there are flagged, not excluded."],
    "RBP@police": ["Royal Bhutan Police", "Bhutan's police service, which runs the fire services."],
    JDWNP: ["Jigme Dorji Wangchuck National Park", "Bhutan's national park that covers the north of Thimphu Dzongkhag."],
    NASA: ["National Aeronautics and Space Administration", "The US space agency; source of MODIS, VIIRS, FIRMS and Landsat data (with USGS)."],
    ESA: ["European Space Agency", "Runs the Sentinel satellites with the EU Copernicus programme; source of WorldCover."],
    USGS: ["United States Geological Survey", "Distributes Landsat images through EarthExplorer."],
    USDA: ["United States Department of Agriculture", "Its Forest Service developed the CBI field method (FIREMON)."],
    ECMWF: ["European Centre for Medium-Range Weather Forecasts", "Produces the ERA5 weather data used for fire weather."],
    CDS: ["Climate Data Store", "The Copernicus portal for downloading climate and weather data."],
    WRI: ["World Resources Institute", "A research organisation; co-developer of Dynamic World."],
    ORNL: ["Oak Ridge National Laboratory", "A US national laboratory; its DAAC archives vegetation and biomass data."],
    DAAC: ["Distributed Active Archive Center", "A NASA data centre; the ORNL DAAC holds biomass and vegetation data."],
    GEE: ["Google Earth Engine", "Google's cloud platform for analysing satellite images."],
    AWS: ["Amazon Web Services", "The cloud service that hosts public satellite archives such as Sentinel-2."],
  };
  const keys = Object.keys(A).filter((k) => !k.includes("@")).sort((a, b) => b.length - a.length);
  const RE = new RegExp(`(?<![\\w.:-])(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(s?)(?![\\w-]|\/\\w)`, "g");
  const SKIP = "pre, code, kbd, samp, a, button, label, summary, select, option, textarea, script, style, svg, .gl, .gl-tip, abbr, .ab-tip, .console, header.bar, nav, .xsite-card, [data-no-abbr]";

  const css = document.createElement("style");
  css.textContent = `
abbr.ab { text-decoration: underline dotted color-mix(in srgb, var(--teal, #136207) 70%, transparent); text-underline-offset: .18em; text-decoration-thickness: 1.5px; cursor: help; border-radius: 3px; }
abbr.ab:hover, abbr.ab[aria-expanded="true"] { background: color-mix(in srgb, var(--teal, #136207) 14%, transparent); }
abbr.ab:focus-visible { outline: 2px solid var(--focus, #c47a1f); outline-offset: 1px; }
.ab-tip { position: absolute; z-index: 1000; max-width: 340px; padding: .7rem .85rem .75rem; border: 1px solid var(--line, #cad5c9); border-left: 3px solid var(--teal, #136207); border-radius: 10px; background: var(--paper, #fff); color: var(--ink, #172d27); box-shadow: 0 14px 34px -14px rgb(0 0 0 / .45); font: 400 .9rem/1.45 var(--sans, system-ui, sans-serif); }
.ab-tip b { display: block; color: var(--teal, #136207); font-size: .95rem; }
.ab-tip .ab-full { display: block; font-weight: 600; margin: .05rem 0 .25rem; }
.ab-tip .ab-mean { display: block; color: var(--dim, #4b6158); }
.ab-tip[hidden] { display: none; }
@media print { abbr.ab { text-decoration: none; } .ab-tip { display: none !important; } }`;
  document.head.append(css);

  const main = document.querySelector("main") || document.body;
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (!n.data.trim() || n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  for (let n; (n = walker.nextNode()); ) if (RE.test(n.data)) nodes.push(n), (RE.lastIndex = 0);
  RE.lastIndex = 0;
  for (const node of nodes) {
    const frag = document.createDocumentFragment();
    let at = 0;
    node.data.replace(RE, (m, key, plural, idx) => {
      if (idx > at) frag.append(node.data.slice(at, idx));
      const ab = document.createElement("abbr");
      ab.className = "ab"; ab.dataset.ab = key; ab.textContent = key + plural;
      ab.tabIndex = 0; ab.setAttribute("role", "button"); ab.setAttribute("aria-expanded", "false");
      ab.setAttribute("aria-label", `${key + plural}: show the full form`);
      frag.append(ab); at = idx + m.length; return m;
    });
    if (at < node.data.length) frag.append(node.data.slice(at));
    node.replaceWith(frag);
  }

  const tip = document.createElement("div");
  tip.className = "ab-tip"; tip.id = "ab-tip"; tip.setAttribute("role", "dialog"); tip.hidden = true;
  document.body.append(tip);
  let openFor = null;
  const close = () => { if (!openFor) return; openFor.setAttribute("aria-expanded", "false"); openFor.removeAttribute("aria-controls"); tip.hidden = true; openFor = null; };
  const open = (ab) => {
    const near = (ab.closest("p, li, td, th, dd, figcaption, h2, h3, h4") || ab.parentElement).textContent;
    const key = ab.dataset.ab === "RBP" && /fire service/i.test(near) ? "RBP@police"
      : ab.dataset.ab === "US" && /\b(rules?|baseline|Radeloff|definition|value|WUI)\b/i.test(near) ? "US@rule" : ab.dataset.ab;
    const [full, mean] = A[key];
    tip.textContent = "";
    const b = document.createElement("b"); b.textContent = ab.dataset.ab;
    const f = document.createElement("span"); f.className = "ab-full"; f.textContent = full;
    tip.append(b, f);
    if (mean) { const m = document.createElement("span"); m.className = "ab-mean"; m.textContent = mean; tip.append(m); }
    tip.setAttribute("aria-label", `${ab.dataset.ab}: ${full}`);
    tip.hidden = false;
    const r = ab.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
    tip.style.width = w + "px";
    tip.style.left = Math.max(12, Math.min(r.left + scrollX, scrollX + innerWidth - w - 12)) + "px";
    const below = r.bottom + 8, h = tip.offsetHeight;
    tip.style.top = (below + h > innerHeight && r.top - h - 8 > 0 ? r.top - h - 8 : below) + scrollY + "px";
    openFor?.setAttribute("aria-expanded", "false");
    ab.setAttribute("aria-expanded", "true"); ab.setAttribute("aria-controls", "ab-tip");
    openFor = ab;
  };
  document.addEventListener("click", (e) => {
    const ab = e.target.closest("abbr.ab");
    if (ab) { e.preventDefault(); openFor === ab ? close() : open(ab); return; }
    if (!e.target.closest(".ab-tip")) close();
  });
  document.addEventListener("keydown", (e) => {
    const ab = e.target.closest?.("abbr.ab");
    if (ab && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openFor === ab ? close() : open(ab); }
    else if (e.key === "Escape" && openFor) { const was = openFor; close(); was.focus(); }
  });
  addEventListener("resize", close);
})();
