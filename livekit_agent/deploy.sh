#!/bin/bash

# LiveKit Agent 배포 자동화 스크립트
# 사용법: ./deploy.sh [start|stop|restart|update|logs|status]

set -e

COMPOSE_FILE="docker-compose.yml"
SERVICE_NAME="livekit-agent"

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 로그 함수
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 환경 체크
check_requirements() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker가 설치되어 있지 않습니다."
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose가 설치되어 있지 않습니다."
        exit 1
    fi

    if [ ! -f ".env" ]; then
        log_error ".env 파일이 없습니다. .env.example을 참고하여 생성하세요."
        exit 1
    fi
}

# 컨테이너 시작
start() {
    log_info "컨테이너를 시작합니다..."
    docker-compose up -d
    log_info "컨테이너가 시작되었습니다."
    sleep 3
    status
}

# 컨테이너 중지
stop() {
    log_info "컨테이너를 중지합니다..."
    docker-compose stop
    log_info "컨테이너가 중지되었습니다."
}

# 컨테이너 재시작
restart() {
    log_info "컨테이너를 재시작합니다..."
    docker-compose restart
    log_info "컨테이너가 재시작되었습니다."
    sleep 3
    status
}

# 코드 업데이트 및 재배포
update() {
    log_info "코드를 업데이트하고 재배포합니다..."
    
    # Git pull (Git 사용시)
    if [ -d ".git" ]; then
        log_info "Git에서 최신 코드를 가져옵니다..."
        git pull
    fi
    
    # 이미지 재빌드 및 재시작
    log_info "Docker 이미지를 재빌드합니다..."
    docker-compose up -d --build
    
    log_info "업데이트가 완료되었습니다."
    sleep 3
    status
}

# 로그 확인
logs() {
    log_info "로그를 표시합니다... (Ctrl+C로 종료)"
    docker-compose logs -f --tail=100
}

# 상태 확인
status() {
    log_info "컨테이너 상태를 확인합니다..."
    echo ""
    docker-compose ps
    echo ""
    
    # 헬스 체크
    CONTAINER_ID=$(docker-compose ps -q $SERVICE_NAME)
    if [ ! -z "$CONTAINER_ID" ]; then
        HEALTH_STATUS=$(docker inspect --format='{{.State.Health.Status}}' $CONTAINER_ID 2>/dev/null || echo "no healthcheck")
        log_info "Health Status: $HEALTH_STATUS"
    fi
    
    echo ""
    log_info "리소스 사용량:"
    docker stats --no-stream $CONTAINER_ID 2>/dev/null || log_warn "컨테이너가 실행 중이지 않습니다."
}

# 데이터베이스 백업
backup() {
    log_info "데이터베이스를 백업합니다..."
    BACKUP_DIR="data/backups"
    mkdir -p $BACKUP_DIR
    
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    BACKUP_FILE="$BACKUP_DIR/meeting.db.backup.$TIMESTAMP"
    
    if [ -f "data/meeting.db" ]; then
        cp data/meeting.db $BACKUP_FILE
        log_info "백업 완료: $BACKUP_FILE"
        
        # 7일 이전 백업 파일 삭제
        find $BACKUP_DIR -name "*.backup.*" -mtime +7 -delete
        log_info "7일 이전 백업 파일을 정리했습니다."
    else
        log_warn "백업할 데이터베이스 파일이 없습니다."
    fi
}

# 클린업
cleanup() {
    log_warn "컨테이너를 중지하고 삭제합니다. (데이터는 유지됨)"
    read -p "계속하시겠습니까? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker-compose down
        log_info "클린업이 완료되었습니다."
    else
        log_info "취소되었습니다."
    fi
}

# 사용법 출력
usage() {
    echo "사용법: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  start    - 컨테이너 시작"
    echo "  stop     - 컨테이너 중지"
    echo "  restart  - 컨테이너 재시작"
    echo "  update   - 코드 업데이트 및 재배포"
    echo "  logs     - 로그 확인"
    echo "  status   - 상태 확인"
    echo "  backup   - 데이터베이스 백업"
    echo "  cleanup  - 컨테이너 삭제 (데이터 유지)"
    echo ""
}

# 메인 로직
main() {
    check_requirements
    
    case "${1:-}" in
        start)
            start
            ;;
        stop)
            stop
            ;;
        restart)
            restart
            ;;
        update)
            update
            ;;
        logs)
            logs
            ;;
        status)
            status
            ;;
        backup)
            backup
            ;;
        cleanup)
            cleanup
            ;;
        *)
            usage
            exit 1
            ;;
    esac
}

main "$@"
