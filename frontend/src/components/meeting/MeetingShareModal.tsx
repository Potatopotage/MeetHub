import { X } from "lucide-react";
import { useToast } from '../../hooks/common/useToast';

// 타입 => 여쭤보고 나중에 옮기기
interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  urlToShare: string;
  onCopySuccess?: () => void;
}

function MeetingShareModal({ open, onClose, urlToShare }: ShareModalProps) {
  // 토스트 상태 관리  
  const { showSuccess } = useToast();
  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50">
      <div className="relative w-[90vw] max-w-md bg-white rounded-lg p-6 flex flex-col items-center shadow-lg">
      {/* 모달창 header 부분 */}
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          aria-label="닫기"
        >
          <X size={24}/>
        </button>
      {/* 모달창 body */}
        {/* URL 복사 영역 */}
        <div className="w-full flex flex-col items-center">
          <span className="text-gray-600 text-sm mb-1">URL복사</span>
          <div className="flex w-full mt-1">
            <input
              className="flex-1 border rounded-l px-2 py-1 text-xs"
              value={urlToShare}
              readOnly
            />
            <button
              className="bg-gray-200 hover:bg-gray-300 rounded-r px-3 text-sm"
              onClick={() => {
                navigator.clipboard.writeText(urlToShare);
                showSuccess("URL이 복사되었습니다!")
              }}
            >
              복사
            </button>
          </div>
          <span className="text-xs text-gray-400 mt-1">
            URL을 길게 누르면 복사할 수 있습니다.
          </span>
        </div>
      </div>
    </div>
  );
}
export default MeetingShareModal;