import { useMemo } from 'react';
import { useSummaryStore } from '../../store/useSummaryStore';

function formatSeconds(total: number) {
  const sec = Math.max(0, Math.floor(total));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0)
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function SummaryPanel() {
  const items = useSummaryStore((s) => s.items);

  const empty = !items || items.length === 0;
  const sorted = useMemo(() => items, [items]);

  return (
    <div className='flex h-full flex-col space-y-3 overflow-y-auto'>
      {empty ? (
        <div className='mt-6 rounded-lg border border-dashed border-gray-600 p-4 text-center text-sm text-gray-300'>
          회의 중 전달되는 5분 요약이 여기에 누적 표시됩니다.
        </div>
      ) : (
        <div className='space-y-3'>
          {sorted.map((it) => (
            <div key={it.key} className='rounded-lg bg-gray-700 p-3'>
              <div className='mb-1 flex items-center justify-between'>
                <span className='text-xs text-gray-300'>
                  녹화 {formatSeconds(it.atSeconds)} 경
                </span>
                <span className='text-[10px] text-gray-400'>
                  {new Date(it.receivedAtMs).toLocaleTimeString()}
                </span>
              </div>
              <p className='whitespace-pre-wrap break-words text-sm text-white'>
                {it.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
