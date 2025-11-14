import asyncio
import json
import logging
import sys

from livekit.agents import JobContext, WorkerOptions, cli

from agent import MeetingAgent
from config import AgentConfig

# 로깅 설정
logger = logging.getLogger(__name__)



async def entrypoint(ctx: JobContext):
    """Agent 진입점"""
    logger.info(f"🎯 Job received for room: {ctx.room.name}")
    
    # 설정 로드
    config = AgentConfig.from_env()
    
    # Metadata 파싱
    try:
        metadata_raw = ctx.job.metadata
        if isinstance(metadata_raw, str):
            metadata = json.loads(metadata_raw)
        else:
            metadata = metadata_raw
        
        room_id = metadata.get("room_id", ctx.room.name)
        host_id = metadata.get("host_id", 0)
        file_path = metadata.get("file_path", "")
        
        logger.info(f"📦 Room ID: {room_id}, Host ID: {host_id}")
    except Exception as e:
        logger.error(f"❌ Metadata parse error: {e}")
        return
    
    # Agent 생성 및 초기화
    agent = MeetingAgent(
        room_id=room_id,
        host_id=host_id,
        file_path=file_path,
        room=ctx.room,
        config=config
    )
    
    await agent.initialize()

    # 방 연결
    await ctx.connect()
    logger.info(f"✅ Connected to room: {room_id}")

    # 연결 후 초기 참가자 수 카운팅
    await agent.initialize_participant_count()

    try:
        await agent.wait_for_completion()
    except Exception as e:
        logger.error(f"❌ Agent error: {e}")
    finally:
        await agent.cleanup()
        ctx.shutdown(reason="meeting ended")


def main():
    """메인 실행"""
    # 설정 로드 및 검증
    config = AgentConfig.from_env()
    missing_vars = config.validate()
    
    if missing_vars:
        logger.error(f"❌ Missing env vars: {', '.join(missing_vars)}")
        sys.exit(1)
    
    worker_options = WorkerOptions(
        entrypoint_fnc=entrypoint,
        agent_name=config.agent_name,
        load_threshold=0.7,
    )
    
    logger.info("=" * 60)
    logger.info(f"🚀 Starting Recording Agent: {worker_options.agent_name}")
    logger.info(f"🌐 LiveKit URL: {config.livekit_url}")
    logger.info(f"📝 STT Model: {config.stt_model}")
    logger.info(f"🤖 LLM Model: {config.llm_model}")
    logger.info(f"⚙️  Max Buffer Sentences: {config.max_buffer_sentences}")
    logger.info(f"⏱️  Speech Gap Threshold: {config.speech_gap_threshold}s")
    logger.info("=" * 60)
    
    if len(sys.argv) == 1:
        sys.argv.append("dev")
    
    cli.run_app(worker_options)

if __name__ == "__main__":
    main()