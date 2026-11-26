# How the rows are collected

This file describes the dataset. The calculators’ formulas, and the list of changes and corrections to the site, are on the [Site Measure methodology page](https://site-measure.com/methodology).

## What counts as a row

A weight or a price is recorded only when a reader can find it on the cited page or document. Each row keeps:

- **who published it** (`supplier`) and **for which product** (`material` or `product`, in the source’s words);
- **the figure as printed** and the unit it was printed in;
- **where** (`source_url`) and **when it was read** (`recorded_date`), plus the date printed on the document when it has one;
- for weights, a **scope** note: what the figure covers and what it must not be read as.

A row keeps its recorded date until the figure is read again. Nothing is back-filled, averaged or adjusted for inflation.

## Order of sources

1. **The supplier’s own figure for its product**: weights per cubic yard, list prices and coverage charts.
2. **Standards and agency documents**: for example state DOT design manuals and FHWA estimating tables for compacted hot mix asphalt.
3. **Engineering handbooks**, such as Caterpillar’s loose and bank weights. They explain why figures differ; they are not product weights.
4. **General estimates.** One row, `omni-general-gravel` (105 lb/ft³), is the starting value the gravel calculator opens on. It is marked `basis = general-estimate` and is not a product weight. It was adopted from the default that Omni Calculator’s gravel calculator uses, and that page is linked as provenance, not as a data source.

## Normalised columns

The published figure is never altered. Three columns restate it:

| Published unit | lb/ft³ = |
| --- | --- |
| `lb/ft3` | the figure |
| `lb/yd3` | figure ÷ 27 |
| `ton/yd3` (US short tons) | figure × 2,000 ÷ 27 |
| `kg/m3` | figure × 0.3048³ ÷ 0.45359237 |
| `lb/yd2-in` (paving spread rate: pounds per square yard per inch) | figure ÷ 0.75 |

Then `lb_per_yd3` = lb/ft³ × 27 and `us_tons_per_yd3` = lb/yd³ ÷ 2,000. One cubic yard is 27 cubic feet; one US short ton is 2,000 lb; one pound is 0.45359237 kg and one foot is 0.3048 m exactly.

## Families

| Family | State of the material |
| --- | --- |
| `gravel`, `landscape`, `base`, `sand`, `dirt` | Loose, as delivered or stockpiled, unless the row’s scope says otherwise |
| `asphalt` | Compacted hot mix, in place: an estimating unit weight, not a delivered bulk density |
| `concrete` | Placed, normal-weight concrete |
| `riprap` | Placed stone with the gaps between stones included: estimating figures from highway departments |
| `mulch` | Organic, sold by volume; weight matters only for hauling |

Bulk density includes the voids between particles, so it is lower than the density of solid rock, and it moves with moisture, particle shape and grading. That is why two suppliers’ figures for a product with the same name differ, and why the rows are kept apart instead of averaged.

## Prices

Prices are list prices found on a supplier’s public price list or product page. National estimate sites, and prices that appear only after entering a ZIP code, are left out. Per-ton and per-yard prices are never converted into each other in this file: that needs the product’s weight per yard, which most price lists do not publish. Delivery, tax and minimum orders are as `terms` states; several lists do not state them.

## Checks, and their limits

- Where a source could be fetched by a script, the figure was searched for in the fetched page or PDF text. Some sites refuse scripted requests; figures from those were read from the page without that scripted re-check. The site’s methodology page names those sites.
- `npm test` checks that every row has an https source, valid dates, a known unit and family, a plausible weight, and normalised columns that follow from the published figure.

These are software checks on sourcing and arithmetic. They are not a laboratory test, an engineering review, or a check of the material a particular supplier will deliver. Ask your supplier for the weight of the product you are buying.

## Corrections

A correction fixes something that was wrong; an update adds or replaces a row that was not in error. Both are listed in [CHANGELOG.md](CHANGELOG.md), dated by when the change was made.
