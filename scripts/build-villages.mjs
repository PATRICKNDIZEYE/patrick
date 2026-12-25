// Turns the village polygons from github.com/PATRICKNDIZEYE/rwanda-geo-map
// into the two files the home page map uses.
//
//   node scripts/build-villages.mjs path/to/rwanda-geo-map/data/villages.json
import { readFileSync, writeFileSync } from "node:fs";

const source = process.argv[2];
if (!source) {
  console.error("Usage: node scripts/build-villages.mjs path/to/villages.json");
  process.exit(1);
}

const WIDTH = 1000;
const PAD = 6;
const { features } = JSON.parse(readFileSync(source, "utf8"));

const outerRings = ({ type, coordinates }) =>
  type === "Polygon" ? [coordinates[0]] : coordinates.map((polygon) => polygon[0]);

// Centre of the largest ring, so villages split in two still get one dot.
function centre(geometry) {
  let best = { area: 0 };
  for (const ring of outerRings(geometry)) {
    const [ox, oy] = ring[0];
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      const x0 = ring[i][0] - ox, y0 = ring[i][1] - oy;
      const x1 = ring[i + 1][0] - ox, y1 = ring[i + 1][1] - oy;
      const cross = x0 * y1 - x1 * y0;
      a += cross;
      cx += (x0 + x1) * cross;
      cy += (y0 + y1) * cross;
    }
    if (a && Math.abs(a) > best.area) {
      best = { area: Math.abs(a), lon: ox + cx / (3 * a), lat: oy + cy / (3 * a) };
    }
  }
  if (!best.area) throw new Error("Village without an area");
  return best;
}

const points = features.map((f) => ({ ...centre(f.geometry), ...f.properties }));
const lons = points.map((p) => p.lon);
const lats = points.map((p) => p.lat);
const west = Math.min(...lons), north = Math.max(...lats);
const squash = Math.cos((2 * Math.PI) / 180);
const scale = (WIDTH - 2 * PAD) / ((Math.max(...lons) - west) * squash);
const height = Math.ceil((north - Math.min(...lats)) * scale + 2 * PAD);

const indexer = () => {
  const list = [], seen = new Map();
  return {
    list,
    of(key, value = key) {
      if (!seen.has(key)) seen.set(key, list.push(value) - 1);
      return seen.get(key);
    },
  };
};
// The source writes numbered villages as "Kibiraro Ii".
const tidy = (name) => name.trim().replace(/\s+/g, " ").replace(/ (Ii|Iii|Iv|Vi|Vii|Viii|Ix)$/, (n) => n.toUpperCase());

const names = indexer(), sectors = indexer(), districts = indexer();

const villages = [];
let path = "";
for (const p of points) {
  const x = Math.round((p.lon - west) * squash * scale + PAD);
  const y = Math.round((north - p.lat) * scale + PAD);
  const sector = sectors.of(p.sector_code, [p.sector_name.trim(), districts.of(p.district_name.trim())]);
  villages.push(x, y, names.of(tidy(p.village_name)), sector);
  path += `M${x} ${y}h0`;
}

writeFileSync(
  "public/data/villages.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}"><path d="${path}" stroke="#000" stroke-width="3.1" stroke-linecap="round"/></svg>\n`
);
writeFileSync(
  "public/data/villages.json",
  JSON.stringify({ names: names.list, sectors: sectors.list, districts: districts.list, villages }) + "\n"
);
console.log(`${points.length} villages, viewBox 0 0 ${WIDTH} ${height}`);
