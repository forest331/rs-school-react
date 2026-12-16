import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);
  if (shouldThrow) throw new Error('Test error from ErrorTrigger');

  return (
    <div className="max-w-2xl mx-auto mt-4 text-center">
      <button
        type="button"
        onClick={() => setShouldThrow(true)}
        className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
      >
        Error test
      </button>
    </div>
  );
}
