# ASTRODETECTIVE — Question Bank, Grading & Data Provenance

## Scoring Matrix (15 + 25 + 20 + 25 + 15 = 100)

| Phase | Title | Max Points | Questions |
|---|---|---:|---|
| 01 | THE INCIDENT | 15 | `Q1_1_MISSION` (3), `Q1_2_CANDIDATE_ELIM` (4), `Q1_3_TEFF` (3), `Q1_4_KIC_ID` (3), `Q1_5_NEXT_ARCHIVE` (2) |
| 02 | THE CRIME SCENE | 25 | `Q2_1_ROW_COUNT` (4), `Q2_2_MISSINGNESS_TIME` (4), `Q2_3_FLUX_PRODUCT` (4), `Q2_4_QUALITY_POLICY` (5), `Q2_5_EVENT_WINDOWS` (4), `Q2_6_DEPTH_PPM` (4) |
| 03 | THE ORBITAL MECHANISM | 20 | `Q3_1_TARGET_NAME` (3), `Q3_2_ORDER_EVENTS` (4), `Q3_3_EPOCH_MATCH` (4), `Q3_4_PERIOD` (5), `Q3_5_PHASE_GEOMETRY` (4) |
| 04 | THE VALIDATION FILE | 25 | `Q4_1_METRICS` (5), `Q4_2_TPF_LIMITS` (5), `Q4_3_CENTROID` (5), `Q4_4_RELIABILITY_GATES` (5), `Q4_5_HYPOTHESES` (5) |
| 05 | THE COSMIC VAULT | 15 | `Q5_1_PROVENANCE` (4), `Q5_2_CORE_EVIDENCE` (4), `Q5_3_FINAL_VERDICT` (5), `Q5_4_NEXT_OBS` (2), `Q5_5_SYNTHESIS_NOTE` (0) |
| **Total** | | **100** | **26 structured items (25 scored + 1 unscored note)** |

## Verified Scientific Data Provenance
Full SHA-256 checksums and FITS headers are recorded in `docs/DATA_PROVENANCE_MANIFEST.json`.
- **18 Original Long-Cadence FITS (Q0–Q17)**: `FILEVER=6.1`, `TIMESYS=TDB`, `TIMEUNIT=d`, `BJDREFI=2454833`. Unmodified.
- **Full Extracted CSV**: `kepler452_long_cadence_unfiltered.csv` — 69,778 rows × 29 columns (66,864 valid `time` rows).
- **Participant Subset CSV**: `files/ASTRODETECTIVE_Participant_Data_Q03_Q07_Q11_Q15.csv` — 18,279 rows × 22 columns (`Q3`: 4,370; `Q7`: 4,375; `Q11`: 4,754; `Q15`: 4,780; missing: `time`=701, `sap_flux`=1,017, `pdcsap_flux`=1,080). SHA-256: `df99805d260b80190390536cb11b4865a15235a98fa0992ec45f1cffa157a07c`.
- **4 TPF FITS.GZ Files (Q3, Q7, Q11, Q15)**: 4×7 pixel stamps, optimal aperture pixel counts `8, 8, 8, 11`, `CROWDSAP=1.0`. Extracted participant-safe median stamps stored in `backend/data/participant/tpf_stamps.json`.
