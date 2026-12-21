import { useCallback, useState } from 'react';
import { INTRO_STORAGE_KEY, IntroContext } from '../../hooks/introContext.js';
import {
  safeSessionGet,
  safeSessionRemove,
  safeSessionSet,
} from '../../utils/storage.js';

/*
 * Context prepared for Phase 3 (Interactive Introduction).
 * In Phase 2, intro stays inactive (enabled = false) and no Replay button is rendered.
 */
export function IntroProvider({
  children,
  enabled = false,
  shouldShowOnInitialPath = false,
}) {
  const [isIntroVisible, setIsIntroVisible] = useState(() => {
    if (!enabled || !shouldShowOnInitialPath) return false;
    return safeSessionGet(INTRO_STORAGE_KEY) !== 'true';
  });

  const enterSite = useCallback(() => {
    safeSessionSet(INTRO_STORAGE_KEY, 'true');
    setIsIntroVisible(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const replayIntro = useCallback(() => {
    if (!enabled) return;
    safeSessionRemove(INTRO_STORAGE_KEY);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setIsIntroVisible(true);
  }, [enabled]);

  return (
    <IntroContext.Provider value={{ isIntroVisible, enterSite, replayIntro }}>
      {children}
    </IntroContext.Provider>
  );
}
