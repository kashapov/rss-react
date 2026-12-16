import catalog from './catalog.module.css';
import ui from '../styles/ui.module.css';

type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 0) {
    return null;
  }

  const canPrev = page > 1;
  const canNext = page < pageCount;

  return (
    <div className={catalog.pagination}>
      <p className={catalog.paginationInfo}>
        Page {page} of {pageCount}
      </p>
      <div className={catalog.paginationActions}>
        <button
          type="button"
          className={`${ui.button} ${ui.buttonGhost}`}
          disabled={!canPrev}
          onClick={() => {
            onPageChange(page - 1);
          }}
        >
          Previous
        </button>
        <button
          type="button"
          className={`${ui.button} ${ui.buttonGhost}`}
          disabled={!canNext}
          onClick={() => {
            onPageChange(page + 1);
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
