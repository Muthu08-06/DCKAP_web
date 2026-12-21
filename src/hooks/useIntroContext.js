import { useContext } from 'react';
import { IntroContext } from './introContext.js';

export function useIntroContext() {
  const ctx = useContext(IntroContext);
  if (!ctx) {
    throw new Error('useIntroContext must be used inside <IntroProvider>.');
  }
  return ctx;
}
