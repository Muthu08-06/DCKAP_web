import { useEffect } from 'react';
import { siteConfig } from '../data/siteConfig.js';

export function useDocumentTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | ${siteConfig.siteName}` : siteConfig.siteName;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
