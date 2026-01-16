import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Cortex',
    description: 'AI-powered browser assistant - Summarize, Explain, Translate, and more',
    version: '1.0.0',
    permissions: ['activeTab', 'storage'],
    commands: {
      'open-cortex': {
        suggested_key: {
          default: 'Ctrl+Shift+K',
          mac: 'Command+Shift+K',
        },
        description: 'Open Cortex AI assistant',
      },
    },
  },
});
