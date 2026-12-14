import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function visiblePages(current: number, total: number) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, 5, 'more', total];
  if (current >= total - 2) return [1, 'less', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'less', current - 1, current, current + 1, 'more', total];
}

const button = 'h-10 min-w-10 px-2 rounded-lg border hover:border-[var(--pine)] hover:bg-[var(--wash)] disabled:opacity-50 tabular-nums';

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  return (
    <nav className="flex items-center justify-center gap-1" aria-label="상품 페이지">
      <button className={button} onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="이전 페이지">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div className="flex flex-wrap justify-center items-center gap-1">
        {visiblePages(currentPage, totalPages).map(page => {
          if (typeof page === 'string') return <span key={page} className="px-2" aria-hidden="true">…</span>;
          if (page === currentPage) {
            return <span key={page} aria-current="page" className="min-w-10 p-2 rounded-lg bg-[var(--pine)] text-background font-bold text-center tabular-nums">{page}</span>;
          }
          return (
            <button key={page} className={button} onClick={() => onPageChange(page)} aria-label={`페이지 ${page}`}>
              {page}
            </button>
          );
        })}
      </div>
      <button className={button} onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="다음 페이지">
        <ChevronRight className="w-5 h-5" />
      </button>
    </nav>
  );
}
