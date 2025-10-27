import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
// import { shareReport } from '../../api/reportService';
import { useToastStore } from '../../store/useToastStore';

import ReportAnalysis from './ReportAnalysis';
import ReportContent from './ReportContent';
import ReportHeader from './ReportHeader';
import type { ReportData } from '../../types/report';

const ReportDetail = () => {
  const { meetingId } = useParams();

  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const addToast = useToastStore((state) => state.addToast);

  useEffect(() => {
    const fetchMockReport = () => {
      setLoading(true);
      setError(null);

      setTimeout(() => {
        try {
          // 더미 데이터
          const dummyData: ReportData = {
            title: '10월 20일 회의 기록',
            presenter: '존도',
            date: '2025.10.20 오전 10:42',
            duration: '10분 42초',
            screenShareImage: 'https://placehold.co/1600x900?text=Screen+Share',
            summary:
              '금일 회의는 이렇게 요약할 수 있겠습니다. 금일자 회의는 이렇게 요약할 수 있겠습니다.',
            videoUrl:
              'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            keywords: ['키워드1', '키워드2', '키워드3'],
            comments: [
              {
                time: '2:15',
                text: '발언자 B의 의견에 동의합니다. 다른 각도에서 볼 필요가 있겠네요.',
              },
              {
                time: '4:20',
                text: '이 데이터가 정확하다면, 우리가 예상했던 것과 다른 결과인데요?',
              },
              {
                time: '9:10',
                text: '회의 요약 감사합니다. 결정된 사항들을 잘 정리해야겠네요.',
              },
            ],
            transcript: [
              {
                speaker: '발언자 A',
                text: '첫 번째 주제에 대해 말씀드리겠습니다.',
                start_time: 15000,
                end_time: 35000,
              },
              {
                speaker: '발언자 B',
                text: '그 부분에 대한 제 생각은 조금 다릅니다.',
                start_time: 125000,
                end_time: 140000,
              },
              {
                speaker: '발언자 C',
                text: '데이터를 보면 명확하게 알 수 있습니다.',
                highlighted: true,
                start_time: 250000,
                end_time: 275000,
              },
              {
                speaker: '발언자 A',
                text: '다음 단계로 넘어가기 전에 확인해야 할 사항이 있습니다.',
                start_time: 380000,
                end_time: 400000,
              },
              {
                speaker: '발언자 B',
                text: '마무리 발언을 하고 회의를 마치겠습니다.',
                start_time: 510000,
                end_time: 535000,
              },
            ],
          };

          setReportData(dummyData);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }, 500);
    };

    fetchMockReport();
  }, [meetingId]);

  // --- 로딩 및 에러 UI ---
  if (loading) {
    return <div className='p-8'>로딩 중...</div>;
  }

  if (error) {
    return <div className='p-8 text-red-500'>에러: {error}</div>;
  }

  // 링크 공유 버튼 핸들러
  const handleShareClick = async () => {
    if (!meetingId) {
      addToast({ type: 'error', message: '미팅 ID를 찾을 수 없습니다.' });
      return;
    }
    if (isSharing) return;
    if (!navigator.clipboard) {
      addToast({
        type: 'error',
        message: '이 브라우저에서는 클립보드 복사를 지원하지 않습니다.',
      });
      return;
    }

    setIsSharing(true);
    try {
      // 추후 API 연동 예정
      // const response = await shareReport(meetingId);

      const mockApiCall = () =>
        new Promise<{ success: boolean; content: { shareUrl: string } }>(
          (resolve) => {
            setTimeout(() => {
              resolve({
                success: true,
                content: {
                  shareUrl: window.location.href,
                },
              });
            }, 500);
          }
        );

      const response = await mockApiCall();

      if (response.success && response.content) {
        await navigator.clipboard.writeText(response.content.shareUrl);
        addToast({
          message: '링크가 복사되었습니다.',
        });
      } else {
        addToast({
          type: 'error',
          message: '링크 공유에 실패했습니다.',
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err.message || '알 수 없는 오류가 발생했습니다.',
      });
    } finally {
      setIsSharing(false);
    }
  };

  if (loading) {
    return <div className='p-8'>로딩 중...</div>;
  }

  if (error) {
    return <div className='p-8 text-red-500'>에러: {error}</div>;
  }

  if (!reportData) {
    return <div className='p-8'>리포트 데이터를 찾을 수 없습니다.</div>;
  }

  return (
    <div className='flex-1 overflow-y-auto bg-gray-50 p-8'>
      <ReportHeader
        title={reportData.title}
        presenter={reportData.presenter}
        date={reportData.date}
        duration={reportData.duration}
        isSharing={isSharing}
        onShareClick={handleShareClick}
      />

      <div className='mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3'>
        {/* 미팅 콘텐츠 */}
        <ReportContent
          videoUrl={reportData.videoUrl}
          title={reportData.title}
          transcript={reportData.transcript}
        />

        {/* 미팅 분석 */}
        <ReportAnalysis
          keywords={reportData.keywords}
          summary={reportData.summary}
          comments={reportData.comments}
        />
      </div>
    </div>
  );
};

export default ReportDetail;
