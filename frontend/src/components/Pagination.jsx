import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 0}
        className="p-2 rounded-xl border transition-all disabled:opacity-40"
        style={{ borderColor: '#EAE2D6', color: '#0B132B' }}>
        <ChevronLeft size={18} />
      </button>

      {Array.from({ length: totalPages }, (_, i) => (
        <button key={i} onClick={() => onPageChange(i)}
          className="w-9 h-9 rounded-xl text-sm font-medium transition-all"
          style={i === page
            ? { background: '#0B132B', color: 'white' }
            : { background: '#F8F5F0', color: '#6B7280', border: '1px solid #EAE2D6' }}>
          {i + 1}
        </button>
      ))}

      <button onClick={() => onPageChange(page + 1)} disabled={page === totalPages - 1}
        className="p-2 rounded-xl border transition-all disabled:opacity-40"
        style={{ borderColor: '#EAE2D6', color: '#0B132B' }}>
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
