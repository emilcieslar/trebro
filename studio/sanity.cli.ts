import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '1flfo6rx',
    dataset: 'production',
  },
  // Hosted at https://trebro.sanity.studio
  deployment: {
    appId: 'y5mvfg18d6is25evx0dhej12',
    autoUpdates: true,
  },
})
