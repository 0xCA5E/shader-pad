const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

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
