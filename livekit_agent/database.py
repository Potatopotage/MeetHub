"""
SQLite 데이터베이스 스키마 및 관리
"""
import aiosqlite
import asyncio
import json
from datetime import datetime
from typing import List, Dict, Any, Optional
from functools import wraps
from enum import Enum
import logging

logger = logging.getLogger(__name__)

class DBOperation(Enum):
    READ = "read"
    WRITE = "write"

def db_operation(op_type: DBOperation):
    def decorator(func):
        @wraps(func)
        async def wrapper(self, *args, **kwargs):
            if op_type == DBOperation.WRITE:
                async with self.write_lock:
                    try:
                        result = await func(self, *args, **kwargs)
                        return result
                    except Exception as e:
                        logger.error(f"❌ DB Write Error in {func.__name__}: {e}")
                        raise
            else:
                try:
                    return await func(self, *args, **kwargs)
                except Exception as e:
                    logger.error(f"❌ DB Read Error in {func.__name__}: {e}")
                    raise
        return wrapper
    return decorator

class MeetingDatabase:
    """회의 데이터를 관리하는 SQLite 데이터베이스"""
    
    def __init__(self, db_path: str = "meeting.db"):
        self.db_path = db_path

        self.write_conn: Optional[aiosqlite.Connection] = None
        self.read_conn: Optional[aiosqlite.Connection] = None
        
        self.write_lock = asyncio.Lock()
    
    async def connect(self):
        """데이터베이스 연결 및 테이블 생성 (WAL 모드)"""
        # 1. 쓰기 전용 연결
        self.write_conn = await aiosqlite.connect(
            self.db_path,
            isolation_level=None  # autocommit 모드
        )
        self.write_conn.row_factory = aiosqlite.Row  # dict처럼 접근 가능
        
        # 2. WAL 모드 활성화 (읽기/쓰기 동시 가능)
        cursor = await self.write_conn.execute("PRAGMA journal_mode=WAL")
        result = await cursor.fetchone()
        if result[0] != "wal":
            logger.warning("⚠️ WAL mode not enabled, falling back to default")
        else:
            logger.info("✅ WAL mode enabled")

        await self.write_conn.execute("PRAGMA synchronous=NORMAL")  # 성능 향상
        
        # 3. 테이블 생성 (쓰기 연결로)
        await self._create_tables()

        # 4. 읽기 연결 (테이블 생성 후)
        try:
            self.read_conn = await aiosqlite.connect(
                f"file:{self.db_path}?mode=ro",
                uri=True
            )
            self.read_conn.row_factory = aiosqlite.Row
        except Exception as e:
            logger.error(f"❌ Failed to open read connection: {e}")
            # Fallback: 읽기도 write_conn 사용
            self.read_conn = self.write_conn
            logger.warning("⚠️ Using write connection for reads")
        
    
    async def close(self):
        """데이터베이스 연결 종료 - 강제 종료 방식"""
        logger.debug("Starting database close...")

        # 연결 객체 참조만 저장하고 None으로 설정
        write_conn = self.write_conn
        read_conn = self.read_conn

        self.write_conn = None
        self.read_conn = None

        # 백그라운드에서 정리 (블로킹하지 않음)
        async def cleanup_in_background():
            try:
                if write_conn:
                    try:
                        # WAL 체크포인트 시도 (타임아웃)
                        await asyncio.wait_for(
                            write_conn.execute("PRAGMA wal_checkpoint(TRUNCATE)"),
                            timeout=1.0
                        )
                        logger.debug("✅ WAL checkpoint completed")
                    except asyncio.TimeoutError:
                        logger.debug("WAL checkpoint timeout - skipping")
                    except Exception as e:
                        logger.debug(f"WAL checkpoint error: {e}")

                    # 연결 종료 시도 (타임아웃)
                    try:
                        await asyncio.wait_for(write_conn.close(), timeout=1.0)
                        logger.debug("✅ Write connection closed")
                    except asyncio.TimeoutError:
                        logger.debug("Write connection close timeout - forcing")
                    except Exception as e:
                        logger.debug(f"Write connection error: {e}")

                if read_conn and read_conn != write_conn:
                    try:
                        await asyncio.wait_for(read_conn.close(), timeout=0.5)
                        logger.debug("✅ Read connection closed")
                    except Exception as e:
                        logger.debug(f"Read connection error: {e}")

            except Exception as e:
                logger.debug(f"Background cleanup error: {e}")

        # 백그라운드 태스크 생성 (await 하지 않음 - fire and forget)
        asyncio.create_task(cleanup_in_background())

        # 즉시 리턴
        logger.info("Database close initiated (cleanup in background)")
        return
    
    @db_operation(DBOperation.WRITE)
    async def _create_tables(self):
        """테이블 생성"""
        await self.write_conn.execute("""
            CREATE TABLE IF NOT EXISTS transcripts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                room_id TEXT NOT NULL,
                segment_number INTEGER NOT NULL DEFAULT 1,
                speaker_id TEXT NOT NULL,
                speaker_name TEXT,
                text TEXT NOT NULL,
                start_time REAL NOT NULL,
                end_time REAL NOT NULL,
                recording_timestamp REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await self.write_conn.execute('''
            CREATE INDEX IF NOT EXISTS idx_transcripts_room_segment 
            ON transcripts(room_id, segment_number)
        ''')
        await self.write_conn.execute('''
            CREATE INDEX IF NOT EXISTS idx_transcripts_start_time
            ON transcripts(room_id, start_time)
        ''')
        await self.write_conn.execute("""
            CREATE TABLE IF NOT EXISTS summaries_5min (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                room_id TEXT NOT NULL,
                summary TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await self.write_conn.execute('''
            CREATE INDEX IF NOT EXISTS idx_summaries_room
            ON summaries_5min(room_id, created_at)
        ''')
    
    @db_operation(DBOperation.WRITE)
    async def add_transcript(
        self,
        room_id: str,
        speaker_id: str,
        speaker_name: str,
        text: str,
        start_time: float,
        end_time: float,
        recording_timestamp: Optional[float] = None,
        segment_number: int = 1
    ):
        """자막 추가"""
        await self.write_conn.execute('''
            INSERT INTO transcripts 
            (room_id, segment_number, speaker_id, speaker_name, text, start_time, end_time, recording_timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (room_id, segment_number, speaker_id, speaker_name, text, start_time, end_time, recording_timestamp))
    
    @db_operation(DBOperation.READ)
    async def get_transcripts_by_segment(self, room_id: str, segment_number: int):
        """특정 세그먼트의 자막 조회"""
        cursor = await self.read_conn.execute('''
            SELECT * FROM transcripts
            WHERE room_id = ? AND segment_number = ?
            ORDER BY recording_timestamp
        ''', (room_id, segment_number))
        rows = await cursor.fetchall()
        return [dict(row) for row in rows]
    
    @db_operation(DBOperation.READ)
    async def get_transcripts_since(self, room_id: str, since_time: float) -> List[Dict[str, Any]]:
        """특정 시간 이후의 자막 조회 (5분 요약용)"""
        cursor = await self.read_conn.execute("""
            SELECT speaker_id, speaker_name, text, start_time, end_time, recording_timestamp
            FROM transcripts
            WHERE room_id = ? AND start_time >= ?
            ORDER BY start_time ASC
        """, (room_id, since_time))
        
        rows = await cursor.fetchall()
        return [
            {
                "speaker_id": row["speaker_id"],
                "speaker_name": row["speaker_name"],
                "text": row["text"],
                "start_time": row["start_time"],
                "end_time": row["end_time"],
                "recording_timestamp": row["recording_timestamp"]
            }
            for row in rows
        ]
    
    @db_operation(DBOperation.WRITE)
    async def add_5min_summary(
        self,
        room_id: str,
        summary: str
    ):
        """5분 단위 요약 저장"""
        await self.write_conn.execute("""
            INSERT INTO summaries_5min
            (room_id, summary)
            VALUES (?, ?)
        """, (room_id, summary))
    
    @db_operation(DBOperation.READ)
    async def get_all_5min_summaries(self, room_id: str) -> List[Dict[str, Any]]:
        """모든 5분 단위 요약 조회"""
        cursor = await self.read_conn.execute("""
            SELECT summary
            FROM summaries_5min
            WHERE room_id = ?
            ORDER BY created_at ASC
        """, (room_id,))
        
        rows = await cursor.fetchall()
        return [
            {
                "summary": row["summary"]
            }
            for row in rows
        ]
    
    @db_operation(DBOperation.WRITE)
    async def delete_5min_summaries(self, room_id: str):
        """5분 단위 요약 삭제"""
        await self.write_conn.execute("""
            DELETE FROM summaries_5min WHERE room_id = ?
        """, (room_id,))

    @db_operation(DBOperation.READ)    
    async def get_all_transcripts(self, room_id: str) -> List[Dict[str, Any]]:
        """모든 자막 조회 (최종 전송용)"""
        cursor = await self.read_conn.execute("""
            SELECT segment_number, speaker_id, speaker_name, text, start_time, end_time, recording_timestamp
            FROM transcripts
            WHERE room_id = ?
            ORDER BY segment_number, start_time ASC
        """, (room_id,))
        
        rows = await cursor.fetchall()
        return [
            {
                "segment_number": row["segment_number"],
                "speaker_id": row["speaker_id"],
                "speaker_name": row["speaker_name"],
                "text": row["text"],
                "start_time": row["start_time"],
                "end_time": row["end_time"],
                "recording_timestamp": row["recording_timestamp"]
            }
            for row in rows
        ]
    
    @db_operation(DBOperation.READ)
    async def get_transcript_count(self, room_id: str) -> int:
        """자막 개수 조회 (읽기 작업 - 락 없음)"""
        cursor = await self.read_conn.execute("""
            SELECT COUNT(*) as count
            FROM transcripts
            WHERE room_id = ?
        """, (room_id,))
        row = await cursor.fetchone()
        return row["count"] if row else 0
    
    @db_operation(DBOperation.WRITE)
    async def delete_transcripts(self, room_id: str):
        """자막 삭제 (쓰기 작업 - 자동 락)"""
        await self.write_conn.execute("""
            DELETE FROM transcripts WHERE room_id = ?
        """, (room_id,))
    
    @db_operation(DBOperation.WRITE)
    async def cleanup_room_data(self, room_id: str):
        """회의 종료 시 모든 데이터 정리 (쓰기 작업 - 자동 락)"""
        await self.write_conn.execute("""
            DELETE FROM transcripts WHERE room_id = ?
        """, (room_id,))
        await self.write_conn.execute("""
            DELETE FROM summaries_5min WHERE room_id = ?
        """, (room_id,))