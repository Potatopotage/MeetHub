from dataclasses import dataclass
from typing import List, Optional


@dataclass
class SentenceSegment:
    """확정된 문장 정보"""
    text: str
    start_time: float
    end_time: float


@dataclass
class RecordingSegment:
    """녹화 세그먼트 정보"""
    segment_number: int
    start_timestamp: float
    end_timestamp: Optional[float] = None
    start_offset: float = 0.0  # 누적 오프셋
    egress_id: Optional[str] = None


class SpeechBuffer:
    """화자별 발언 버퍼"""
    
    def __init__(self, speaker_id: str, speaker_name: str):
        self.speaker_id = speaker_id
        self.speaker_name = speaker_name
        
        # 현재 쌓이고 있는 문장 (is_final=true가 될 때까지)
        self.current_sentence = ""
        self.current_start_time: Optional[float] = None
        self.current_end_time: Optional[float] = None
        
        # 확정된 문장들 (최대 4개)
        self.sentences: List[SentenceSegment] = []
        
        # 마지막 발언 시간
        self.last_speech_end_time: Optional[float] = None
    
    def update_current_sentence(self, text: str, start_time: float, end_time: float):
        """현재 문장 업데이트 (interim result)"""
        self.current_sentence = text
        if self.current_start_time is None:
            self.current_start_time = start_time
        self.current_end_time = end_time
    
    def finalize_current_sentence(self, text: str, end_time: float) -> bool:
        """현재 문장 확정 (is_final=true)
        
        Returns:
            bool: 새로운 문장으로 추가되었으면 True
        """
        if not text.strip():
            self.reset_current()
            return False
        
        # 시작 시간이 없으면 설정
        if self.current_start_time is None:
            self.current_start_time = end_time - 1.0  # 대략 1초 전으로 추정
        
        # 새로운 문장으로 추가
        self.sentences.append(SentenceSegment(
            text=text,
            start_time=self.current_start_time,
            end_time=end_time
        ))
        
        self.last_speech_end_time = end_time
        self.reset_current()
        return True
    
    def reset_current(self):
        """현재 문장 초기화"""
        self.current_sentence = ""
        self.current_start_time = None
        self.current_end_time = None
    
    def should_flush(self, max_sentences: int = 4) -> bool:
        """버퍼를 비워야 하는지 확인 (최대 문장 수 기준)"""
        return len(self.sentences) >= max_sentences
    
    def check_gap(self, new_start_time: float, gap_threshold: float = 3.0) -> bool:
        """새 발언과 이전 발언 사이의 간격 체크
        
        Returns:
            bool: gap이 크면 True (버퍼를 비워야 함)
        """
        if self.last_speech_end_time is None:
            return False
        
        gap = new_start_time - self.last_speech_end_time
        return gap >= gap_threshold
    
    def get_merged_transcript(self) -> tuple[str, float, float]:
        """버퍼의 모든 문장을 하나로 병합"""
        if not self.sentences:
            return "", 0.0, 0.0
        
        # 텍스트 병합
        merged_text = " ".join(seg.text for seg in self.sentences)
        
        # 시간 정보
        start_time = self.sentences[0].start_time
        end_time = self.sentences[-1].end_time
        
        return merged_text, start_time, end_time
    
    def clear(self):
        """버퍼 비우기"""
        self.sentences.clear()
        self.last_speech_end_time = None
        self.reset_current()
