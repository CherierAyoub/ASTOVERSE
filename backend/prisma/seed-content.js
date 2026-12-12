/**
 * Authoritative 5-phase challenge content, field guides, evidence assets, and server-only grading rules.
 * Point maxima: 15 + 25 + 20 + 25 + 15 = 100.
 */

export const PHASES_SEED = [
  {
    number: 1,
    slug: 'the-incident',
    title: 'THE INCIDENT',
    subtitle: 'Catalogue reconnaissance & target recovery',
    maxPoints: 15,
    orderIndex: 1,
    publicContent: {
      briefing:
        'Observatory 07 ceased transmissions mid-investigation after flagging an anomalous periodic dimming in its deep-field stellar archive. The archive index is fragmented across four candidate dossiers. Before opening the brightness logs, your team must identify the originating space mission from telemetry headers, evaluate the stellar catalogue records, and recover the exact target identifier.',
      objective:
        'Determine the space mission, eliminate mismatched stellar candidates using catalogue parameters, read Teff with uncertainty, recover the KIC identifier, and select the next photometric archive record.',
      revealNote:
        'Confidentiality gate: Only the mission and catalogue identifier are recoverable at this stage. Full named cross-references remain sealed until Phase 03.',
      fieldGuide: {
        title: 'Field Guide 01 — Reading Stellar Catalogues & Telemetry Headers',
        concepts: [
          {
            term: 'FITS Telemetry Header (TIMESYS, BJDREFI, EXPOSURE)',
            definition:
              'Flexible Image Transport System (FITS) headers store observation metadata. TIMESYS="TDB" denotes Barycentric Dynamical Time; BJDREFI=2454833 is the Kepler mission zero-point offset; EXPOSURE=1800 s (~29.424 min) marks Long-Cadence photometry.',
            units: 'seconds (s), days (d), BJD',
            formula: 'BJD_TDB = TIME_BKJD + 2454833.0',
            example: 'Worked example (unrelated star): A 1800 s cadence header with BJDREFI=2454833 and TIME=120.5 d corresponds to BJD_TDB = 2454953.5.',
            limitation: 'Header metadata identifies the instrument and time frame, not whether a signal is astrophysical.',
          },
          {
            term: 'Effective Temperature (Teff), Surface Gravity (log g) & Radius (R*)',
            definition:
              'Teff measures the photospheric temperature of a star in Kelvin (K). Surface gravity log g (in cgs units, log10 cm/s^2) distinguishes compact main-sequence dwarfs (log g ~ 4.0–4.6) from evolved giants (log g < 3.5).',
            units: 'K (Kelvin), dex (log g), R_sun (solar radii)',
            formula: 'L / L_sun = (R* / R_sun)^2 * (Teff / 5772 K)^4',
            example: 'Worked example: A K2V star with Teff = 4950 ± 90 K and log g = 4.55 is a main-sequence dwarf cooler than the Sun.',
            limitation: 'Catalogue parameters carry model uncertainties (±) and differ slightly across catalog releases.',
          },
        ],
      },
      candidateTable: [
        {
          candidateId: 'OBS-C1',
          designation: 'KIC 8311864',
          spectralClass: 'G2V',
          teff: '5757 ± 85 K',
          logg: '4.32 ± 0.05',
          radius: '1.11 ± 0.10 R_sun',
          quarters: 'Q0–Q17 (18 quarters)',
          archiveNote: 'Solar-like dwarf; long-cadence photometric log flagged for shallow recurring dips.',
        },
        {
          candidateId: 'OBS-C2',
          designation: 'OBS-SIM-M4',
          spectralClass: 'M4V',
          teff: '3450 ± 110 K',
          logg: '4.88 ± 0.08',
          radius: '0.28 ± 0.03 R_sun',
          quarters: 'Q1–Q4 only',
          archiveNote: 'Fictional distractor record: cool red dwarf with flare activity and incomplete baseline.',
        },
        {
          candidateId: 'OBS-C3',
          designation: 'OBS-SIM-G8III',
          spectralClass: 'G8III',
          teff: '4820 ± 95 K',
          logg: '2.45 ± 0.12',
          radius: '10.4 ± 1.2 R_sun',
          quarters: 'Q0–Q17',
          archiveNote: 'Fictional distractor record: evolved giant star; acoustic oscillations dominate variability.',
        },
        {
          candidateId: 'OBS-C4',
          designation: 'OBS-SIM-F2V',
          spectralClass: 'F2V',
          teff: '6890 ± 120 K',
          logg: '4.18 ± 0.06',
          radius: '1.52 ± 0.09 R_sun',
          quarters: 'Q3–Q9',
          archiveNote: 'Fictional distractor record: hot F-type star with 1.8-day eclipsing binary signature.',
        },
      ],
    },
    evidence: [
      {
        evidenceKey: 'EV-01-HDR',
        title: 'Observatory 07 Recovered FITS Header Excerpt',
        category: 'Telemetry Header',
        fileType: 'json',
        filePath: 'derived/ev_01_header.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'NASA MAST Kepler Long-Cadence FITS Header',
          filever: '6.1',
          classification: 'NASA observation metadata',
        }),
        checksum: 'verified-fits-hdr-q0-q17',
        description: 'Primary & BINTABLE header fields extracted from the recovered long-cadence FITS archive (FILEVER=6.1, TIMESYS=TDB, BJDREFI=2454833, EXPOSURE=1800s).',
      },
      {
        evidenceKey: 'EV-01-CAT',
        title: 'Observatory 07 Stellar Catalogue Comparison Sheet',
        category: 'Catalogue Record',
        fileType: 'table',
        filePath: 'derived/ev_01_catalogue.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'Kepler Input Catalog / DR25 Stellar Parameters + Narrative Distractors',
          classification: 'Catalogue parameter + fictional distractors clearly labelled',
        }),
        checksum: 'verified-cat-sheet-v1',
        description: 'Four candidate stellar dossiers recovered from Observatory 07. Distinguish the real G2V solar-like target from fictional distractor records.',
      },
    ],
    questions: [
      {
        questionKey: 'Q1_1_MISSION',
        type: 'single_choice',
        maxPoints: 3,
        orderIndex: 1,
        promptJson: {
          title: 'Mission Identification from Telemetry Header',
          prompt:
            'Inspect Evidence EV-01-HDR (TIMESYS=TDB, TIMEUNIT=d, BJDREFI=2454833, FILEVER=6.1, EXPOSURE≈1800 s, Q0–Q17). Which space mission produced this archive?',
          helpText: 'Check the BJDREFI epoch (2454833) and the 18-quarter Long-Cadence structure.',
          evidenceRefs: ['EV-01-HDR'],
        },
        options: [
          { optionKey: 'opt_kepler', label: 'NASA Kepler Mission (Long-Cadence Q0–Q17)' },
          { optionKey: 'opt_tess', label: 'NASA TESS Mission (2-minute Sector Cadence)' },
          { optionKey: 'opt_gaia', label: 'ESA Gaia Astrometric Survey (DR3)' },
          { optionKey: 'opt_jwst', label: 'JWST NIRSpec Time-Series Spectroscopy' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'opt_kepler' },
        },
      },
      {
        questionKey: 'Q1_2_CANDIDATE_ELIM',
        type: 'multi_select',
        maxPoints: 4,
        orderIndex: 2,
        promptJson: {
          title: 'Candidate Elimination Criteria',
          prompt:
            'Using Evidence EV-01-CAT, select ALL valid scientific reasons that eliminate the three distractor candidates (OBS-C2, OBS-C3, OBS-C4) while retaining OBS-C1.',
          helpText: 'Compare spectral class, log g, quarter coverage, and variability notes across all four records.',
          evidenceRefs: ['EV-01-CAT'],
        },
        options: [
          { optionKey: 'elim_c2_mdwarf', label: 'OBS-C2 is a cool M4V dwarf (3450 K) with only Q1–Q4 coverage and flare activity, inconsistent with the Q0–Q17 solar-like record.' },
          { optionKey: 'elim_c3_giant', label: 'OBS-C3 is an evolved G8III giant (log g = 2.45, R* = 10.4 R_sun) dominated by stellar oscillations rather than a dwarf transit host.' },
          { optionKey: 'elim_c4_eb', label: 'OBS-C4 is a hot F2V star (6890 K) with only Q3–Q9 coverage and a 1.8-day eclipsing binary signature.' },
          { optionKey: 'elim_c1_wrong', label: 'OBS-C1 must be eliminated because G2V stars cannot host long-period transiting signals.' },
        ],
        gradingRule: {
          ruleType: 'multi_select',
          privateRuleJson: {
            acceptedSet: ['elim_c2_mdwarf', 'elim_c3_giant', 'elim_c4_eb'],
            mode: 'partial',
            extraPenaltyFactor: 0.5,
          },
        },
      },
      {
        questionKey: 'Q1_3_TEFF',
        type: 'numeric_uncertainty',
        maxPoints: 3,
        orderIndex: 3,
        promptJson: {
          title: 'Stellar Effective Temperature (Teff)',
          prompt:
            'Report the effective temperature (Teff) and uncertainty (±) of the retained target candidate OBS-C1 from Evidence EV-01-CAT.',
          helpText: 'Enter both the central value and its uncertainty in Kelvin (K).',
          unitOptions: ['K'],
          defaultUnit: 'K',
          evidenceRefs: ['EV-01-CAT'],
        },
        options: [],
        gradingRule: {
          ruleType: 'numeric_uncertainty',
          privateRuleJson: {
            target: 5757,
            valueTolerance: 5,
            targetUncertainty: 85,
            uncertaintyTolerance: 5,
            allowedUnits: ['K', 'kelvin'],
            defaultUnit: 'K',
          },
        },
      },
      {
        questionKey: 'Q1_4_KIC_ID',
        type: 'short_text',
        maxPoints: 3,
        orderIndex: 4,
        promptJson: {
          title: 'Recover Target Identifier',
          prompt: 'Enter the Kepler Input Catalog (KIC) identifier for the retained target OBS-C1.',
          helpText: 'Format example: KIC 0000000 or 0000000.',
          placeholder: 'e.g. KIC 0000000',
          evidenceRefs: ['EV-01-CAT'],
        },
        options: [],
        gradingRule: {
          ruleType: 'short_text',
          privateRuleJson: {
            acceptedNormalized: ['KIC8311864', '8311864', 'KIC008311864'],
          },
        },
      },
      {
        questionKey: 'Q1_5_NEXT_ARCHIVE',
        type: 'single_choice',
        maxPoints: 2,
        orderIndex: 5,
        promptJson: {
          title: 'Select Next Archive Record',
          prompt: 'Which archive package must be opened in Phase 02 to inspect the brightness measurements of the recovered target?',
          helpText: 'Choose the photometric time-series record.',
          evidenceRefs: ['EV-01-HDR', 'EV-01-CAT'],
        },
        options: [
          { optionKey: 'EV-02-LC', label: 'EV-02-LC — Long-Cadence Photometric Brightness Log (Q3, Q7, Q11, Q15)' },
          { optionKey: 'EV-01-CAT', label: 'EV-01-CAT — Stellar Catalogue Comparison Sheet' },
          { optionKey: 'EV-99-VOID', label: 'EV-99-VOID — Uncalibrated Ground-Based Seeing Log' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'EV-02-LC' },
        },
      },
    ],
  },
  {
    number: 2,
    slug: 'the-crime-scene',
    title: 'THE CRIME SCENE',
    subtitle: 'Photometric brightness log & Visual Data Lab',
    maxPoints: 25,
    orderIndex: 2,
    publicContent: {
      briefing:
        'You have unlocked the raw photometric brightness log for KIC 8311864 across four selected quarters (Q3, Q7, Q11, Q15). Unlike pre-cleaned textbook plots, this dataset preserves missing cadences and spacecraft quality flags. Use the Visual Data Lab to audit data integrity, compare SAP and PDCSAP flux, decode QUALITY bitmasks, locate candidate transit windows, and measure transit depth.',
      objective:
        'Verify dataset row count and missingness, select the appropriate flux product, decode QUALITY flags bit-by-bit, identify candidate transit windows, and compute transit depth in ppm.',
      fieldGuide: {
        title: 'Field Guide 02 — Light Curves, Quality Bitmasks & Transit Depth',
        concepts: [
          {
            term: 'SAP_FLUX vs PDCSAP_FLUX',
            definition:
              'SAP_FLUX (Simple Aperture Photometry) sums raw pixel counts in the optimal aperture (e-/s). PDCSAP_FLUX applies Pre-search Data Conditioning to remove common instrumental trends (focus drift, spacecraft jitter).',
            units: 'electrons per second (e-/s)',
            formula: 'Normalized Flux = Flux / Median(Baseline Flux)',
            example: 'Worked example: If baseline PDCSAP = 100,000 e-/s and in-event = 99,950 e-/s, fractional depth = 50 / 100,000 = 0.0005 = 500 ppm.',
            limitation: 'PDCSAP can occasionally over- or under-correct long-term astrophysical variability; always cross-check against SAP_FLUX.',
          },
          {
            term: 'SAP_QUALITY Bitmask',
            definition:
              'Each bit in the integer SAP_QUALITY encodes a specific spacecraft or pixel condition: bit 5 (32) = Reaction Wheel Desaturation; bit 7 (128) = Cosmic ray in optimal aperture; bit 13 (8192) = Cosmic ray in collateral pixel; bit 15 (32768) = Detector electronics anomaly / Not in fine point.',
            units: 'integer bitmask (powers of 2)',
            formula: 'Compound flag = sum of active bit values (e.g. 32800 = 32768 + 32)',
            example: 'Worked example: QUALITY = 160 decomposes to 128 + 32 (cosmic ray in aperture + reaction wheel desaturation).',
            limitation: 'QUALITY = 0 does not guarantee a measurement is free of all noise, and non-zero flags should be inspected rather than blindly deleted.',
          },
          {
            term: 'Transit Depth in ppm',
            definition:
              'Parts per million (ppm) expresses shallow fractional dimming: 1 ppm = 10^-6 fractional drop.',
            units: 'ppm, fraction, %',
            formula: 'Depth (ppm) = ((F_baseline - F_in_transit) / F_baseline) * 1,000,000',
            example: 'Worked example: A 0.025% dip equals 0.00025 fractional depth = 250 ppm.',
            limitation: 'Depth estimates depend on baseline window choice and detrending.',
          },
        ],
      },
    },
    evidence: [
      {
        evidenceKey: 'EV-02-LC',
        title: 'Participant Photometric Dataset (Q3, Q7, Q11, Q15)',
        category: 'Dataset',
        fileType: 'csv',
        filePath: 'files/ASTRODETECTIVE_Participant_Data_Q03_Q07_Q11_Q15.csv',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'NASA Kepler DR25 Long-Cadence FITS (Q3, Q7, Q11, Q15)',
          rows: 18279,
          columns: 22,
          classification: 'NASA observation (unfiltered subset)',
        }),
        checksum: 'df99805d260b80190390536cb11b4865a15235a98fa0992ec45f1cffa157a07c',
        description: '18,279 rows × 22 columns across Q3, Q7, Q11, and Q15. Missing values and non-zero SAP_QUALITY flags are preserved verbatim.',
      },
      {
        evidenceKey: 'EV-02-DICT',
        title: 'Kepler Long-Cadence Data Dictionary & Quality Bit Table',
        category: 'Reference',
        fileType: 'json',
        filePath: 'ASTRODETECTIVE_Kepler452_Retrieval/kepler452/DOCUMENTATION/data_dictionary.md',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'NASA Kepler Archive Manual & Retrieval Kit v0.3',
          classification: 'Technical documentation',
        }),
        checksum: 'verified-data-dict-v1',
        description: 'Column definitions, units (BKJD, TDB, e-/s), and official Kepler SAP_QUALITY bitmask flags.',
      },
    ],
    questions: [
      {
        questionKey: 'Q2_1_ROW_COUNT',
        type: 'numeric',
        maxPoints: 4,
        orderIndex: 1,
        promptJson: {
          title: 'Dataset Volume Verification',
          prompt: 'Using the Visual Data Lab dataset summary, report the exact total number of rows in the participant CSV (Q3, Q7, Q11, Q15).',
          helpText: 'Check the Dataset Rail in the Visual Data Lab.',
          unitOptions: ['rows'],
          defaultUnit: 'rows',
          evidenceRefs: ['EV-02-LC'],
        },
        options: [],
        gradingRule: {
          ruleType: 'numeric',
          privateRuleJson: {
            target: 18279,
            absTolerance: 0,
            allowedUnits: ['rows', 'count', 'none'],
            defaultUnit: 'rows',
          },
        },
      },
      {
        questionKey: 'Q2_2_MISSINGNESS_TIME',
        type: 'matching',
        maxPoints: 4,
        orderIndex: 2,
        promptJson: {
          title: 'Missingness & Time-System Audit',
          prompt: 'Match each dataset integrity metric from the Visual Data Lab to its verified value.',
          helpText: 'Inspect the Inspector / Missingness summary in the Visual Data Lab.',
          evidenceRefs: ['EV-02-LC', 'EV-02-DICT'],
          leftItems: [
            { key: 'miss_time', label: 'Missing `time` rows' },
            { key: 'miss_sap', label: 'Missing `sap_flux` rows' },
            { key: 'miss_pdc', label: 'Missing `pdcsap_flux` rows' },
            { key: 'time_basis', label: 'Time reference conversion (BJD_TDB)' },
          ],
          rightOptions: [
            { key: 'val_701', label: '701 rows' },
            { key: 'val_1017', label: '1,017 rows' },
            { key: 'val_1080', label: '1,080 rows' },
            { key: 'val_bkjd', label: 'TIME_BKJD + 2,454,833 days (TDB)' },
            { key: 'val_zero', label: '0 rows (fully imputed)' },
          ],
        },
        options: [],
        gradingRule: {
          ruleType: 'matching',
          privateRuleJson: {
            acceptedPairs: {
              miss_time: 'val_701',
              miss_sap: 'val_1017',
              miss_pdc: 'val_1080',
              time_basis: 'val_bkjd',
            },
          },
        },
      },
      {
        questionKey: 'Q2_3_FLUX_PRODUCT',
        type: 'single_choice',
        maxPoints: 4,
        orderIndex: 3,
        promptJson: {
          title: 'Primary Flux Product Selection',
          prompt: 'Which flux product choice and scientific rationale is most defensible for inspecting shallow transit-like dips in this dataset?',
          helpText: 'Consider instrumental detrending vs preserving a raw cross-check.',
          evidenceRefs: ['EV-02-LC', 'EV-02-DICT'],
        },
        options: [
          { optionKey: 'opt_pdcsap_with_sap_check', label: 'Use PDCSAP_FLUX as the primary diagnostic series (instrumental trends reduced), while retaining SAP_FLUX as a mandatory cross-check.' },
          { optionKey: 'opt_pdcsap_only', label: 'Use PDCSAP_FLUX exclusively and discard SAP_FLUX because PDC never over-corrects signals.' },
          { optionKey: 'opt_sap_only', label: 'Use SAP_FLUX exclusively because PDCSAP_FLUX fabricates transit dips.' },
          { optionKey: 'opt_bkg_only', label: 'Use SAP_BKG as the primary stellar brightness series.' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'opt_pdcsap_with_sap_check' },
        },
      },
      {
        questionKey: 'Q2_4_QUALITY_POLICY',
        type: 'multi_select',
        maxPoints: 5,
        orderIndex: 4,
        promptJson: {
          title: 'Bitwise QUALITY Flag & Missing-Flux Policy',
          prompt: 'Select ALL accurate statements about the SAP_QUALITY flags observed near the candidate windows (128, 8192, and 32800 in Q11).',
          helpText: 'Decompose 32800 in binary (powers of 2) and inspect the Q11 window in the Data Lab.',
          evidenceRefs: ['EV-02-LC', 'EV-02-DICT'],
        },
        options: [
          { optionKey: 'q_32800_decomp', label: '32800 = 32768 + 32 (detector/fine-point anomaly + reaction wheel desaturation).' },
          { optionKey: 'q_128_8192', label: '128 and 8192 represent cosmic-ray flags (optimal aperture vs collateral pixel).' },
          { optionKey: 'q_no_interp', label: 'The Q11 cadence with flag 32800 has missing flux and must NOT be interpolated into the primary fit.' },
          { optionKey: 'q_delete_all', label: 'Every non-zero SAP_QUALITY row should be silently deleted from the archive without a sensitivity check.' },
        ],
        gradingRule: {
          ruleType: 'multi_select',
          privateRuleJson: {
            acceptedSet: ['q_32800_decomp', 'q_128_8192', 'q_no_interp'],
            mode: 'partial',
            extraPenaltyFactor: 0.5,
          },
        },
      },
      {
        questionKey: 'Q2_5_EVENT_WINDOWS',
        type: 'evidence_selection',
        maxPoints: 4,
        orderIndex: 5,
        promptJson: {
          title: 'Candidate Event Windows vs Control Windows',
          prompt: 'In the Visual Data Lab, inspect the four candidate windows (near 314.97, 699.82, 1084.67, 1469.51 BKJD) and two control windows. Select the four candidate event windows.',
          helpText: 'Use the Quick Window Presets in the Visual Data Lab to inspect each interval.',
          evidenceRefs: ['EV-02-LC'],
        },
        options: [
          { optionKey: 'WIN-Q3', label: 'WIN-Q3 (314.76 – 315.18 BKJD, Q3)' },
          { optionKey: 'CTRL-Q3-A', label: 'CTRL-Q3-A (300.00 – 300.42 BKJD, Q3 Control)' },
          { optionKey: 'WIN-Q7', label: 'WIN-Q7 (699.61 – 700.03 BKJD, Q7)' },
          { optionKey: 'WIN-Q11', label: 'WIN-Q11 (1084.46 – 1084.87 BKJD, Q11)' },
          { optionKey: 'CTRL-Q11-B', label: 'CTRL-Q11-B (1065.00 – 1065.42 BKJD, Q11 Control)' },
          { optionKey: 'WIN-Q15', label: 'WIN-Q15 (1469.30 – 1469.72 BKJD, Q15)' },
        ],
        gradingRule: {
          ruleType: 'evidence_selection',
          privateRuleJson: {
            acceptedSet: ['WIN-Q3', 'WIN-Q7', 'WIN-Q11', 'WIN-Q15'],
            mode: 'partial',
            extraPenaltyFactor: 0.5,
          },
        },
      },
      {
        questionKey: 'Q2_6_DEPTH_PPM',
        type: 'numeric',
        maxPoints: 4,
        orderIndex: 6,
        promptJson: {
          title: 'Estimated Transit Depth',
          prompt: 'Using the Visual Data Lab Formula Bench on the local baseline vs in-event cadences, estimate the mean transit depth.',
          helpText: 'You may enter the depth in ppm (e.g. 180), fractional drop, or percent (%).',
          unitOptions: ['ppm', 'fraction', '%'],
          defaultUnit: 'ppm',
          evidenceRefs: ['EV-02-LC'],
        },
        options: [],
        gradingRule: {
          ruleType: 'numeric',
          privateRuleJson: {
            target: 183,
            absTolerance: 40,
            allowedUnits: ['ppm', 'fraction', 'frac', '%', 'percent'],
            defaultUnit: 'ppm',
          },
        },
      },
    ],
  },
  {
    number: 3,
    slug: 'the-orbital-mechanism',
    title: 'THE ORBITAL MECHANISM',
    subtitle: 'Cross-reference, ephemeris & phase folding',
    maxPoints: 20,
    orderIndex: 3,
    publicContent: {
      briefing:
        'Cross-referencing KIC 8311864 against the NASA Exoplanet Archive links the signal to the named target Kepler-452 (KOI K07016.01). Your task is to reconstruct the event sequence, assign integer epochs, compute the orbital period from the four timestamped fragments, and evaluate what a phase-folded alignment can—and cannot—establish.',
      objective:
        'Confirm the cross-referenced target name, order the four transit fragments, assign epochs, compute orbital period P, and interpret phase-folded geometry.',
      fieldGuide: {
        title: 'Field Guide 03 — Linear Ephemeris, O−C Residuals & Phase Folding',
        concepts: [
          {
            term: 'Linear Ephemeris & Orbital Period (P)',
            definition:
              'A strictly periodic transit occurs at predicted midpoints t_calc(E) = T0 + E × P, where T0 is the reference midpoint (Epoch 0), E is an integer epoch number, and P is the orbital period in days.',
            units: 'days (d), BKJD',
            formula: 'P = (t_E - t_0) / E',
            example: 'Worked example: If E=0 is at 100.0 BKJD and E=2 is at 350.0 BKJD, P = (350.0 - 100.0) / 2 = 125.0 days.',
            limitation: 'With only 4 events, small timing uncertainties propagate into period uncertainty.',
          },
          {
            term: 'O − C Residuals & Phase Folding',
            definition:
              'O − C (Observed minus Calculated) measures timing deviations from a linear ephemeris. Phase folding wraps all timestamps modulo P so repeated dips align at phase 0.',
            units: 'days or minutes (O−C); dimensionless phase [-0.5, 0.5]',
            formula: 'phase = ((t - T0) / P) mod 1',
            example: 'Worked example: Phase alignment stacks shallow dips to boost visual contrast, but does not prove the source is a planet.',
            limitation: 'Radius ratio Rp/R* ≈ sqrt(depth) assumes an unblended, uniform-disk central transit; limb darkening and dilution alter the ratio.',
          },
        ],
      },
      eventFragments: [
        { id: 'EVT-Q11', quarter: 'Q11', tMidBkjd: 1084.665112, uncertaintyDays: 0.015, cadences: 20 },
        { id: 'EVT-Q3', quarter: 'Q3', tMidBkjd: 314.970000, uncertaintyDays: 0.015, cadences: 20 },
        { id: 'EVT-Q15', quarter: 'Q15', tMidBkjd: 1469.512668, uncertaintyDays: 0.015, cadences: 20 },
        { id: 'EVT-Q7', quarter: 'Q7', tMidBkjd: 699.817556, uncertaintyDays: 0.015, cadences: 20 },
      ],
    },
    evidence: [
      {
        evidenceKey: 'EV-03-XREF',
        title: 'NASA Exoplanet Archive Cross-Reference: KIC 8311864 -> Kepler-452',
        category: 'Catalogue Cross-Reference',
        fileType: 'json',
        filePath: 'derived/ev_03_xref.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'NASA Exoplanet Archive Overview (Kepler-452 / KOI K07016.01)',
          classification: 'Published catalogue record',
        }),
        checksum: 'verified-xref-kepler452',
        description: 'Cross-reference linking KIC 8311864 to Kepler-452 and KOI K07016.01, with working ephemeris provenance.',
      },
      {
        evidenceKey: 'EV-03-EPH',
        title: 'Timestamped Event Fragments (Q3, Q7, Q11, Q15)',
        category: 'Timing Record',
        fileType: 'table',
        filePath: 'derived/ev_03_fragments.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'Working Ephemeris Audit (T0=314.970 BKJD, P=384.847556 d, D=9.969 h)',
          classification: 'Derived timing windows from NASA light curve',
        }),
        checksum: 'verified-eph-fragments',
        description: 'Four timestamped event midpoints in BKJD with 20 cadences per working window.',
      },
    ],
    questions: [
      {
        questionKey: 'Q3_1_TARGET_NAME',
        type: 'single_choice',
        maxPoints: 3,
        orderIndex: 1,
        promptJson: {
          title: 'Cross-Referenced Target Identity',
          prompt: 'According to Evidence EV-03-XREF, which named exoplanet system corresponds to KIC 8311864?',
          helpText: 'Read the NASA Exoplanet Archive cross-reference record.',
          evidenceRefs: ['EV-03-XREF'],
        },
        options: [
          { optionKey: 'opt_kepler452', label: 'Kepler-452 (KOI K07016.01)' },
          { optionKey: 'opt_kepler186', label: 'Kepler-186 (KOI K00571.05)' },
          { optionKey: 'opt_trappist1', label: 'TRAPPIST-1 (2MASS J23062928-0502285)' },
          { optionKey: 'opt_hd209458', label: 'HD 209458 (V376 Pegasi)' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'opt_kepler452' },
        },
      },
      {
        questionKey: 'Q3_2_ORDER_EVENTS',
        type: 'ordering',
        maxPoints: 4,
        orderIndex: 2,
        promptJson: {
          title: 'Chronological Event Ordering',
          prompt: 'Arrange the four recovered event fragments in chronological order from earliest to latest BKJD.',
          helpText: 'Compare the tMidBkjd timestamps in Evidence EV-03-EPH.',
          evidenceRefs: ['EV-03-EPH'],
          items: [
            { key: 'EVT-Q11', label: 'EVT-Q11 (1084.665 BKJD)' },
            { key: 'EVT-Q3', label: 'EVT-Q3 (314.970 BKJD)' },
            { key: 'EVT-Q15', label: 'EVT-Q15 (1469.513 BKJD)' },
            { key: 'EVT-Q7', label: 'EVT-Q7 (699.818 BKJD)' },
          ],
        },
        options: [],
        gradingRule: {
          ruleType: 'ordering',
          privateRuleJson: {
            acceptedOrder: ['EVT-Q3', 'EVT-Q7', 'EVT-Q11', 'EVT-Q15'],
          },
        },
      },
      {
        questionKey: 'Q3_3_EPOCH_MATCH',
        type: 'matching',
        maxPoints: 4,
        orderIndex: 3,
        promptJson: {
          title: 'Integer Epoch Assignment',
          prompt: 'Assign each ordered event fragment to its integer epoch number relative to T0 = 314.970 BKJD.',
          helpText: 'Check whether any intervening transit epochs are missing between Q3, Q7, Q11, and Q15.',
          evidenceRefs: ['EV-03-EPH'],
          leftItems: [
            { key: 'EVT-Q3', label: 'EVT-Q3 (314.970 BKJD)' },
            { key: 'EVT-Q7', label: 'EVT-Q7 (699.818 BKJD)' },
            { key: 'EVT-Q11', label: 'EVT-Q11 (1084.665 BKJD)' },
            { key: 'EVT-Q15', label: 'EVT-Q15 (1469.513 BKJD)' },
          ],
          rightOptions: [
            { key: 'E0', label: 'Epoch 0' },
            { key: 'E1', label: 'Epoch 1' },
            { key: 'E2', label: 'Epoch 2' },
            { key: 'E3', label: 'Epoch 3' },
          ],
        },
        options: [],
        gradingRule: {
          ruleType: 'matching',
          privateRuleJson: {
            acceptedPairs: {
              'EVT-Q3': 'E0',
              'EVT-Q7': 'E1',
              'EVT-Q11': 'E2',
              'EVT-Q15': 'E3',
            },
          },
        },
      },
      {
        questionKey: 'Q3_4_PERIOD',
        type: 'numeric',
        maxPoints: 5,
        orderIndex: 4,
        promptJson: {
          title: 'Orbital Period Calculation',
          prompt: 'Calculate the orbital period P from the elapsed time between Epoch 0 (314.970000 BKJD) and Epoch 3 (1469.512668 BKJD).',
          helpText: 'P = (t_3 - t_0) / 3. Enter in days (d) or hours (h).',
          unitOptions: ['d', 'hours'],
          defaultUnit: 'd',
          evidenceRefs: ['EV-03-EPH'],
        },
        options: [],
        gradingRule: {
          ruleType: 'numeric',
          privateRuleJson: {
            target: 384.847556,
            absTolerance: 0.15,
            allowedUnits: ['d', 'day', 'days', 'h', 'hr', 'hrs', 'hour', 'hours'],
            defaultUnit: 'd',
          },
        },
      },
      {
        questionKey: 'Q3_5_PHASE_GEOMETRY',
        type: 'single_choice',
        maxPoints: 4,
        orderIndex: 5,
        promptJson: {
          title: 'Phase-Fold & Radius-Ratio Assumptions',
          prompt: 'When the four events are phase-folded at P ≈ 384.85 d, what does the alignment establish and what assumption is required to estimate Rp/R* ≈ sqrt(depth)?',
          helpText: 'Separate timing periodicity from physical assumptions about dilution and limb darkening.',
          evidenceRefs: ['EV-03-EPH', 'EV-03-XREF'],
        },
        options: [
          { optionKey: 'opt_limb_darkening_unblended', label: 'It supports a strictly periodic ~384.85 d dimming, while Rp/R* ≈ sqrt(depth) assumes an unblended host star, negligible flux dilution, and flat-bottomed/known limb darkening.' },
          { optionKey: 'opt_proves_earth_twin', label: 'Phase alignment alone proves the companion is a rocky Earth-sized planet with no background blend.' },
          { optionKey: 'opt_no_assumptions', label: 'Rp/R* = sqrt(depth) is exact regardless of stellar crowding or grazing geometry.' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'opt_limb_darkening_unblended' },
        },
      },
    ],
  },
  {
    number: 4,
    slug: 'the-validation-file',
    title: 'THE VALIDATION FILE',
    subtitle: 'DR25 diagnostics, TPF pixel stamps & competing hypotheses',
    maxPoints: 25,
    orderIndex: 4,
    publicContent: {
      briefing:
        'A repeating transit-like signal is not automatically a confirmed planet. In this diagnostic room, you will examine the Kepler DR25 Data Validation (DV) metrics, Target Pixel File (TPF) aperture stamps (Q3, Q7, Q11, Q15), difference-image centroid offsets, odd-even/secondary tests, and the Mullally et al. (2018) statistical reliability critique.',
      objective:
        'Distinguish MES, SNR, bootstrap FAP, fpp_prob, and fpp_score; evaluate TPF extraction consistency; interpret the 3.19σ centroid offset without overclaiming; and weigh competing hypotheses.',
      fieldGuide: {
        title: 'Field Guide 04 — Detection Metrics vs Astrophysical Validation',
        concepts: [
          {
            term: 'MES (7.6) vs Transit SNR (8.7) vs Bootstrap FAP',
            definition:
              'Multiple Event Statistic (MES) measures combined detection significance against the pipeline noise threshold (bootstrap threshold 7.7). Transit SNR (8.7) is the model-fit signal-to-noise ratio. Bootstrap FAP (1.4334e-12) is the tail probability under the pipeline bootstrap model—not the posterior probability that a planet is real.',
            units: 'dimensionless σ / probability',
            formula: 'MES < Bootstrap Threshold (7.6 < 7.7) -> marginal pipeline significance',
            example: 'Worked example: A signal can have a tiny bootstrap FAP yet still be an instrumental artifact not modeled by the bootstrap.',
            limitation: 'Never treat MES and fitted SNR as interchangeable.',
          },
          {
            term: 'fpp_prob (0.0086) vs fpp_score (0.99)',
            definition:
              'fpp_prob is the vespa model estimate for specified astrophysical false positives (e.g., blended eclipsing binaries). fpp_score is the DR25 shape score (1 - P(boxy) - P(long)), NOT a 99% planet probability. Archive reliability criteria require Candidate/Confirmed status, MES > 10, and independent positional probability > 0.99.',
            units: 'dimensionless [0, 1]',
            formula: 'MES = 7.6 fails the Archive MES > 10 strict FPP reliability criterion.',
            example: 'Worked example: A high shape score (0.99) only means the dip is not boxy or overly long; it cannot rule out instrumental systematics.',
            limitation: 'The supplied CSV lacks the independent Bryson-Morton positional probability metric.',
          },
          {
            term: 'Difference-Image Centroid Offset (1.687 ± 0.529 arcsec, 3.19σ)',
            definition:
              'Compares the out-of-transit photocenter to the difference image during transit. A 3.19σ offset with 3/4 good metrics (Q3 poor) and flag CENT_FEW_DIFFS warrants scrutiny, but does not by itself identify a specific neighbouring contaminant.',
            units: 'arcsec, σ',
            formula: 'Significance = Offset / Uncertainty = 1.687 / 0.529 ≈ 3.19σ',
            example: 'Worked example: Jenkins et al. (2015) excluded two poor images and found 0.782 ± 0.33 arcsec (2.35σ)—different methods yield different offsets.',
            limitation: 'TPF aperture sum reproducing SAP_FLUX (r ≈ 0.999999999) only validates extraction consistency, not source localization.',
          },
        ],
      },
    },
    evidence: [
      {
        evidenceKey: 'EV-04-DR25',
        title: 'Kepler DR25 Data Validation Summary & TCERT Metrics',
        category: 'Validation Report',
        fileType: 'json',
        filePath: 'derived/ev_04_dr25.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'NASA Kepler Q1–Q17 DR25 DVS/DVR/TCERT (30 Jan 2016)',
          classification: 'Published pipeline result',
        }),
        checksum: 'verified-dr25-metrics',
        description: 'Official DR25 validation metrics: 4 transits, MES 7.6, SNR 8.7, bootstrap FAP 1.4334e-12 (threshold 7.7), centroid 1.687±0.529 arcsec (3.19σ), odd-even, secondary, rolling-band, and FPP.',
      },
      {
        evidenceKey: 'EV-04-TPF',
        title: 'Target Pixel File (TPF) Median Stamps & Optimal Apertures (Q3, Q7, Q11, Q15)',
        category: 'Pixel Diagnostic',
        fileType: 'tpf',
        filePath: 'backend/data/participant/tpf_stamps.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'Kepler DR25 Target Pixel Files (FILEVER 6.1, Channel 19)',
          classification: 'NASA observation derivative (QUALITY=0 median)',
        }),
        checksum: 'verified-tpf-stamps',
        description: '4×7 pixel stamps with optimal aperture masks (8, 8, 8, 11 pixels), FLFRCSAP, CROWDSAP=1.0, and SAP reconstruction correlation (~0.999999999).',
      },
      {
        evidenceKey: 'EV-04-MULLALLY',
        title: 'Literature & Controversy Context (Jenkins 2015; Mullally 2018; Exoplanet Archive)',
        category: 'Scientific Literature',
        fileType: 'json',
        filePath: 'derived/ev_04_literature.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'Jenkins et al. (2015) AJ 150 56; Mullally et al. (2018) AJ 155 210; NASA Exoplanet Archive',
          classification: 'Published peer-reviewed literature',
        }),
        checksum: 'verified-lit-context',
        description: 'Summary of the Confirmed/Controversial archive flag, DR25 Candidate disposition, and Mullally et al. (2018) statistical reliability critique.',
      },
    ],
    questions: [
      {
        questionKey: 'Q4_1_METRICS',
        type: 'matching',
        maxPoints: 5,
        orderIndex: 1,
        promptJson: {
          title: 'DR25 Validation Metric Interpretation',
          prompt: 'Match each DR25 validation statistic to its accurate scientific meaning.',
          helpText: 'Do not confuse shape scores or conditional bootstrap tail probabilities with P(planet is real).',
          evidenceRefs: ['EV-04-DR25'],
          leftItems: [
            { key: 'mes_76', label: 'Maximum MES = 7.6 (vs threshold 7.7)' },
            { key: 'snr_87', label: 'Transit SNR = 8.7' },
            { key: 'fap', label: 'Bootstrap FAP = 1.4334e-12' },
            { key: 'fpp_prob', label: 'fpp_prob = 0.0086' },
            { key: 'fpp_score', label: 'fpp_score = 0.99' },
          ],
          rightOptions: [
            { key: 'm_mes', label: 'Pipeline detection statistic sitting just below the bootstrap threshold (7.7)' },
            { key: 'm_snr', label: 'Model-fit signal-to-noise ratio (distinct from MES; not interchangeable)' },
            { key: 'm_fap', label: 'Conditional tail probability under pipeline noise model; not all-source planet probability' },
            { key: 'm_fpp_prob', label: 'vespa astrophysical false-positive estimate for modeled blend/EB scenarios' },
            { key: 'm_fpp_score', label: 'DR25 transit shape score (1 - P(boxy) - P(long)), NOT 99% planet probability' },
          ],
        },
        options: [],
        gradingRule: {
          ruleType: 'matching',
          privateRuleJson: {
            acceptedPairs: {
              mes_76: 'm_mes',
              snr_87: 'm_snr',
              fap: 'm_fap',
              fpp_prob: 'm_fpp_prob',
              fpp_score: 'm_fpp_score',
            },
          },
        },
      },
      {
        questionKey: 'Q4_2_TPF_LIMITS',
        type: 'single_choice',
        maxPoints: 5,
        orderIndex: 2,
        promptJson: {
          title: 'TPF Aperture Reconstruction & Pixel Map Limits',
          prompt: 'Summing the optimal-aperture pixels in the four TPF files (8, 8, 8, 11 pixels) reproduces SAP_FLUX with correlation ~0.999999999. What does this validate—and what does it NOT validate?',
          helpText: 'Consider the difference between extraction consistency and source localization.',
          evidenceRefs: ['EV-04-TPF'],
        },
        options: [
          { optionKey: 'opt_validates_extraction_not_localization', label: 'It validates pipeline extraction consistency between TPF pixels and SAP_FLUX; it does NOT independently confirm a planetary transit or localize the dimming source.' },
          { optionKey: 'opt_proves_on_target', label: 'A 0.999999999 correlation proves the transit occurs on the target star with zero background contamination.' },
          { optionKey: 'opt_invalid_aperture', label: 'Having 11 pixels in Q15 instead of 8 proves Q15 is corrupted and must be discarded.' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'opt_validates_extraction_not_localization' },
        },
      },
      {
        questionKey: 'Q4_3_CENTROID',
        type: 'single_choice',
        maxPoints: 5,
        orderIndex: 3,
        promptJson: {
          title: 'Difference-Image Centroid Offset Assessment',
          prompt: 'DR25 reports a difference-image offset of 1.687 ± 0.529 arcsec (3.19σ) with 3/4 good metrics (Q3 poor) and flag CENT_FEW_DIFFS. How should an investigator interpret this?',
          helpText: 'Compare the 3.19σ warning against the limited number of good difference images.',
          evidenceRefs: ['EV-04-DR25', 'EV-04-MULLALLY'],
        },
        options: [
          { optionKey: 'opt_warrants_scrutiny_not_proof', label: 'The 3.19σ offset is a meaningful warning that warrants scrutiny, but limited good difference images (CENT_FEW_DIFFS) mean it is not standalone proof of a specific contaminant.' },
          { optionKey: 'opt_proves_contaminant', label: '3.19σ conclusively proves the signal comes from the faint star 4 arcsec west.' },
          { optionKey: 'opt_ignore_offset', label: 'Because Jenkins et al. (2015) found 0.782 ± 0.33 arcsec, the DR25 offset can be ignored completely.' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'opt_warrants_scrutiny_not_proof' },
        },
      },
      {
        questionKey: 'Q4_4_RELIABILITY_GATES',
        type: 'multi_select',
        maxPoints: 5,
        orderIndex: 4,
        promptJson: {
          title: 'Secondary, Odd-Even, Rolling-Band & FPP Reliability Criteria',
          prompt: 'Select ALL scientifically accurate statements about the remaining DR25 diagnostics and Archive FPP reliability conditions.',
          helpText: 'Check MES > 10, secondary MES 3.6, rolling-band severity 0, and missing positional probability.',
          evidenceRefs: ['EV-04-DR25'],
        },
        options: [
          { optionKey: 'rel_mes_fails', label: 'Strict Archive FPP reliability requires MES > 10; Kepler-452 b has MES = 7.6 and therefore fails this condition.' },
          { optionKey: 'rel_pos_missing', label: 'The independent Bryson-Morton positional probability (> 0.99) is absent from the supplied CSV and cannot be substituted by centroid offsets.' },
          { optionKey: 'rel_rb_zero', label: 'Rolling-band severity 0 across all 4 transits means that specific diagnostic did not trigger, not that all instrumental artifacts are excluded.' },
          { optionKey: 'rel_sec_proof', label: 'Secondary MES = 3.6 (67.0 ± 19.6 ppm) proves a secondary eclipse of a stellar companion.' },
        ],
        gradingRule: {
          ruleType: 'multi_select',
          privateRuleJson: {
            acceptedSet: ['rel_mes_fails', 'rel_pos_missing', 'rel_rb_zero'],
            mode: 'partial',
            extraPenaltyFactor: 0.5,
          },
        },
      },
      {
        questionKey: 'Q4_5_HYPOTHESES',
        type: 'matching',
        maxPoints: 5,
        orderIndex: 5,
        promptJson: {
          title: 'Competing-Hypothesis Evidence Matrix',
          prompt: 'Map each astrophysical or instrumental hypothesis to its current evidence status.',
          helpText: 'Weigh periodic alignment, odd-even consistency, 3.19σ centroid offset, and low MES (7.6).',
          evidenceRefs: ['EV-04-DR25', 'EV-04-TPF', 'EV-04-MULLALLY'],
          leftItems: [
            { key: 'hyp_planet', label: 'Planetary transit-like signal' },
            { key: 'hyp_blend', label: 'Background blended eclipsing binary' },
            { key: 'hyp_inst', label: 'Instrumental / systematic artifact' },
            { key: 'hyp_eb_target', label: 'Unblended stellar eclipsing binary on target' },
          ],
          rightOptions: [
            { key: 'st_supported_caveats', label: 'Supported as periodic candidate, but not independently confirmed' },
            { key: 'st_scrutiny', label: 'Warrants scrutiny due to 3.19σ centroid offset (inconclusive)' },
            { key: 'st_plausible_alt', label: 'Plausible alternative given low MES (7.6 < 7.7) and Mullally (2018)' },
            { key: 'st_weakened', label: 'Weakened by shallow ~180 ppm depth & odd-even consistency' },
          ],
        },
        options: [],
        gradingRule: {
          ruleType: 'matching',
          privateRuleJson: {
            acceptedPairs: {
              hyp_planet: 'st_supported_caveats',
              hyp_blend: 'st_scrutiny',
              hyp_inst: 'st_plausible_alt',
              hyp_eb_target: 'st_weakened',
            },
          },
        },
      },
    ],
  },
  {
    number: 5,
    slug: 'the-cosmic-vault',
    title: 'THE COSMIC VAULT',
    subtitle: 'Cross-phase synthesis, provenance & final scientific verdict',
    maxPoints: 15,
    orderIndex: 5,
    publicContent: {
      briefing:
        'All four investigative rooms are complete. Before sealing the Observatory 07 case file in the Cosmic Vault, your team must classify the provenance of your claims, anchor your synthesis to verified evidence IDs, deliver a defensible scientific verdict with explicit limitations, and recommend the next independent observation.',
      objective:
        'Classify evidence provenance, select core cross-phase evidence, submit a structured scientific verdict with limitations, and identify the highest-value follow-up observation.',
      fieldGuide: {
        title: 'Field Guide 05 — Scientific Provenance & Defensible Verdicts',
        concepts: [
          {
            term: 'Provenance Hierarchy',
            definition:
              'Every scientific claim belongs to a distinct epistemic category: Directly Observed (raw row/pixel counts), Catalogue Parameter (published Teff, log g), Derived Result (period from phase differences), or Published Interpretation (Confirmed/Controversial vs Candidate).',
            units: 'provenance category',
            formula: 'Observation != Derived Model != Published Disposition',
            example: 'Worked example: Retaining "Confirmed (Controversial)" and "DR25 Candidate" with separate citations preserves scientific honesty.',
            limitation: 'Never collapse distinct archive releases into one unqualified claim.',
          },
        ],
      },
    },
    evidence: [
      {
        evidenceKey: 'EV-05-SYNTH',
        title: 'Observatory 07 Cross-Phase Case Board',
        category: 'Synthesis Brief',
        fileType: 'json',
        filePath: 'derived/ev_05_synthesis.json',
        visibility: 'PARTICIPANT',
        provenanceJson: JSON.stringify({
          source: 'ASTRODETECTIVE Case File 07 (Phases 01–04)',
          classification: 'Cross-phase evidence index',
        }),
        checksum: 'verified-synth-board',
        description: 'Consolidated evidence index linking EV-01-CAT, EV-02-LC, EV-03-EPH, EV-04-DR25, EV-04-TPF, and EV-04-MULLALLY.',
      },
    ],
    questions: [
      {
        questionKey: 'Q5_1_PROVENANCE',
        type: 'matching',
        maxPoints: 4,
        orderIndex: 1,
        promptJson: {
          title: 'Provenance Classification',
          prompt: 'Classify each statement from the investigation into its correct provenance category.',
          helpText: 'Distinguish raw measurements, catalogue values, derived calculations, and published dispositions.',
          evidenceRefs: ['EV-05-SYNTH'],
          leftItems: [
            { key: 'cl_rows', label: '18,279 rows in Q3/Q7/Q11/Q15 CSV with 701 missing time values' },
            { key: 'cl_teff', label: 'KIC 8311864 Teff = 5757 ± 85 K' },
            { key: 'cl_period', label: 'P = 384.85 d computed from 4 event midpoints' },
            { key: 'cl_status', label: 'Kepler-452 b listed Confirmed (Controversial) vs DR25 Candidate' },
          ],
          rightOptions: [
            { key: 'prov_observed', label: 'Directly observed dataset record' },
            { key: 'prov_catalogue', label: 'Catalogue / published stellar parameter' },
            { key: 'prov_derived', label: 'Derived quantitative result' },
            { key: 'prov_interp', label: 'Published disposition / scientific interpretation' },
          ],
        },
        options: [],
        gradingRule: {
          ruleType: 'matching',
          privateRuleJson: {
            acceptedPairs: {
              cl_rows: 'prov_observed',
              cl_teff: 'prov_catalogue',
              cl_period: 'prov_derived',
              cl_status: 'prov_interp',
            },
          },
        },
      },
      {
        questionKey: 'Q5_2_CORE_EVIDENCE',
        type: 'evidence_selection',
        maxPoints: 4,
        orderIndex: 2,
        promptJson: {
          title: 'Core Cross-Phase Evidence Set',
          prompt: 'Select the five primary evidence records that anchor a complete, balanced case synthesis.',
          helpText: 'Include catalogue, light curve, timing, DR25 validation, and literature context.',
          evidenceRefs: ['EV-05-SYNTH'],
        },
        options: [
          { optionKey: 'EV-01-CAT', label: 'EV-01-CAT — Stellar Catalogue Sheet (KIC 8311864)' },
          { optionKey: 'EV-02-LC', label: 'EV-02-LC — Participant Light-Curve CSV (Q3/Q7/Q11/Q15)' },
          { optionKey: 'EV-03-EPH', label: 'EV-03-EPH — Timestamped Event Fragments & Ephemeris' },
          { optionKey: 'EV-04-DR25', label: 'EV-04-DR25 — DR25 Data Validation & FPP Metrics' },
          { optionKey: 'EV-04-MULLALLY', label: 'EV-04-MULLALLY — Archive Controversy & Mullally (2018)' },
          { optionKey: 'EV-99-SIM', label: 'EV-99-SIM — Unverified Fictional Distractor Log' },
        ],
        gradingRule: {
          ruleType: 'evidence_selection',
          privateRuleJson: {
            acceptedSet: ['EV-01-CAT', 'EV-02-LC', 'EV-03-EPH', 'EV-04-DR25', 'EV-04-MULLALLY'],
            mode: 'partial',
            extraPenaltyFactor: 0.5,
          },
        },
      },
      {
        questionKey: 'Q5_3_FINAL_VERDICT',
        type: 'structured_verdict',
        maxPoints: 5,
        orderIndex: 3,
        promptJson: {
          title: 'Final Structured Scientific Verdict',
          prompt: 'Select the most defensible scientific conclusion, supporting evidence IDs, and key limitations.',
          helpText: 'Do not select "Independently confirmed planet" unless independent non-Kepler confirmation exists in the evidence.',
          evidenceRefs: ['EV-05-SYNTH'],
          verdictOptions: [
            { key: 'supported_candidate', label: 'Supported transit-like planet candidate (DR25 Candidate; not independently confirmed)' },
            { key: 'insufficient_evidence', label: 'Insufficient evidence to confirm planetary nature (remains unresolved candidate)' },
            { key: 'probable_false_alarm', label: 'Probable instrumental false alarm' },
            { key: 'independently_confirmed', label: 'Independently confirmed Earth-twin planet' },
          ],
          evidencePool: [
            { key: 'EV-02-LC', label: 'EV-02-LC (4 transit windows, ~180 ppm)' },
            { key: 'EV-03-EPH', label: 'EV-03-EPH (384.85 d periodicity)' },
            { key: 'EV-04-DR25', label: 'EV-04-DR25 (MES 7.6, SNR 8.7, 3.19σ centroid)' },
            { key: 'EV-04-MULLALLY', label: 'EV-04-MULLALLY (2018 reliability critique)' },
          ],
          limitationPool: [
            { key: 'LIM-LOW-MES', label: 'LIM-LOW-MES — MES (7.6) is below bootstrap threshold (7.7) and FPP MES > 10 gate' },
            { key: 'LIM-CENTROID-OFFSET', label: 'LIM-CENTROID-OFFSET — 3.19σ difference-image offset with CENT_FEW_DIFFS' },
            { key: 'LIM-NO-RADIAL-VELOCITY', label: 'LIM-NO-RADIAL-VELOCITY — No independent mass/RV or high-res transit confirmation' },
            { key: 'LIM-FOUR-EVENTS', label: 'LIM-FOUR-EVENTS — Only 4 observed transit events across Q0–Q17' },
          ],
        },
        options: [],
        gradingRule: {
          ruleType: 'structured_verdict',
          privateRuleJson: {
            acceptedStatuses: ['supported_candidate', 'insufficient_evidence', 'probable_false_alarm'],
            minEvidenceCount: 2,
            validEvidenceIds: ['EV-02-LC', 'EV-03-EPH', 'EV-04-DR25', 'EV-04-MULLALLY'],
            minLimitationCount: 2,
            validLimitationCodes: ['LIM-LOW-MES', 'LIM-CENTROID-OFFSET', 'LIM-NO-RADIAL-VELOCITY', 'LIM-FOUR-EVENTS'],
          },
        },
      },
      {
        questionKey: 'Q5_4_NEXT_OBS',
        type: 'single_choice',
        maxPoints: 2,
        orderIndex: 4,
        promptJson: {
          title: 'Recommended Next Independent Measurement',
          prompt: 'Which follow-up observation would most directly resolve the remaining ambiguity around KIC 8311864 / Kepler-452?',
          helpText: 'Consider both the 3.19σ centroid offset and the lack of independent dynamical mass/transit confirmation.',
          evidenceRefs: ['EV-04-DR25', 'EV-04-MULLALLY'],
        },
        options: [
          { optionKey: 'opt_high_res_imaging_and_rv', label: 'High-angular-resolution imaging (to rule out nearby blends) combined with independent high-precision transit/radial-velocity follow-up.' },
          { optionKey: 'opt_replot_same_csv', label: 'Re-smoothing the same 18,279-row Kepler CSV with a wider boxcar filter.' },
          { optionKey: 'opt_interpolate_q11', label: 'Interpolating the missing Q11 cadence to artificially raise MES above 10.' },
        ],
        gradingRule: {
          ruleType: 'single_choice',
          privateRuleJson: { acceptedOption: 'opt_high_res_imaging_and_rv' },
        },
      },
      {
        questionKey: 'Q5_5_SYNTHESIS_NOTE',
        type: 'free_note',
        maxPoints: 0,
        orderIndex: 5,
        promptJson: {
          title: 'Investigator Case Summary Note (Unscored)',
          prompt: 'Optional: Record a concise summary of your team’s reasoning for the Observatory 07 archive log. This note is preserved for organizer review and does not affect your score.',
          helpText: 'Unscored archival note.',
          evidenceRefs: ['EV-05-SYNTH'],
        },
        options: [],
        gradingRule: {
          ruleType: 'free_note',
          privateRuleJson: {},
        },
      },
    ],
  },
];
