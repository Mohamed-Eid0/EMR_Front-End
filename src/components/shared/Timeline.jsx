import Icon from './Icon';
import './Timeline.css';

/* Timeline — vertical, date-ordered history.
   items: [{ id, date, title, children, tone? }]  tone: 'brand'|'success'|'warning'|'info'
*/
export default function Timeline({ items = [], emptyText, icon = 'Clock' }) {
  if (!items.length) {
    return (
      <div className="timeline-empty">
        <div className="timeline-empty-icon">
          <Icon name={icon} size="lg" />
        </div>
        <p>{emptyText}</p>
      </div>
    );
  }
  return (
    <ol className="timeline">
      {items.map((it, idx) => (
        <li key={it.id ?? idx} className={`timeline-item tone-${it.tone || 'brand'}`}>
          <div className="timeline-marker" aria-hidden>
            <Icon name={it.icon || 'Circle'} size="xs" />
          </div>
          <div className="timeline-content">
            <div className="timeline-head">
              {it.date && <time className="timeline-date">{it.date}</time>}
              {it.title && <h4 className="timeline-title">{it.title}</h4>}
              {it.meta}
            </div>
            <div className="timeline-body">{it.children}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
