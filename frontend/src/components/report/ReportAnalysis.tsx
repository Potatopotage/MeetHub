import { useState, useEffect, useRef } from 'react';
import { X, Plus } from 'lucide-react';
import useEditReport from '../../hooks/report/useEditReport';

interface ReportAnalysisProps {
  reportId: string;
  initialKeywords: string[];
  initialSummary: string;
}

function ReportAnalysis({
  reportId,
  initialKeywords,
  initialSummary,
}: ReportAnalysisProps) {
  const { editReport, error } = useEditReport();

  // 요약 수정 상태
  const [isSummaryEditing, setIsSummaryEditing] = useState(false);
  const [summary, setSummary] = useState(initialSummary);

  // 키워드 편집 상태: 칩 배열 + 입력중인 키워드(draft)
  const [isKeywordEditing, setIsKeywordEditing] = useState(false);
  const [keywordList, setKeywordList] = useState<string[]>(initialKeywords);
  const [draftKeyword, setDraftKeyword] = useState('');
  const draftInputRef = useRef<HTMLInputElement | null>(null);
  const keywordEditRef = useRef<HTMLDivElement | null>(null);
  const summaryTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // 부모에서 변경되면 여기서도 변경
  useEffect(() => {
    setSummary(initialSummary);
  }, [initialSummary]);

  useEffect(() => {
    setKeywordList(initialKeywords);
    setDraftKeyword('');
  }, [initialKeywords]);

  // 키워드 편집 모드 진입 시 입력 포커스
  useEffect(() => {
    if (isKeywordEditing && draftInputRef.current) {
      draftInputRef.current.focus();
    }
  }, [isKeywordEditing]);

  // 요약 편집 모드 진입 시 입력 포커스
  useEffect(() => {
    if (isSummaryEditing && summaryTextareaRef.current) {
      summaryTextareaRef.current.focus();
    }
  }, [isSummaryEditing]);

  // 키워드 입력 필드 외부 클릭 시 편집 모드 종료
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // 편집 모드이고, 클릭된 위치가 입력 컨테이너(keywordEditRef) 밖이라면 저장 시도
      if (
        isKeywordEditing &&
        keywordEditRef.current &&
        !keywordEditRef.current.contains(event.target as Node)
      ) {
        // 현재 입력된 키워드가 있다면 먼저 추가하고 편집 모드 종료
        if (draftKeyword.trim() !== '') {
          void addKeywordAndPersist(draftKeyword);
        } else {
          setIsKeywordEditing(false);
        }
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isKeywordEditing, draftKeyword]);

  // 요약 저장 핸들러
  const handleSummarySave = async () => {
    await editReport(reportId, {
      content: summary,
      keyword: keywordList,
    });
    if (!error) {
      setIsSummaryEditing(false);
    }
  };

  // 요약 취소 핸들러
  const handleSummaryCancel = () => {
    setIsSummaryEditing(false);
    setSummary(initialSummary);
  };

  // 키워드 유틸: 트리밍 및 비어있음/중복 방지
  const normalize = (raw: string) => raw.trim();
  const exists = (k: string) => keywordList.includes(k);
  const removeKeywordAndPersist = async (k: string) => {
    // 보기 모드에서도 즉시 삭제를 반영하도록 API 호출
    const next = keywordList.filter((x) => x !== k);
    setKeywordList(next);
    await editReport(reportId, { content: summary, keyword: next });
  };
  const addKeywordAndPersist = async (raw: string) => {
    const k = normalize(raw);
    if (!k) return;
    if (exists(k)) {
      setDraftKeyword('');
      return;
    }
    const next = [...keywordList, k];
    setKeywordList(next);
    setDraftKeyword('');
    await editReport(reportId, { content: summary, keyword: next });
    // 추가 완료 후 입력창 닫기
    setIsKeywordEditing(false);
  };
  const handleDraftKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (
    e
  ) => {
    // Enter로 추가
    if (e.key === 'Enter') {
      e.preventDefault();
      void addKeywordAndPersist(draftKeyword);
    } else if (
      e.key === 'Backspace' &&
      draftKeyword === '' &&
      keywordList.length > 0
    ) {
      // 입력이 비어있을 때 Backspace는 마지막 키워드 제거
      e.preventDefault();
      void removeKeywordAndPersist(keywordList[keywordList.length - 1]);
    }
  };
  const handleDraftPaste: React.ClipboardEventHandler<HTMLInputElement> = (
    e
  ) => {
    const text = e.clipboardData.getData('text');
    if (text.includes(',')) {
      e.preventDefault();
      const parts = text
        .split(',')
        .map((p) => normalize(p))
        .filter(Boolean);
      if (parts.length === 0) return;
      const merged = [...keywordList];
      for (const p of parts) {
        if (!merged.includes(p)) merged.push(p);
      }
      setKeywordList(merged);
      setDraftKeyword('');
    }
  };

  return (
    <div className='space-y-4 p-2 sm:space-y-6 lg:col-span-1'>
      {/* --- 키워드 섹션 --- */}
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-semibold sm:text-2xl'>키워드</h2>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        {keywordList.map((k) => (
          <span
            key={k}
            className='inline-flex items-center rounded-full bg-blue-100 py-1 pl-3 pr-2 text-sm text-blue-800'
          >
            {k}
            <button
              type='button'
              onClick={() => void removeKeywordAndPersist(k)}
              aria-label='키워드 삭제'
              className='ml-1 rounded-full p-0.5 text-blue-600 hover:bg-blue-200'
            >
              <X className='h-3.5 w-3.5' aria-hidden='true' />
            </button>
          </span>
        ))}
        {isKeywordEditing ? (
          <div ref={keywordEditRef} className='flex items-center gap-2'>
            <input
              ref={draftInputRef}
              type='text'
              value={draftKeyword}
              onChange={(e) => setDraftKeyword(e.target.value)}
              onKeyDown={handleDraftKeyDown}
              onPaste={handleDraftPaste}
              className='w-24 rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300'
              placeholder='키워드 입력'
            />
            <button
              type='button'
              aria-label='키워드 추가'
              onClick={() => void addKeywordAndPersist(draftKeyword)}
              className='rounded-md border border-blue-200 p-1.5 text-sm text-blue-600 hover:bg-blue-50 disabled:opacity-50'
              disabled={
                normalize(draftKeyword) === '' ||
                exists(normalize(draftKeyword))
              }
            >
              <Plus className='h-4 w-4' aria-hidden='true' />
            </button>
          </div>
        ) : (
          <button
            type='button'
            aria-label='키워드 추가'
            onClick={() => setIsKeywordEditing(true)}
            className='inline-flex items-center justify-center rounded-full border border-dashed border-blue-300 px-2 py-1 text-sm text-blue-600 hover:bg-blue-50'
            title='키워드 추가'
          >
            <span className='inline-flex items-center gap-1'>
              <Plus className='h-3.5 w-3.5' aria-hidden='true' /> 추가
            </span>
          </button>
        )}
      </div>

      {/* --- 요약 섹션 --- */}
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-semibold sm:text-2xl'>요약</h2>
        {isSummaryEditing ? (
          <div>
            <button
              onClick={handleSummarySave}
              className='text-sm font-medium text-blue-600'
            >
              저장
            </button>
            <button
              onClick={handleSummaryCancel}
              className='ml-2 text-sm text-gray-600'
            >
              취소
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsSummaryEditing(true)}
            className='text-sm font-medium text-blue-600'
          >
            수정
          </button>
        )}
      </div>

      {isSummaryEditing ? (
        <textarea
          ref={summaryTextareaRef}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            el.style.height = el.scrollHeight + 'px';
          }}
          className='text-md h-40 w-full rounded border border-gray-300 p-2 leading-relaxed text-gray-700 focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300'
        />
      ) : (
        <p className='text-md leading-relaxed text-gray-700'>{summary}</p>
      )}
    </div>
  );
}

export default ReportAnalysis;
