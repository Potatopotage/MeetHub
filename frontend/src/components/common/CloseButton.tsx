import { type CloseButtonProps } from '../../types/closebutton';

function CloseButton({
  onClick,
  className = '',
  title = '닫기',
  color = 'rgb(156, 163, 175)',
  sizePx = 24,
}: CloseButtonProps) {
  return (
    <button
      type='button'
      aria-label={title}
      title={title}
      onClick={onClick}
      className={`flex items-center justify-center hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-meethub-blue ${className}`}
      style={{ color, fontSize: `${sizePx}px`, lineHeight: 1 }}
    >
      ×
    </button>
  );
}

export default CloseButton;



