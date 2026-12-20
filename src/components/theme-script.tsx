'use client';

import { useServerInsertedHTML } from 'next/navigation';

// Applies the saved theme before the first paint so there is no flash.
const themeScript = `(function(){try{var t=localStorage.getItem('paalam-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}})()`;

/**
 * Written into the server HTML only. Rendering nothing on the client keeps
 * React from re-creating a script tag when the language (and so the root
 * layout) changes.
 */
export function ThemeScript() {
  useServerInsertedHTML(() => <script dangerouslySetInnerHTML={{ __html: themeScript }} />);
  return null;
}
