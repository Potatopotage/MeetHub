# Python 3.11 slim 이미지 사용
FROM python:3.11-slim

# 작업 디렉토리 설정
WORKDIR /app

# 시스템 패키지 업데이트 및 필수 도구 설치
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    make \
    libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

# Python 의존성 복사 및 설치
COPY requirement.txt .
RUN pip install --no-cache-dir -r requirement.txt

# 애플리케이션 코드 복사
COPY . .

# SQLite DB 디렉토리 생성
RUN mkdir -p /app/data

# 비root 사용자 생성 및 권한 설정
RUN useradd -m -u 1000 agent && \
    chown -R agent:agent /app

# 비root 사용자로 전환
USER agent

# 헬스체크 (optional - LiveKit Agent는 자체 health check를 가지고 있음)
# HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
#   CMD python -c "import sys; sys.exit(0)"

# 애플리케이션 실행
CMD ["python", "main.py", "start"]
