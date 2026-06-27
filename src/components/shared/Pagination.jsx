import { useTranslation } from 'react-i18next';
import Icon from './Icon';
import './Pagination.css';

export default function Pagination({
  page,
  numPages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
}) {
  const { t } = useTranslation('common');
  const total = Math.max(1, numPages || 1);
  const current = Math.min(Math.max(1, page || 1), total);
  const canPrev = current > 1;
  const canNext = current < total;

  return (
    <div className="pagination">
      {onPageSizeChange && (
        <label className="pagination-size">
          <span>{t('rows_per_page')}</span>
          <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
            {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}

      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn pagination-btn-icon"
          disabled={!canPrev}
          onClick={() => onPageChange(current - 1)}
          aria-label={t('previous')}
        >
          <Icon name="ChevronLeft" size="sm" className="icon-directional" />
        </button>
        <span className="pagination-status tabular-nums">
          {t('page_x_of_y', { page: current, total })}
        </span>
        <button
          type="button"
          className="pagination-btn pagination-btn-icon"
          disabled={!canNext}
          onClick={() => onPageChange(current + 1)}
          aria-label={t('next')}
        >
          <Icon name="ChevronRight" size="sm" className="icon-directional" />
        </button>
      </div>
    </div>
  );
}
