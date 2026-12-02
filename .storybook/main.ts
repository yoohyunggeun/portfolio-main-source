import type { StorybookConfig } from '@storybook/nextjs-vite';
const config: StorybookConfig = {
  core: { disableTelemetry: true },
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/nextjs-vite',
  staticDirs: ['../public'],
};
export default config;
