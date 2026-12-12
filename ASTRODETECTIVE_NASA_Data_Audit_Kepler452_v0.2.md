# ASTRODETECTIVE — NASA Data Audit
## Kepler-452 / KIC 8311864

**Audit version:** 0.2  
**Status:** Documentary audit and reproducible retrieval workflow prepared. Original MAST FITS files have **not** been downloaded in this ChatGPT execution environment; local extraction and dataset approval remain pending.  
**Decision:** Keep Kepler-452 as the leading candidate, but do not lock it until the retrieval kit has run and the resulting products have passed the checks below.

---

## 1. What is verified

- Target: Kepler-452.
- Kepler Input Catalog identifier: KIC 8311864.
- KOI identifier: K07016 / K07016.01.
- NASA Exoplanet Archive lists Kepler-452 b in its confirmed planets table and flags it as controversial.
- A Q1–Q17 DR25 Data Validation report exists for the target.
- The report was generated 30 January 2016 and contains time-series, centroid, pixel-level, phased-light-curve, model-fitting, and validation diagnostics.
- The report identifies four observed transits.
- In that specific report, the model-fit SNR is 8.7 and maximum MES is 7.6. These are distinct statistics and must not be used interchangeably.
- The DR25 KOI table solution cited in audit v0.1 reports period 384.847556 ± 0.007105 days, epoch 314.97 ± 0.0152 BKJD, transit depth 189.9 ± 17.6 ppm, and duration 9.969 ± 0.441 hours. These values belong to that named table solution, not automatically to the separate DV model fitter.

## 2. Important scientific caution

Kepler-452 b is a useful case because it demonstrates the distinction between detecting a transit-like signal and establishing its planetary interpretation. Mullally et al. (2018) argued that a purely statistical validation could not confidently distinguish the low-SNR signal from an instrumental artifact and that the system should still be considered a candidate. The NASA Exoplanet Archive's current classification and controversy flag must be presented together. Do not state that the planet has been conclusively disproven.

## 3. Retrieval route now prepared

The official MAST/Lightkurve approach is to search by target identifier, select Kepler pipeline products, and request the 1800-second exposure time. Lightkurve documents `search_lightcurve(target, mission='Kepler', exptime=1800, author='Kepler')` and `SearchResult.download_all(quality_bitmask='none', download_dir=...)`. The `none` quality bitmask means no cadences are ignored during download; it does not mean that all measurements are scientifically clean.

Official supporting documentation:

- Lightkurve `search_lightcurve`: https://lightkurve.github.io/lightkurve/reference/api/lightkurve.search_lightcurve.html
- Lightkurve `SearchResult.download_all`: https://lightkurve.github.io/lightkurve/reference/api/lightkurve.SearchResult.download_all.html
- MAST Kepler archive: https://archive.stsci.edu/missions-and-data/kepler
- MAST Kepler download options and directory structure: https://archive.stsci.edu/kepler/download_options.html
- MAST notebook example for Kepler light-curve retrieval: https://spacetelescope.github.io/mast_notebooks/notebooks/Kepler/lightkurve_searching_for_data/lightkurve_searching_for_data.html
- MAST notebook showing the available light-curve columns: https://spacetelescope.github.io/mast_notebooks/notebooks/Kepler/plotting_lightcurves/plotting_lightcurves.html

## 4. Retrieval kit created

A reproducible kit is available at:

`ASTRODETECTIVE_NASA_Data_Retrieval_Kit/`

Contents:

- `requirements.txt`
- `scripts/retrieve_and_audit_kepler452.py`
- `README.md`

The script is designed to:

1. Search MAST for Kepler long-cadence products at exactly 1800 seconds, authored by the Kepler pipeline.
2. Save the MAST search manifest.
3. Download the original FITS products without quality masking.
4. Preserve the original FITS files unchanged.
5. Extract the available `TIME`, `SAP_FLUX`, `SAP_FLUX_ERR`, `PDCSAP_FLUX`, `PDCSAP_FLUX_ERR`, `SAP_QUALITY`, cadence, background, and centroid fields.
6. Record quarter, file version, time system, time units, BJD reference values, file size, and SHA-256 checksum.
7. Export a full unfiltered CSV and per-quarter quality/coverage summaries.
8. Optionally produce organizer-only candidate event/control windows using the named DR25 ephemeris, but only after confirming the FITS time reference is BKJD (BJD − 2454833).

The script deliberately does not choose a preferred flux column, decode or discard quality flags, detrend, normalize, interpolate missing values, or claim that a transit is validated. Those are decisions to be made in the scientific data audit and then encoded transparently in the participant dataset.

## 5. Why no original FITS data are attached yet

This environment could access and review the official MAST and Lightkurve documentation through web search, but outbound downloads from `archive.stsci.edu` / MAST were not available from the container runtime. An attempted direct retrieval failed at network name resolution before any MAST response was received. Therefore:

- No FITS file is claimed to have been downloaded here.
- No local raw observation rows have been inspected here.
- No event-window CSV has been produced from NASA observations here.
- No participant-ready NASA dataset has been approved yet.

Run the included retrieval kit in an internet-enabled local/Codex environment and return the generated manifests and CSV outputs for the next audit step.

## 6. Required checks after retrieval

Before target lock:

1. Confirm the returned MAST products are the expected Kepler pipeline long-cadence products and record all product filenames and release/version metadata.
2. Inspect FITS headers, especially `QUARTER`, `FILEVER`, `TIMESYS`, `TIMEUNIT`, `BJDREFI`, and `BJDREFF`.
3. Verify actual quarter coverage and any missing quarters.
4. Inspect raw `SAP_FLUX`, `PDCSAP_FLUX`, their uncertainties, and `SAP_QUALITY` without dropping rows.
5. Decode quality bits using the official Kepler flag definitions and document the exact policy proposed for the challenge.
6. Confirm the four candidate transit windows are actually covered by useful observations and verify their observed timing against the selected ephemeris.
7. Select control windows only after examining their coverage, quality flags, and local systematics.
8. Compare the extracted light curve with the published paper and the DR25 Data Validation report.
9. Verify that the curated extracts support the five phases within the fixed 180-minute competition window.
10. Pilot the actual browser Data Lab interactions and auto-grading tolerances with participants unfamiliar with the puzzle.

If the original data do not support a fair, machine-gradeable task, do not force the case. Compare another Kepler target with a stronger signal and more complete observations before locking the dataset.

---

## 7. Core references

1. NASA Exoplanet Archive — Kepler-452 overview: https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-452
2. NASA Exoplanet Archive — Kepler-452 b controversy note: https://exoplanetarchive.ipac.caltech.edu/docs/kepler452b.html
3. NASA Kepler DR25 Data Validation report for KIC 8311864: https://exoplanetarchive.ipac.caltech.edu/data/KeplerData/008/008311/008311864/dv/kplr008311864-20160209194854_dvr.pdf
4. NASA Kepler DR25 Data Validation summary: https://exoplanetarchive.ipac.caltech.edu/data/KeplerData/008/008311/008311864/dv/kplr008311864-001-20160209194854_dvs.pdf
5. Jenkins et al. (2015), discovery and validation paper: https://doi.org/10.1088/0004-6256/150/2/56
6. Mullally et al. (2018), reliability critique: https://doi.org/10.3847/1538-3881/aabae3
