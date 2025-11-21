import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useDataChannel } from '@livekit/components-react';
import type { Layout } from 'react-grid-layout';

interface LayoutRequestMessage {
  type: 'request' | 'response';
  layout?: any[];
}

const DEFAULT_LAYOUT = [
  { i: 'share-0', x: 0, y: 0, w: 12, h: 10, maxW: 20, maxH: 10 },
  { i: 'cam1', x: 12, y: 0, w: 8, h: 5, maxW: 20, maxH: 10 },
  { i: 'cam2', x: 12, y: 5, w: 8, h: 5, maxW: 20, maxH: 10 },
];

export const useStageLayout = (
  activeItems: string[],
  isHost: boolean,
  isEditMode: boolean,
  containerHeight: number,
  rowHeight: number
) => {
  const [layout, setLayout] = useState<any[]>([]);
  const requestSentRef = useRef(false);

  const { send: sendLayoutData } = useDataChannel('stage-layout', (msg) => {
    if (!msg.payload) return;

    try {
      const decoder = new TextDecoder();
      const jsonString = decoder.decode(msg.payload as Uint8Array);
      const message: LayoutRequestMessage = JSON.parse(jsonString);

      if (isHost && message.type === 'request') {
        broadcastLayout(layout);
      }

      if (!isHost && message.type === 'response' && message.layout) {
        setLayout(message.layout);
      }
    } catch (error) {
      console.error('❌ [DataChannel] 파싱 실패:', error);
    }
  });

  const broadcastLayout = useCallback(
    (newLayout: any[]) => {
      if (!isHost || !sendLayoutData) return;

      const message: LayoutRequestMessage = {
        type: 'response',
        layout: newLayout,
      };
      const jsonString = JSON.stringify(message);

      try {
        const encoder = new TextEncoder();
        sendLayoutData(encoder.encode(jsonString), { reliable: true });
      } catch (error) {
        console.error('❌ [Broadcast] 전송 실패:', error);
      }
    },
    [isHost, sendLayoutData]
  );

  useEffect(() => {
    if (isHost || requestSentRef.current) {
      return;
    }

    requestSentRef.current = true;

    const timeoutId = setTimeout(() => {
      if (!sendLayoutData) {
        requestSentRef.current = false;
        return;
      }

      const requestMessage: LayoutRequestMessage = {
        type: 'request',
      };
      const jsonString = JSON.stringify(requestMessage);

      try {
        const encoder = new TextEncoder();
        sendLayoutData(encoder.encode(jsonString), { reliable: true });
      } catch (error) {
        console.error('❌ [Request] 요청 실패:', error);
        requestSentRef.current = false;
      }
    }, 2500);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    setLayout((prevLayout) => {
      const activeLayout = prevLayout.filter((item) =>
        activeItems.includes(item.i)
      );

      const missingItems = activeItems.filter(
        (itemId) => !activeLayout.find((l) => l.i === itemId)
      );

      if (
        missingItems.length === 0 &&
        activeLayout.length === prevLayout.length
      ) {
        return prevLayout;
      }

      // 1. 현재 활성화된 화면 공유 항목의 수 계산
      // const currentShareCount = activeItems.filter((item) =>
      //   item.startsWith('share-')
      // ).length;

      // 2. 누락된 항목에 대한 초기 레이아웃 생성
      const itemsToAdd = missingItems
        .map((itemId) => {
          let defaultItem;

          if (itemId.startsWith('cam')) {
            defaultItem = DEFAULT_LAYOUT.find((dl) => dl.i === itemId);
          } else if (itemId.startsWith('share-')) {
            // 'share-0'의 제약조건과 높이를 가져옴 (h=10)
            const baseItem = DEFAULT_LAYOUT.find((dl) => dl.i === 'share-0');
            if (baseItem) {
              const index = parseInt(itemId.split('-')[1], 10);

              // 12칸을 분할하여 초기 배치
              const w = baseItem.w;
              const h = baseItem.h; // 높이는 그대로 10
              const x = baseItem.x + index;
              const y = baseItem.y;

              // 단일 'share'가 12칸을 다 차지하도록 예외 처리 (Optional)
              // if (currentShareCount === 1 && index === 0) { w = 12; x = 0; }

              defaultItem = {
                ...baseItem,
                x,
                y,
                w,
                h,
                i: itemId,
              };
            }
          }
          return defaultItem ? { ...defaultItem } : undefined;
        })
        .filter(
          (item): item is (typeof DEFAULT_LAYOUT)[0] => item !== undefined
        );

      const newLayout = [...activeLayout, ...itemsToAdd];
      // 4. 호스트이고 레이아웃이 변경된 경우 브로드캐스트
      if (
        isHost &&
        (itemsToAdd.length > 0 || activeLayout.length !== prevLayout.length)
      ) {
        setTimeout(() => {
          broadcastLayout(newLayout);
        }, 50);
      }

      return newLayout;
    });
  }, [activeItems, isHost, broadcastLayout]);

  // ✅ 수정: 제약조건을 유지하면서 레이아웃 업데이트 (DEFAULT_LAYOUT의 기본 제약조건 사용)
  const preserveConstraints = useCallback((newLayout: any[]) => {
    return newLayout.map((item) => {
      let defaultItem;

      if (item.i.startsWith('cam')) {
        defaultItem = DEFAULT_LAYOUT.find((dl) => dl.i === item.i);
      } else if (item.i.startsWith('share-')) {
        // 모든 share-* 항목은 'share-0'의 maxW, maxH 제약조건을 사용
        defaultItem = DEFAULT_LAYOUT.find((dl) => dl.i === 'share-0');
      }

      if (!defaultItem) return item;

      // DEFAULT_LAYOUT의 제약조건을 항상 유지
      return {
        ...item,
        maxW: defaultItem.maxW,
        maxH: defaultItem.maxH,
      };
    });
  }, []);

  const onDragStop = useCallback(
    (newLayout: any[], oldItem: any, newItem: any) => {
      if (!isHost || !isEditMode) return;

      if (oldItem.x !== newItem.x || oldItem.y !== newItem.y) {
        const constrainedLayout = preserveConstraints(newLayout);
        setLayout(constrainedLayout);
        broadcastLayout(constrainedLayout);
      }
    },
    [isHost, isEditMode, broadcastLayout, preserveConstraints]
  );
  const onResize = useCallback(
    (
      _layout: Layout[],
      _oldItem: Layout,
      newItem: Layout,
      placeholder: Layout
    ) => {
      const maxWidth = 20; // cols 값과 동일
      const maxHeight = Math.floor(containerHeight / rowHeight);

      // 컨테이너 경계를 벗어나는지 체크
      if (newItem.x + newItem.w > maxWidth) {
        newItem.w = maxWidth - newItem.x;
        placeholder.w = newItem.w;
      }

      if (newItem.y + newItem.h > maxHeight) {
        newItem.h = maxHeight - newItem.y;
        placeholder.h = newItem.h;
      }
    },
    [containerHeight, rowHeight]
  );

  const onResizeStop = useCallback(
    (newLayout: any[], oldItem: any, newItem: any) => {
      if (!isHost || !isEditMode) return;

      if (oldItem.w !== newItem.w || oldItem.h !== newItem.h) {
        const constrainedLayout = preserveConstraints(newLayout);
        setLayout(constrainedLayout);
        broadcastLayout(constrainedLayout);
      }
    },
    [isHost, isEditMode, broadcastLayout, preserveConstraints]
  );

  const bringToFront = useCallback(
    (itemId: string) => {
      if (!isHost) return;

      setLayout((prevLayout) => {
        const itemIndex = prevLayout.findIndex((item) => item.i === itemId);
        if (itemIndex === -1 || itemIndex === prevLayout.length - 1) {
          return prevLayout;
        }

        const newLayout = [...prevLayout];
        const movedItem = newLayout[itemIndex];
        const updatedLayout = [
          ...newLayout.slice(0, itemIndex),
          ...newLayout.slice(itemIndex + 1),
          movedItem,
        ];

        setTimeout(() => {
          broadcastLayout(updatedLayout);
        }, 0);

        return updatedLayout;
      });
    },
    [isHost, broadcastLayout]
  );

  const sendToBack = useCallback(
    (itemId: string) => {
      if (!isHost) return;

      setLayout((prevLayout) => {
        const itemIndex = prevLayout.findIndex((item) => item.i === itemId);
        if (itemIndex === -1 || itemIndex === 0) {
          return prevLayout;
        }

        const newLayout = [...prevLayout];
        const movedItem = newLayout[itemIndex];
        const updatedLayout = [
          movedItem,
          ...newLayout.slice(0, itemIndex),
          ...newLayout.slice(itemIndex + 1),
        ];

        setTimeout(() => {
          broadcastLayout(updatedLayout);
        }, 0);

        return updatedLayout;
      });
    },
    [isHost, broadcastLayout]
  );

  const bringForward = useCallback(
    (itemId: string) => {
      if (!isHost) return;

      setLayout((prevLayout) => {
        const itemIndex = prevLayout.findIndex((item) => item.i === itemId);
        if (itemIndex === -1 || itemIndex === prevLayout.length - 1) {
          return prevLayout;
        }

        const newLayout = [...prevLayout];
        const temp = newLayout[itemIndex];
        newLayout[itemIndex] = newLayout[itemIndex + 1];
        newLayout[itemIndex + 1] = temp;

        setTimeout(() => {
          broadcastLayout(newLayout);
        }, 0);

        return newLayout;
      });
    },
    [isHost, broadcastLayout]
  );

  const sendBackward = useCallback(
    (itemId: string) => {
      if (!isHost) return;

      setLayout((prevLayout) => {
        const itemIndex = prevLayout.findIndex((item) => item.i === itemId);
        if (itemIndex === -1 || itemIndex === 0) {
          return prevLayout;
        }

        const newLayout = [...prevLayout];
        const temp = newLayout[itemIndex];
        newLayout[itemIndex] = newLayout[itemIndex - 1];
        newLayout[itemIndex - 1] = temp;

        setTimeout(() => {
          broadcastLayout(newLayout);
        }, 0);

        return newLayout;
      });
    },
    [isHost, broadcastLayout]
  );

  // ✅ 수정: 리셋 시에도 activeItems에 따라 동적으로 레이아웃 구성
  const resetLayout = useCallback(() => {
    if (!isHost) return;

    const resetLayout = activeItems
      .map((itemId) => {
        let defaultItem;
        if (itemId.startsWith('cam')) {
          defaultItem = DEFAULT_LAYOUT.find((dl) => dl.i === itemId);
        } else if (itemId.startsWith('share-')) {
          // 'share-0'의 레이아웃을 사용하되, 고유 ID로 설정
          defaultItem = DEFAULT_LAYOUT.find((dl) => dl.i === 'share-0');
          if (defaultItem) {
            defaultItem = { ...defaultItem, i: itemId };
          }
        }
        // ✅ 수정: 전체 객체를 복사하여 모든 제약조건 포함
        return defaultItem ? { ...defaultItem } : undefined;
      })
      .filter((item): item is (typeof DEFAULT_LAYOUT)[0] => item !== undefined);

    setLayout(resetLayout);
    broadcastLayout(resetLayout);
  }, [isHost, activeItems, broadcastLayout]);

  const filteredLayout = useMemo(() => {
    return layout.filter((item) => activeItems.includes(item.i));
  }, [layout, activeItems]);

  return {
    layout,
    filteredLayout,
    onDragStop,
    onResize,
    onResizeStop,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    resetLayout,
  };
};
