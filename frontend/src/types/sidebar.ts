// 사이드바 타입 정의 
export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  headerHeight?: number;
  overlayMode?: boolean;
  onToggle?: () => void;
}