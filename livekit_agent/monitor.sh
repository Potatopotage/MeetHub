#!/bin/bash

# LiveKit Agent 모니터링 스크립트
# 사용법: ./monitor.sh

set -e

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

CONTAINER_NAME="livekit-recording-agent"
DATA_DIR="./data"
LOGS_DIR="./logs"

# 헤더 출력
print_header() {
    clear
    echo -e "${BLUE}================================================${NC}"
    echo -e "${BLUE}       LiveKit Agent 모니터링 대시보드${NC}"
    echo -e "${BLUE}================================================${NC}"
    echo ""
    echo -e "업데이트 시간: $(date '+%Y-%m-%d %H:%M:%S')"
    echo ""
}

# 컨테이너 상태
check_container_status() {
    echo -e "${GREEN}[1] 컨테이너 상태${NC}"
    echo "----------------------------------------"
    
    if docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep -q $CONTAINER_NAME; then
        docker ps --format "table {{.Names}}\t{{.Status}}" | grep $CONTAINER_NAME
        echo -e "${GREEN}✓ 컨테이너 실행 중${NC}"
    else
        echo -e "${RED}✗ 컨테이너가 실행 중이지 않습니다${NC}"
    fi
    echo ""
}

# 리소스 사용량
check_resources() {
    echo -e "${GREEN}[2] 리소스 사용량${NC}"
    echo "----------------------------------------"
    
    if docker ps -q -f name=$CONTAINER_NAME > /dev/null 2>&1; then
        docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}" $CONTAINER_NAME
    else
        echo -e "${RED}컨테이너가 실행 중이지 않습니다${NC}"
    fi
    echo ""
}

# 헬스체크
check_health() {
    echo -e "${GREEN}[3] 헬스 체크${NC}"
    echo "----------------------------------------"
    
    CONTAINER_ID=$(docker ps -q -f name=$CONTAINER_NAME)
    if [ ! -z "$CONTAINER_ID" ]; then
        HEALTH_STATUS=$(docker inspect --format='{{.State.Health.Status}}' $CONTAINER_ID 2>/dev/null || echo "no healthcheck")
        
        if [ "$HEALTH_STATUS" == "healthy" ]; then
            echo -e "Health Status: ${GREEN}$HEALTH_STATUS${NC}"
        elif [ "$HEALTH_STATUS" == "unhealthy" ]; then
            echo -e "Health Status: ${RED}$HEALTH_STATUS${NC}"
        else
            echo -e "Health Status: ${YELLOW}$HEALTH_STATUS${NC}"
        fi
        
        # 최근 헬스체크 로그
        HEALTH_LOG=$(docker inspect --format='{{range .State.Health.Log}}{{.Output}}{{end}}' $CONTAINER_ID 2>/dev/null | tail -n 3)
        if [ ! -z "$HEALTH_LOG" ]; then
            echo "최근 헬스체크 로그:"
            echo "$HEALTH_LOG"
        fi
    else
        echo -e "${RED}컨테이너가 실행 중이지 않습니다${NC}"
    fi
    echo ""
}

# 디스크 사용량
check_disk_usage() {
    echo -e "${GREEN}[4] 디스크 사용량${NC}"
    echo "----------------------------------------"
    
    if [ -d "$DATA_DIR" ]; then
        DATA_SIZE=$(du -sh $DATA_DIR 2>/dev/null | cut -f1)
        echo "데이터 디렉토리: $DATA_SIZE"
    fi
    
    if [ -d "$LOGS_DIR" ]; then
        LOGS_SIZE=$(du -sh $LOGS_DIR 2>/dev/null | cut -f1)
        echo "로그 디렉토리: $LOGS_SIZE"
    fi
    
    echo ""
    echo "전체 디스크 사용량:"
    df -h / | tail -n 1
    echo ""
}

# 데이터베이스 정보
check_database() {
    echo -e "${GREEN}[5] 데이터베이스 정보${NC}"
    echo "----------------------------------------"
    
    DB_FILE="$DATA_DIR/meeting.db"
    if [ -f "$DB_FILE" ]; then
        DB_SIZE=$(du -h "$DB_FILE" | cut -f1)
        DB_MODIFIED=$(stat -c %y "$DB_FILE" | cut -d'.' -f1)
        echo "DB 파일 크기: $DB_SIZE"
        echo "마지막 수정: $DB_MODIFIED"
        
        # WAL 파일 확인
        if [ -f "$DB_FILE-wal" ]; then
            WAL_SIZE=$(du -h "$DB_FILE-wal" | cut -f1)
            echo "WAL 파일 크기: $WAL_SIZE"
        fi
    else
        echo -e "${YELLOW}데이터베이스 파일이 없습니다${NC}"
    fi
    echo ""
}

# 최근 로그 (에러만)
check_recent_errors() {
    echo -e "${GREEN}[6] 최근 에러 로그 (최근 10줄)${NC}"
    echo "----------------------------------------"
    
    CONTAINER_ID=$(docker ps -q -f name=$CONTAINER_NAME)
    if [ ! -z "$CONTAINER_ID" ]; then
        ERROR_LOGS=$(docker logs $CONTAINER_NAME 2>&1 | grep -i "error\|exception\|failed" | tail -n 10)
        if [ ! -z "$ERROR_LOGS" ]; then
            echo -e "${RED}$ERROR_LOGS${NC}"
        else
            echo -e "${GREEN}최근 에러 없음${NC}"
        fi
    else
        echo -e "${YELLOW}컨테이너가 실행 중이지 않습니다${NC}"
    fi
    echo ""
}

# 네트워크 연결
check_network() {
    echo -e "${GREEN}[7] 네트워크 연결${NC}"
    echo "----------------------------------------"
    
    CONTAINER_ID=$(docker ps -q -f name=$CONTAINER_NAME)
    if [ ! -z "$CONTAINER_ID" ]; then
        # 컨테이너 네트워크 정보
        NETWORK_INFO=$(docker inspect --format='{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' $CONTAINER_ID)
        echo "Container IP: $NETWORK_INFO"
        
        # 포트 매핑
        PORTS=$(docker port $CONTAINER_NAME 2>/dev/null || echo "포트 매핑 없음")
        echo "포트: $PORTS"
    else
        echo -e "${YELLOW}컨테이너가 실행 중이지 않습니다${NC}"
    fi
    echo ""
}

# 시스템 리소스
check_system_resources() {
    echo -e "${GREEN}[8] 시스템 전체 리소스${NC}"
    echo "----------------------------------------"
    
    # CPU
    CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1"%"}')
    echo "CPU 사용률: $CPU_USAGE"
    
    # 메모리
    MEM_INFO=$(free -h | grep Mem)
    echo "메모리: $MEM_INFO"
    
    # 로드 평균
    LOAD_AVG=$(uptime | awk -F'load average:' '{print $2}')
    echo "부하 평균:$LOAD_AVG"
    echo ""
}

# 메인 모니터링 루프
main() {
    if [ "${1:-}" == "--once" ]; then
        # 한 번만 실행
        print_header
        check_container_status
        check_resources
        check_health
        check_disk_usage
        check_database
        check_recent_errors
        check_network
        check_system_resources
    else
        # 계속 실행 (30초 간격)
        while true; do
            print_header
            check_container_status
            check_resources
            check_health
            check_disk_usage
            check_database
            check_recent_errors
            check_network
            check_system_resources
            
            echo -e "${BLUE}다음 업데이트까지 30초... (Ctrl+C로 종료)${NC}"
            sleep 30
        done
    fi
}

# 실행
main "$@"
