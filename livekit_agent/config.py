import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


@dataclass
class AgentConfig:
    """에이전트 설정"""
    
    # LiveKit 설정
    livekit_url: str
    livekit_api_key: str
    livekit_api_secret: str
    
    # API Keys
    openai_api_key: str
    deepgram_api_key: str

    llm_base_url: str
    
    # Spring Backend
    spring_base_url: str
    
    # Agent 설정
    agent_name: str
    
    # STT 설정
    stt_model: str
    stt_language: str
    
    # 버퍼링 설정
    speech_gap_threshold: float
    max_buffer_sentences: int
    
    # 요약 설정
    summary_interval: int  # 5분 = 300초
    llm_model: str
    
    #S3 설정
    s3_access_key: str
    s3_secret_key: str
    s3_region: str
    s3_bucket: str
    
    @classmethod
    def from_env(cls) -> "AgentConfig":
        """환경변수로부터 설정 로드"""
        return cls(
            livekit_url=os.getenv("LIVEKIT_URL", ""),
            livekit_api_key=os.getenv("LIVEKIT_API_KEY", ""),
            livekit_api_secret=os.getenv("LIVEKIT_API_SECRET", ""),
            openai_api_key=os.getenv("OPENAI_API_KEY", ""),
            llm_base_url=os.getenv("LLM_BASE_URL",""),
            deepgram_api_key=os.getenv("DEEPGRAM_API_KEY", ""),
            spring_base_url=os.getenv("SPRING_BASE_URL", "http://localhost:8088"),
            agent_name=os.getenv("AGENT_NAME", "recording-agent"),
            stt_model=os.getenv("STT_MODEL", "nova-3"),
            stt_language=os.getenv("STT_LANGUAGE", "ko"),
            speech_gap_threshold=float(os.getenv("SPEECH_GAP_THRESHOLD", "3.0")),
            max_buffer_sentences=int(os.getenv("MAX_BUFFER_SENTENCES", "4")),
            summary_interval=int(os.getenv("SUMMARY_INTERVAL", "300")),
            llm_model=os.getenv("LLM_MODEL", "gpt-4o-mini"),
            s3_access_key=os.getenv("AWS_S3_ACCESS_KEY",""),
            s3_secret_key=os.getenv("AWS_S3_SECRET_KEY",""),
            s3_region=os.getenv("AWS_S3_REGION",""),
            s3_bucket=os.getenv("AWS_S3_BUCKET",""),
        )
    
    def validate(self) -> list[str]:
        """필수 설정 검증"""
        missing = []
        
        if not self.livekit_url:
            missing.append("LIVEKIT_URL")
        if not self.livekit_api_key:
            missing.append("LIVEKIT_API_KEY")
        if not self.livekit_api_secret:
            missing.append("LIVEKIT_API_SECRET")
        if not self.openai_api_key:
            missing.append("OPENAI_API_KEY")
        if not self.deepgram_api_key:
            missing.append("DEEPGRAM_API_KEY")
        
        return missing