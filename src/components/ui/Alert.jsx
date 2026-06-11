export function Alert({ type = 'success', msg }) {
  const styleMap = {
    error: 'border-red-200 bg-red-50 text-red-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  };

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${styleMap[type] || styleMap.success}`}>
      {msg}
    </div>
  );
}
