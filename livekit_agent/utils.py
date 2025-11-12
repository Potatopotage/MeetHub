import logging
from datetime import datetime

logger = logging.getLogger(__name__)


def setup_logging(level=logging.INFO):
    """로깅 설정"""
    logging.basicConfig(
        level=level,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )


def format_duration(seconds: float) -> str:
    """초를 MM:SS 형식으로 변환"""
    minutes = int(seconds // 60)
    secs = int(seconds % 60)
    return f"{minutes:02d}:{secs:02d}"


def get_timestamp_iso() -> str:
    """현재 시간을 ISO 형식으로 반환"""
    return datetime.now().isoformat()