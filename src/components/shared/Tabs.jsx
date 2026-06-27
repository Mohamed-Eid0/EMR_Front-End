import { useState, useRef, useEffect } from 'react';
import Icon from './Icon';
import './Tabs.css';

/* Tabs — accessible, keyboard-navigable.
   tabs: [{ key, label, icon?, hidden?, badge? }]
   activeKey + onChange controlled, OR uncontrolled via defaultKey.
*/
export default function Tabs({
  tabs = [],
  activeKey,
  defaultKey,
  onChange,
  children,
  variant = 'pill',
}) {
  const visible = tabs.filter((t) => !t.hidden);
  const [internal, setInternal] = useState(
    defaultKey ?? activeKey ?? visible[0]?.key ?? null,
  );
  const current = activeKey ?? internal;
  const setCurrent = (k) => {
    if (activeKey === undefined) setInternal(k);
    onChange?.(k);
  };

  const listRef = useRef(null);

  const onKey = (e) => {
    const idx = visible.findIndex((t) => t.key === current);
    if (idx < 0) return;
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % visible.length;
    if (e.key === 'ArrowLeft') next = (idx - 1 + visible.length) % visible.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = visible.length - 1;
    if (next !== idx) {
      e.preventDefault();
      setCurrent(visible[next].key);
      listRef.current?.querySelectorAll('[role="tab"]')[next]?.focus();
    }
  };

  useEffect(() => {
    if (!visible.find((t) => t.key === current) && visible.length) {
      setCurrent(visible[0].key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible.map((t) => t.key).join('|')]);

  return (
    <div className={`tabs tabs-${variant}`}>
      <div
        role="tablist"
        className="tabs-list"
        ref={listRef}
        onKeyDown={onKey}
      >
        {visible.map((tab) => {
          const active = tab.key === current;
          return (
            <button
              key={tab.key}
              role="tab"
              type="button"
              id={`tab-${tab.key}`}
              aria-controls={`panel-${tab.key}`}
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              className={`tabs-trigger ${active ? 'is-active' : ''}`}
              onClick={() => setCurrent(tab.key)}
            >
              {tab.icon && <Icon name={tab.icon} size="sm" />}
              <span>{tab.label}</span>
              {tab.badge != null && (
                <span className="tabs-badge">{tab.badge}</span>
              )}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`panel-${current}`}
        aria-labelledby={`tab-${current}`}
        className="tabs-panel fade-in"
      >
        {typeof children === 'function' ? children(current) : children}
      </div>
    </div>
  );
}
