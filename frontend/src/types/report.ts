// 리포트 링크 공유 타입
export interface ShareContent {
  shareUrl: string;
}

// 댓글 타입
export interface Comment {
  time: string;
  text: string;
}

// 회의 내용 타입
export interface TranscriptItem {
  speaker: string;
  text: string;
  highlighted?: boolean;
  start_time: number;
  end_time: number;
}

// 리포트 상세 데이터 전체 타입
export interface ReportData {
  title: string;
  presenter: string;
  date: string;
  duration: string;
  screenShareImage: string;
  summary: string;
  videoUrl: string;
  keywords: string[];
  comments: Comment[];
  transcript: TranscriptItem[];
}
