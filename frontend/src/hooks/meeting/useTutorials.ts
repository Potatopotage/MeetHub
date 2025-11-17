import { useState, useEffect } from 'react';

function hasTutorialCompleted(role: 'host' | 'guest') {
  const now = Date.now();
  if (role === 'host') {
    // 호스트 튜토리얼 만료 여부만 확인 (호스트는 포함된 게스트 단계를 이미 봤다고 가정)
    const hostData = localStorage.getItem('meeting-tutorial-host');
    return hostData && JSON.parse(hostData).expiredAt > now;
  } else {
    // 게스트는 게스트 만료 여부만 확인
    const guestData = localStorage.getItem('meeting-tutorial-guest');
    return guestData && JSON.parse(guestData).expiredAt > now;
  }
}

export function useTutorialModal(role: 'host' | 'guest', ttlMs = 86400000) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!hasTutorialCompleted(role)) setOpen(true);
  }, [role]);

  function completeTutorial() {
    const now = Date.now();
    if (role === 'host') {
      localStorage.setItem(
        'meeting-tutorial-host',
        JSON.stringify({ expiredAt: now + ttlMs })
      );
      localStorage.setItem(
        'meeting-tutorial-guest',
        JSON.stringify({ expiredAt: now + ttlMs })
      );
    } else {
      localStorage.setItem(
        'meeting-tutorial-guest',
        JSON.stringify({ expiredAt: now + ttlMs })
      );
    }
    setOpen(false);
  }

  function skipTutorial() {
    completeTutorial();
  }

  return { open, setOpen, completeTutorial, skipTutorial };
}
