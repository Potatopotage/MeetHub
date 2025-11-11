import { useState, useEffect, useCallback, useRef } from 'react';
import { getScriptList } from '../../api/reportService';
import type { ScriptItemDetail, PaginationInfo } from '../../types/report';

function useReportScript(reportId: string | undefined) {
  const [scripts, setScripts] = useState<ScriptItemDetail[]>([]);
  const [pageInfo, setPageInfo] = useState<PaginationInfo | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 연속 발화/중복 요청 방지
  const requestingRef = useRef(false);

  // loadNextPageAsync 대기자 큐
  const waitersRef = useRef<Array<() => void>>([]);

  // reportId가 바뀌면 상태 초기화 + 대기자 정리
  useEffect(() => {
    setScripts([]);
    setPageInfo(null);
    setCurrentPage(1);
    setIsLoading(!!reportId);
    setIsFetchingNextPage(false);
    setError(null);
    requestingRef.current = false;

    // 이전 요청을 기다리던 resolve 즉시 호출해서 대기 해제
    if (waitersRef.current.length) {
      const list = [...waitersRef.current];
      waitersRef.current = [];
      list.forEach((resolve) => resolve());
    }
  }, [reportId]);

  useEffect(() => {
    if (!reportId) {
      setIsLoading(false);
      setError('리포트 ID가 없습니다.');
      return;
    }

    const fetchData = async () => {
      try {
        requestingRef.current = true;
        if (currentPage === 1) setIsLoading(true);
        else setIsFetchingNextPage(true);
        setError(null);

        const response = await getScriptList(reportId, currentPage);

        if (!response.success || !response.content) {
          throw new Error(
            response.message || '스크립트 목록을 불러오는 데 실패했습니다.'
          );
        }

        const { content: newScripts, ...pagination } = response.content;

        // p1은 교체, 이후는 누적 + id 기준 dedup
        setScripts((prev) => {
          const combined =
            currentPage === 1 ? newScripts : [...prev, ...newScripts];
          const seen = new Set<number>();
          return combined.filter((s) => {
            if (seen.has(s.id)) return false;
            seen.add(s.id);
            return true;
          });
        });

        const normalized: PaginationInfo = {
          ...(pagination as PaginationInfo),
          currentPage:
            typeof (pagination as any).currentPage === 'number'
              ? (pagination as any).currentPage
              : currentPage,
        };
        setPageInfo(normalized);
      } catch (err: any) {
        console.error('useReportScript error:', err);
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          '스크립트 목록을 불러오는 데 실패했습니다.';
        setError(msg);
      } finally {
        requestingRef.current = false;
        setIsLoading(false);
        setIsFetchingNextPage(false);
      }
    };

    fetchData();
    // cleanup 불필요(AbortController 제거)
  }, [reportId, currentPage]);

  // 요청 완료 시, 대기중인 loadNextPageAsync resolve
  useEffect(() => {
    if (!isFetchingNextPage && !isLoading && !requestingRef.current) {
      if (waitersRef.current.length) {
        const list = [...waitersRef.current];
        waitersRef.current = [];
        list.forEach((resolve) => resolve());
      }
    }
  }, [isFetchingNextPage, isLoading]);

  const loadNextPage = useCallback(() => {
    if (!pageInfo) return;
    if (pageInfo.last) return;
    if (isFetchingNextPage || isLoading) return;
    if (requestingRef.current) return;
    setCurrentPage((prev) => prev + 1);
  }, [pageInfo, isFetchingNextPage, isLoading]);

  // 필요 시 await 가능한 버전
  const loadNextPageAsync = useCallback(async () => {
    if (!pageInfo) return false;
    if (pageInfo.last) return false;
    if (isFetchingNextPage || isLoading) return false;
    if (requestingRef.current) return false;

    setCurrentPage((prev) => prev + 1);
    await new Promise<void>((resolve) => {
      waitersRef.current.push(resolve);
    });
    return true;
  }, [pageInfo, isFetchingNextPage, isLoading]);

  const goToPage = useCallback(
    (page: number) => {
      if (!pageInfo) return;
      if (page === pageInfo.currentPage) return;
      if (page < 1 || page > pageInfo.totalPages) return;
      setCurrentPage(page);
    },
    [pageInfo]
  );

  const totalPages = pageInfo?.totalPages;

  return {
    data: scripts,
    isLoading,
    isFetchingNextPage,
    error,
    pageInfo,
    loadNextPage,
    loadNextPageAsync,
    goToPage,
    totalPages,
  };
}

export default useReportScript;
