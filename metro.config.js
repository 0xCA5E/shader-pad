const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Fix for bundling issue: Unable to resolve "../../src/private/devsupport/rndevtools/ReactDevToolsSettingsManager"
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  '../../src/private/devsupport/rndevtools/ReactDevToolsSettingsManager': path.resolve(__dirname, 'src/utils/stub.js'),
};

config.server = {
  ...config.server,
  rewriteRequestUrl: (url) => {
    if (!url.includes('?')) {
      return url;
    }
    return url.replace(/\?.*/, '');
  },
};

module.exports = config;
