export function TpfStampViewer({ stamps }) {
  if (!stamps || Object.keys(stamps).length === 0) return null;
  const quarters = ['Q3', 'Q7', 'Q11', 'Q15'].filter((q) => stamps[q]);

  return (
    <div className="tpf-viewer">
      <div className="tpf-viewer__header">
        <span className="technical">TARGET PIXEL FILE (TPF) MEDIAN STAMPS // QUALITY = 0</span>
        <span className="technical muted-copy">FILEVER 6.1 · CH 19 · OPTIMAL APERTURE OUTLINED IN AMBER</span>
      </div>
      <div className="tpf-grid">
        {quarters.map((qKey) => {
          const item = stamps[qKey];
          const flat = item.median_flux_stamp.flat().filter((v) => v !== null);
          const minV = Math.min(...flat);
          const maxV = Math.max(...flat);

          return (
            <figure className="tpf-card" key={qKey}>
              <div className="tpf-card__head technical">
                <strong>{qKey}</strong>
                <span>{item.optimal_aperture_pixels} opt px · FLFRCSAP {item.flfrcsap}</span>
              </div>
              <div
                className="tpf-matrix"
                style={{ gridTemplateColumns: `repeat(${item.shape[1]}, 1fr)` }}
                role="img"
                aria-label={`${qKey} 4 by 7 target pixel median flux map`}
              >
                {item.median_flux_stamp.map((row, rIdx) =>
                  row.map((val, cIdx) => {
                    const inAp = item.optimal_aperture_mask[rIdx][cIdx];
                    const norm = val === null ? 0 : (val - minV) / Math.max(1e-6, maxV - minV);
                    const bg = val === null
                      ? '#080e17'
                      : `rgba(127, 179, 213, ${(0.12 + norm * 0.85).toFixed(2)})`;
                    return (
                      <div
                        key={`${rIdx}-${cIdx}`}
                        className={`tpf-pixel ${inAp ? 'is-aperture' : ''}`}
                        style={{ backgroundColor: bg }}
                        title={`Pixel (${rIdx},${cIdx}): ${val ?? 'NaN'} e-/s ${inAp ? '[Optimal Aperture]' : ''}`}
                      >
                        <span className="tpf-pixel__val">{val !== null ? Math.round(val) : '—'}</span>
                      </div>
                    );
                  })
                )}
              </div>
              <figcaption className="tpf-card__foot technical">
                CROWDSAP {item.crowdsap} · {item.filename}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="tpf-caution">
        <strong>Scientific Caution:</strong> Optimal-aperture pixel sums reproduce SAP_FLUX (r ≈ 0.999999999), validating pipeline extraction consistency only. These stamps do NOT independently localize the transit source or rule out a nearby blend.
      </p>
    </div>
  );
}
