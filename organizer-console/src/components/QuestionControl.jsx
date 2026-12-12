export function QuestionControl({ question, value, onChange, disabled }) {
  const prompt = question.prompt || {};
  const val = value || {};

  function renderInput() {
    switch (question.type) {
      case 'single_choice':
        return (
          <div className="q-options" role="radiogroup" aria-label={prompt.title}>
            {question.options.map((opt) => (
              <label key={opt.optionKey} className={`q-option ${val.optionKey === opt.optionKey ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name={question.id}
                  value={opt.optionKey}
                  checked={val.optionKey === opt.optionKey}
                  disabled={disabled}
                  onChange={() => onChange({ optionKey: opt.optionKey })}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        );

      case 'multi_select':
      case 'evidence_selection': {
        const selected = Array.isArray(val.optionKeys) ? val.optionKeys : [];
        const toggle = (key) => {
          const next = selected.includes(key)
            ? selected.filter((k) => k !== key)
            : [...selected, key];
          onChange({ optionKeys: next });
        };
        return (
          <div className="q-options">
            {question.options.map((opt) => (
              <label key={opt.optionKey} className={`q-option ${selected.includes(opt.optionKey) ? 'is-selected' : ''}`}>
                <input
                  type="checkbox"
                  checked={selected.includes(opt.optionKey)}
                  disabled={disabled}
                  onChange={() => toggle(opt.optionKey)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        );
      }

      case 'short_text':
        return (
          <div className="q-inline-input">
            <label className="sr-only" htmlFor={`input-${question.id}`}>{prompt.title}</label>
            <input
              id={`input-${question.id}`}
              type="text"
              className="text-input"
              value={val.text || ''}
              disabled={disabled}
              placeholder={prompt.placeholder || 'Enter identifier…'}
              onChange={(e) => onChange({ text: e.target.value })}
            />
          </div>
        );

      case 'numeric': {
        const units = prompt.unitOptions || ['none'];
        return (
          <div className="q-numeric-row">
            <label className="field-stack">
              <span className="technical">Value</span>
              <input
                type="text"
                inputMode="decimal"
                className="text-input"
                value={val.value ?? ''}
                disabled={disabled}
                placeholder="Numeric value"
                onChange={(e) => onChange({ ...val, value: e.target.value, unit: val.unit ?? prompt.defaultUnit ?? units[0] })}
              />
            </label>
            {units.length > 0 && units[0] !== 'none' && (
              <label className="field-stack">
                <span className="technical">Unit</span>
                <select
                  className="select-input"
                  value={val.unit ?? prompt.defaultUnit ?? units[0]}
                  disabled={disabled}
                  onChange={(e) => onChange({ ...val, unit: e.target.value })}
                >
                  {units.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </label>
            )}
          </div>
        );
      }

      case 'numeric_uncertainty': {
        const units = prompt.unitOptions || ['K'];
        return (
          <div className="q-numeric-row">
            <label className="field-stack">
              <span className="technical">Central Value</span>
              <input
                type="text"
                inputMode="decimal"
                className="text-input"
                value={val.value ?? ''}
                disabled={disabled}
                placeholder="e.g. 5757"
                onChange={(e) => onChange({ ...val, value: e.target.value, unit: val.unit ?? prompt.defaultUnit ?? units[0] })}
              />
            </label>
            <label className="field-stack">
              <span className="technical">± Uncertainty</span>
              <input
                type="text"
                inputMode="decimal"
                className="text-input"
                value={val.uncertainty ?? ''}
                disabled={disabled}
                placeholder="e.g. 85"
                onChange={(e) => onChange({ ...val, uncertainty: e.target.value, unit: val.unit ?? prompt.defaultUnit ?? units[0] })}
              />
            </label>
            <label className="field-stack">
              <span className="technical">Unit</span>
              <select
                className="select-input"
                value={val.unit ?? prompt.defaultUnit ?? units[0]}
                disabled={disabled}
                onChange={(e) => onChange({ ...val, unit: e.target.value })}
              >
                {units.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </label>
          </div>
        );
      }

      case 'matching': {
        const leftItems = prompt.leftItems || [];
        const rightOptions = prompt.rightOptions || [];
        const pairs = val.pairs || {};
        return (
          <div className="q-matching-list">
            {leftItems.map((left) => (
              <div key={left.key} className="q-matching-row">
                <span className="q-matching-left">{left.label}</span>
                <select
                  className="select-input"
                  aria-label={left.label}
                  value={pairs[left.key] || ''}
                  disabled={disabled}
                  onChange={(e) => onChange({ pairs: { ...pairs, [left.key]: e.target.value } })}
                >
                  <option value="">Select match…</option>
                  {rightOptions.map((r) => (
                    <option key={r.key} value={r.key}>{r.label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        );
      }

      case 'ordering': {
        const items = prompt.items || [];
        const itemMap = Object.fromEntries(items.map((it) => [it.key, it.label]));
        const currentOrder = Array.isArray(val.order) && val.order.length === items.length
          ? val.order
          : items.map((it) => it.key);

        const move = (idx, delta) => {
          const next = [...currentOrder];
          const target = idx + delta;
          if (target < 0 || target >= next.length) return;
          [next[idx], next[target]] = [next[target], next[idx]];
          onChange({ order: next });
        };

        return (
          <ol className="q-ordering-list">
            {currentOrder.map((key, idx) => (
              <li key={key} className="q-ordering-item">
                <span className="technical q-ordering-pos">0{idx + 1}</span>
                <span className="q-ordering-label">{itemMap[key] || key}</span>
                <div className="q-ordering-actions">
                  <button type="button" className="btn-ghost technical" disabled={disabled || idx === 0} onClick={() => move(idx, -1)}>Up</button>
                  <button type="button" className="btn-ghost technical" disabled={disabled || idx === currentOrder.length - 1} onClick={() => move(idx, 1)}>Down</button>
                </div>
              </li>
            ))}
          </ol>
        );
      }

      case 'structured_verdict': {
        const evIds = Array.isArray(val.evidenceIds) ? val.evidenceIds : [];
        const limCodes = Array.isArray(val.limitationCodes) ? val.limitationCodes : [];
        const toggleEv = (k) => onChange({ ...val, evidenceIds: evIds.includes(k) ? evIds.filter((x) => x !== k) : [...evIds, k] });
        const toggleLim = (k) => onChange({ ...val, limitationCodes: limCodes.includes(k) ? limCodes.filter((x) => x !== k) : [...limCodes, k] });

        return (
          <div className="q-verdict-box">
            <div className="verdict-group">
              <h4 className="technical">1. Scientific Conclusion</h4>
              <div className="q-options">
                {(prompt.verdictOptions || []).map((v) => (
                  <label key={v.key} className={`q-option ${val.verdictStatus === v.key ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name={`${question.id}-verdict`}
                      checked={val.verdictStatus === v.key}
                      disabled={disabled}
                      onChange={() => onChange({ ...val, verdictStatus: v.key })}
                    />
                    <span>{v.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="verdict-group">
              <h4 className="technical">2. Supporting Evidence IDs (select at least 2)</h4>
              <div className="q-options">
                {(prompt.evidencePool || []).map((e) => (
                  <label key={e.key} className={`q-option ${evIds.includes(e.key) ? 'is-selected' : ''}`}>
                    <input type="checkbox" checked={evIds.includes(e.key)} disabled={disabled} onChange={() => toggleEv(e.key)} />
                    <span>{e.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="verdict-group">
              <h4 className="technical">3. Required Limitations (select at least 2)</h4>
              <div className="q-options">
                {(prompt.limitationPool || []).map((l) => (
                  <label key={l.key} className={`q-option ${limCodes.includes(l.key) ? 'is-selected' : ''}`}>
                    <input type="checkbox" checked={limCodes.includes(l.key)} disabled={disabled} onChange={() => toggleLim(l.key)} />
                    <span>{l.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'free_note':
        return (
          <textarea
            className="textarea-input"
            rows={4}
            value={val.note || ''}
            disabled={disabled}
            placeholder="Optional synthesis note (unscored)…"
            onChange={(e) => onChange({ note: e.target.value })}
          />
        );

      default:
        return <p className="muted-copy">Unsupported question type: {question.type}</p>;
    }
  }

  return (
    <article className="question-block">
      <header className="question-block__head">
        <div>
          <span className="technical question-key">{question.questionKey}</span>
          <h3>{prompt.title}</h3>
        </div>
        <span className="technical question-points">
          {question.maxPoints > 0 ? `${question.maxPoints} pts possible` : 'Unscored note'}
        </span>
      </header>
      <p className="question-prompt">{prompt.prompt}</p>
      {prompt.helpText && <p className="question-help">{prompt.helpText}</p>}
      {renderInput()}
      {prompt.evidenceRefs?.length > 0 && (
        <div className="question-refs technical">
          Evidence refs: {prompt.evidenceRefs.join(' · ')}
        </div>
      )}
    </article>
  );
}
