# bulk-material-weights

**66 published weights per cubic yard from 42 sources, plus 1 general estimate, and 64 list prices from 17 US suppliers, for gravel, crushed stone, riprap, sand, soil, mulch, asphalt and concrete.**
Every row carries the URL it was read from and the date it was read. Site Measure does not average, adjust or estimate any figure; where a publisher states its own average, or a row is a general estimate, the row says so.

This is the data behind [Site Measure](https://site-measure.com), a set of free material calculators. Last recorded row: 2026-11-25.

## Why this exists

“A cubic yard of gravel weighs 1.4 tons” is repeated everywhere and sourced almost nowhere. Suppliers publish different weights for products with the same name, a per-ton price cannot be turned into a per-yard price without the weight, and compacted asphalt is not a loose bulk density at all. So each figure here stays attached to who printed it, for which product, in which unit, and when it was read. If you need one number, pick the row for your supplier or your material and say which one you used.

## Files

| File | Rows | What it holds |
| --- | --- | --- |
| [`data/bulk-density.csv`](data/bulk-density.csv) · [`.json`](data/bulk-density.json) | 67 | Published weights, normalised to lb/ft³, lb/yd³ and US tons/yd³ beside the figure as printed |
| [`data/gravel-prices.csv`](data/gravel-prices.csv) · [`.json`](data/gravel-prices.json) | 64 | Bulk gravel list prices, per ton or per cubic yard as quoted |
| [`datapackage.json`](datapackage.json) | | Column names, types and descriptions ([Frictionless Data Package](https://specs.frictionlessdata.io/data-package/)) |

### `bulk-density` columns

| Column | Meaning |
| --- | --- |
| `id` | Stable row identifier. |
| `supplier` | Organisation that published the figure. |
| `material` | Product name as the source writes it. |
| `family` | gravel, landscape, base, sand or dirt are loose material as delivered; asphalt is compacted in place; concrete is placed; riprap is placed stone with its voids, from highway agencies’ estimating figures; mulch is organic and sold by volume. |
| `basis` | published: a figure the source prints for the material. general-estimate: a starting value, not a product weight. |
| `published_value` | The figure exactly as published. |
| `published_unit` | Unit the source used: lb/yd3, lb/ft3, kg/m3, ton/yd3 (US short tons) or lb/yd2-in (paving spread rate). |
| `lb_per_ft3` | Normalised to pounds per cubic foot. |
| `lb_per_yd3` | Normalised to pounds per cubic yard. |
| `us_tons_per_yd3` | Normalised to US short tons (2,000 lb) per cubic yard. |
| `source_url` | Where the figure was published. |
| `document_date` | Date printed on the source; empty when it carries none. |
| `recorded_date` | Date the figure was read from that source. |
| `scope` | What the figure covers and what it must not be read as. |

### `gravel-prices` columns

| Column | Meaning |
| --- | --- |
| `supplier` | Yard, quarry or store that published the price. |
| `location` | City and state. |
| `product` | Product name as the price list writes it. |
| `category` | pea, clean (washed single-size stone), base (crusher run and road base), river, decorative or dg (decomposed granite). |
| `price_usd` | List price in US dollars, in the unit below. |
| `unit` | ton (US short ton) or yd3 (cubic yard). Never converted into each other. |
| `terms` | Pickup, delivery and tax terms as the source states them. |
| `printed_date` | Date printed on the price list, as written; empty when it carries none. |
| `recorded_date` | Date the price was read from the source. |
| `source_url` | The price list or product page. |

## Three things to know before you use a row

1. **Families are not interchangeable.** `gravel`, `landscape`, `base`, `sand`, `dirt`, `asphalt`, `mulch`, `concrete`, `riprap`. Asphalt rows are compacted, in-place unit weights that highway agencies, an industry institute and a producer publish for estimating; concrete rows are placed concrete; riprap rows are highway departments’ estimating figures for stone in place, gaps included; mulch is sold by volume and its weight only matters for hauling. Do not average across families.
2. **A weight belongs to its product.** Two yards selling “pea gravel” publish different weights. The `scope` column says what each figure covers.
3. **Prices are list prices on the recorded date.** Delivery, tax and minimums are as `terms` states (several lists do not state them), and per-ton and per-yard prices are never converted into each other.

## How the rows are collected and checked

The full method is in [METHODOLOGY.md](METHODOLOGY.md) and on [the site’s methodology page](https://site-measure.com/methodology). In short: a row is added only when the figure can be found on the cited page or document; where the source could be fetched by a script, the figure was searched for in the fetched text; some sites refuse scripted requests, and those rows were read from the page. `npm test` in this repository checks every row for a source URL, valid dates, a known unit and family, and that the three normalised columns agree with the published figure. These are software checks on the data’s shape and arithmetic, not a laboratory test of any material.

## Use it

```sh
curl -L -O https://raw.githubusercontent.com/vinceblock99/bulk-material-weights/main/data/bulk-density.csv
```

```python
import csv
rows = list(csv.DictReader(open("data/bulk-density.csv")))
pea = [r for r in rows if "pea" in r["material"].lower() and r["basis"] == "published"]
for r in pea:
    print(r["supplier"], r["lb_per_yd3"], r["source_url"])
```

## Cite it

> Site Measure. “Bulk material weights and gravel prices, with sources.” Version 2026.11.26. https://site-measure.com/methodology

Machine-readable citation: [CITATION.cff](CITATION.cff). The data is licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) (CC-BY-4.0): reuse it for anything, with credit and a link. Each underlying figure remains its publisher’s; follow `source_url` to quote a supplier or agency directly.

## Corrections

Found a figure that no longer matches its source, or a source that moved? Open an issue with the row `id` and what the source says now, or write to support@site-measure.com. Corrections are logged in [CHANGELOG.md](CHANGELOG.md) and on the site’s [changes and corrections](https://site-measure.com/methodology#changes) list.

Site Measure has no ads, affiliate links, paid listings or supplier relationships at the time of writing; a supplier appears here because it publishes a figure, not because it asked to.
