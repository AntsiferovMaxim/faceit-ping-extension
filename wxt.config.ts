import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-solid'],
  manifest: {
    name: 'FACEIT Ping',
    description: 'Shows ping to FACEIT servers',
    version: '0.1.0',
    permissions: ['storage', 'alarms'],
    host_permissions: [
      'https://*.faceit.com/*',
      'https://*.amazonaws.com/*',
    ],
    browser_specific_settings: {
      gecko: {
        id: 'faceit-ping@extension',
        strict_min_version: '109.0',
      },
    },
  },
});
