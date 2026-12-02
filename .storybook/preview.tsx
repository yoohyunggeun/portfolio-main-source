import React, { useEffect } from 'react';
import type { Preview } from '@storybook/nextjs-vite';
import '../src/app/globals.css';
import '../src/app/ui-v33.css';
function Surface({ children, theme }: { children: React.ReactNode; theme: string }) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.dispatchEvent(new Event('portfolio-theme-change'));
  }, [theme]);
  return <div className="site-wrap" style={{ padding: 24, minHeight: 320 }}>{children}</div>;
}
const preview: Preview = {
  globalTypes: { theme: { description: '테마', toolbar: { icon: 'paintbrush', items: ['black', 'white'] } } },
  initialGlobals: { theme: 'black' },
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true }, a11y: { test: 'error' } },
  decorators: [(Story, context) => <Surface theme={context.globals.theme}><Story /></Surface>],
};
export default preview;
