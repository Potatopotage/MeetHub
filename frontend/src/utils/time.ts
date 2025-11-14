/**
 * 밀리초(ms)를 'M:SS' 형식의 문자열로 변환
 * @param milliseconds - 변환할 밀리초
 * @returns 'M:SS' 형식의 시간 문자열
 */
export const formatMsToTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

interface FormattedDateProps {
  dateString: string;
}

/**
 * 날짜 문자열을 한국어 'YYYY. MM. DD.' 형식의 문자열로 변환
 * * @param dateString - 변환할 날짜 문자열 (예: '2025-11-07T12:44:02')
 * @returns 'YYYY. MM. DD.' 형식의 날짜 문자열 (예: '2025. 11. 13.')
 */
// ⬇️ 수정: 함수 인자에 Props 인터페이스를 적용합니다.
export const FormattedDate = ({ dateString }: FormattedDateProps) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

// 채팅 시간 변환 함수
export const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString('ko-KR', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};
