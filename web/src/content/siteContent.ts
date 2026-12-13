import { useEffect, useState } from 'react';
import defaults from './defaults.json';

export const defaultContent = defaults;
export type SiteContent = typeof defaults;
export const contentEndpoint = '/.netlify/functions/site-content';

export async function loadSiteContent(signal?: AbortSignal): Promise<SiteContent> {
  const response = await fetch(contentEndpoint, { cache: 'no-store', signal });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Could not load website content.');
  if (!result.content || typeof result.content !== 'object') throw new Error('Invalid website content.');
  return { ...defaultContent, ...result.content };
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  useEffect(() => {
    const controller = new AbortController();
    loadSiteContent(controller.signal).then(setContent).catch(() => { /* Render bundled defaults if the service is unavailable. */ });
    return () => controller.abort();
  }, []);
  return content;
}
