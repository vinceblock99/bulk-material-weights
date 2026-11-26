// Checks every row of the dataset. No dependencies: node test/validate.mjs
import { readFileSync } from "node:fs";

const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const FAMILIES = [
  "gravel",
  "landscape",
  "base",
  "sand",
  "dirt",
  "asphalt",
  "mulch",
  "concrete",
  "riprap",
];
const UNITS = ["lb/yd3", "lb/ft3", "kg/m3", "ton/yd3", "lb/yd2-in"];
const PRICE_UNITS = ["ton", "yd3"];
const CATEGORIES = ["pea", "clean", "base", "river", "decorative", "dg"];
const LB_PER_FT3_PER_KG_PER_M3 = 0.3048 ** 3 / 0.45359237;
/** Loose aggregate to compacted asphalt and concrete all sit inside this band. */
const PLAUSIBLE_LB_PER_FT3 = { min: 30, max: 200 };

/** Reads RFC 4180 CSV into rows of fields. */
function parseCsv(csv) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (quoted) {
      if (char === '"' && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row = [...row, field];
      field = "";
    } else if (char === "\n") {
      rows.push([...row, field]);
      row = [];
      field = "";
    } else field += char;
  }
  if (quoted) throw new Error("Unterminated quoted field in CSV.");
  return field || row.length ? [...rows, [...row, field]] : rows;
}
function records(path) {
  const [header, ...rows] = parseCsv(readFileSync(path, "utf8"));
  return rows.map((fields, index) => {
    if (fields.length !== header.length)
      throw new Error(
        `${path} row ${index + 2}: expected ${header.length} fields.`,
      );
    return Object.fromEntries(header.map((name, i) => [name, fields[i]]));
  });
}
/** The published figure in lb/ft³, worked out again from its own unit. */
function lbPerCubicFoot(value, unit) {
  switch (unit) {
    case "lb/ft3":
      return value;
    case "lb/yd3":
      return value / 27;
    case "kg/m3":
      return value * LB_PER_FT3_PER_KG_PER_M3;
    case "ton/yd3":
      return (value * 2000) / 27;
    case "lb/yd2-in":
      // Pounds per square yard per inch: 9 ft² × 1/12 ft = 0.75 ft³.
      return value / 0.75;
    default:
      throw new Error(`Unknown unit ${unit}.`);
  }
}

const problems = [];
const check = (ok, message) => {
  if (!ok) problems.push(message);
};
const close = (a, b, tolerance) => Math.abs(a - b) <= tolerance;

const weights = records("data/bulk-density.csv");
const ids = new Set();
for (const row of weights) {
  const at = `bulk-density ${row.id}`;
  check(row.id && !ids.has(row.id), `${at}: id is missing or repeated`);
  ids.add(row.id);
  check(row.supplier && row.material && row.scope, `${at}: empty text field`);
  check(FAMILIES.includes(row.family), `${at}: family ${row.family}`);
  check(
    ["published", "general-estimate"].includes(row.basis),
    `${at}: basis ${row.basis}`,
  );
  check(
    UNITS.includes(row.published_unit),
    `${at}: unit ${row.published_unit}`,
  );
  check(/^https:\/\/\S+$/.test(row.source_url), `${at}: source_url`);
  check(ISO_DATE.test(row.recorded_date), `${at}: recorded_date`);
  check(
    row.document_date === "" ||
      (ISO_DATE.test(row.document_date) &&
        row.document_date <= row.recorded_date),
    `${at}: document_date`,
  );
  const value = Number(row.published_value);
  const perFoot = Number(row.lb_per_ft3);
  check(value > 0 && perFoot > 0, `${at}: figures must be positive`);
  if (UNITS.includes(row.published_unit))
    check(
      close(perFoot, lbPerCubicFoot(value, row.published_unit), 0.001),
      `${at}: lb_per_ft3 does not follow from the published figure`,
    );
  check(
    close(Number(row.lb_per_yd3), perFoot * 27, 0.02),
    `${at}: lb_per_yd3 is not 27 × lb_per_ft3`,
  );
  check(
    close(Number(row.us_tons_per_yd3), (perFoot * 27) / 2000, 0.0001),
    `${at}: us_tons_per_yd3 is not lb_per_yd3 ÷ 2,000`,
  );
  check(
    perFoot >= PLAUSIBLE_LB_PER_FT3.min && perFoot <= PLAUSIBLE_LB_PER_FT3.max,
    `${at}: ${perFoot} lb/ft³ is outside the plausible band; check the unit`,
  );
}

const prices = records("data/gravel-prices.csv");
for (const [index, row] of prices.entries()) {
  const at = `gravel-prices row ${index + 2} (${row.supplier}, ${row.product})`;
  check(row.supplier && row.location && row.product, `${at}: empty text field`);
  check(CATEGORIES.includes(row.category), `${at}: category ${row.category}`);
  check(PRICE_UNITS.includes(row.unit), `${at}: unit ${row.unit}`);
  check(Number(row.price_usd) > 0, `${at}: price_usd`);
  check(/^https:\/\/\S+$/.test(row.source_url), `${at}: source_url`);
  check(ISO_DATE.test(row.recorded_date), `${at}: recorded_date`);
}

// The JSON files must hold the same rows as the CSV files.
for (const [name, rows] of [
  ["bulk-density", weights],
  ["gravel-prices", prices],
]) {
  const fromJson = JSON.parse(readFileSync(`data/${name}.json`, "utf8"));
  check(fromJson.length === rows.length, `${name}.json row count differs`);
  fromJson.forEach((record, index) => {
    for (const [key, value] of Object.entries(record))
      check(
        String(value) === rows[index]?.[key],
        `${name}.json row ${index + 1}: ${key} differs from the CSV`,
      );
  });
}

// The data package must describe the columns the CSV files actually have.
const pkg = JSON.parse(readFileSync("datapackage.json", "utf8"));
for (const resource of pkg.resources.filter((r) => r.schema)) {
  const [header] = parseCsv(readFileSync(resource.path, "utf8"));
  check(
    JSON.stringify(header) ===
      JSON.stringify(resource.schema.fields.map((f) => f.name)),
    `datapackage.json: ${resource.path} columns differ`,
  );
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s).`);
  process.exit(1);
}
console.log(
  `${weights.length} weights and ${prices.length} prices: all rows valid.`,
);
