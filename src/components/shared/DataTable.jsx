import { useTranslation } from 'react-i18next';
import Icon from './Icon';
import './DataTable.css';

/* DataTable
   props:
     columns: [{ key, header, cell?(row), align?: 'start'|'end'|'center', width? }]
     data: array
     isLoading: boolean
     emptyState: { title, subtitle?, icon? } | string | ReactNode
     getRowKey?: (row, idx) => key
     onRowClick?: (row) => void
*/
export default function DataTable({
  columns,
  data,
  isLoading = false,
  emptyState,
  getRowKey,
  onRowClick,
}) {
  const { t } = useTranslation('common');
  const rows = Array.isArray(data) ? data : [];

  return (
    <div className="data-table">
      <div className="data-table-scroll">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  style={{ textAlign: c.align || 'start', width: c.width }}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={`s-${i}`}>
                  {columns.map((c) => (
                    <td key={c.key}><span className="data-table-skeleton" /></td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ padding: 0 }}>
                  {renderEmpty(emptyState, t)}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr
                  key={getRowKey ? getRowKey(row, idx) : (row.id ?? idx)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={onRowClick ? 'data-table-row-clickable' : undefined}
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      style={{ textAlign: c.align || 'start' }}
                      data-label={typeof c.header === 'string' ? c.header : ''}
                    >
                      {c.cell ? c.cell(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function renderEmpty(emptyState, t) {
  if (!emptyState || typeof emptyState === 'string') {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Icon name="SearchX" size="lg" />
        </div>
        <div className="empty-state-text">{emptyState || t('no_results')}</div>
      </div>
    );
  }
  if (typeof emptyState === 'object' && (emptyState.title || emptyState.icon)) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Icon name={emptyState.icon || 'SearchX'} size="lg" />
        </div>
        <div className="empty-state-text">{emptyState.title || t('no_results')}</div>
        {emptyState.subtitle && (
          <div className="empty-state-subtext">{emptyState.subtitle}</div>
        )}
      </div>
    );
  }
  return emptyState;
}
