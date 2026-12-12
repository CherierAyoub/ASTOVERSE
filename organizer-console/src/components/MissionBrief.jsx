import { Icon } from './Icons.jsx';

const missionFacts = [
  { value: '05', label: 'Investigation phases', icon: 'layers' },
  { value: '180', label: 'Event minutes', icon: 'clock' },
  { value: '01', label: 'Workstation per team', icon: 'monitor' },
];

export function MissionBrief() {
  return (
    <section className="figma-brief" aria-labelledby="mission-title">
      <div className="figma-brief__kicker technical">SIGNAL 01 &nbsp;/&nbsp; FIRST CONTACT</div>
      <h1 id="mission-title" className="figma-editorial-h1">
        The signal<br />went silent.
      </h1>
      <p className="figma-brief__lead">
        Observatory 07 stopped transmitting mid-investigation. Its last observations survived in the restricted archive. Recover the record, follow the evidence, and determine what happened.
      </p>

      <div className="figma-chapter-card">
        <div className="figma-chapter-card__datum" aria-hidden="true" />
        <span className="technical figma-chapter-card__kicker">01 &nbsp;/&nbsp; THE EXPEDITION</span>
        <strong className="figma-chapter-card__title">Look closer.</strong>
      </div>

      <dl className="mission-facts" aria-label="Planned mission format">
        {missionFacts.map(({ value, label, icon }) => (
          <div className="mission-fact" key={label}>
            <dt className="technical">{label}</dt>
            <dd>{value}<Icon name={icon} /></dd>
          </div>
        ))}
      </dl>

      <div className="figma-wordmark" aria-hidden="true">ASTRODETECTIVE</div>
    </section>
  );
}
