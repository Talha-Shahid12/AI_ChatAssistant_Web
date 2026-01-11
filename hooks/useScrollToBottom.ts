
import { useEffect, RefObject } from 'react';

export const useScrollToBottom = (ref: RefObject<HTMLElement>, dependency: any) => {
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [dependency]);
};
