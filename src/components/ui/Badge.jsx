export function Badge({ grade }) {
  const colors = {
    'A+': '#22c55e',
    A: '#4ade80',
    B: '#3b82f6',
    C: '#f59e0b',
    D: '#f97316',
    F: '#ef4444',
  };

  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold text-white"
      style={{ backgroundColor: colors[grade] || '#6b7280' }}
    >
      {grade}
    </span>
  );
}
