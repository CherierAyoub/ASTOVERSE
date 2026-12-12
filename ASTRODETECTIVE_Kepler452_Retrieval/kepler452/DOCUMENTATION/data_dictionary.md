# Kepler-452 data dictionary

The CSV `kepler452_long_cadence_unfiltered.csv` is an unfiltered row-level extraction from the downloaded public Kepler light-curve FITS files. It is not a participant-ready curated dataset.

| Column | Meaning | Notes |
|---|---|---|
| `source_filename` | Original FITS filename | Preserve for provenance. |
| `quarter` | Kepler observing quarter | Taken from FITS header. |
| `time` | Original FITS TIME column | Interpret using TIMESYS, TIMEUNIT, BJDREFI, BJDREFF. |
| `bjd_full` | TIME plus BJD reference terms | Added only when both reference terms exist. |
| `cadenceno` | Cadence number | Retains observation ordering. |
| `sap_flux`, `sap_flux_err` | Simple Aperture Photometry flux and uncertainty | Original pipeline light-curve columns. |
| `pdcsap_flux`, `pdcsap_flux_err` | Pre-search Data Conditioning corrected flux and uncertainty | Keep separate from SAP. |
| `sap_quality` | Pipeline quality bitmask value | Nonzero values must be interpreted using official flag definitions; do not automatically delete them. |
| `sap_bkg`, `sap_bkg_err` | Background estimate and uncertainty | May be absent in some products. |
| `pos_corr1`, `pos_corr2` | Position correction columns | Retained when available. |

## Important

No rows are removed by this script. NaNs and nonzero quality flags are retained. This is deliberate: data-quality decisions must be explicit, documented, and assessed before the competition extract is frozen.
