const { getDefaultConfig } = require('@expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add resolver for Node.js modules
config.resolver.alias = {
  ...config.resolver.alias,
  crypto: 'react-native-get-random-values',
};

// Add platform extensions
config.resolver.platforms = ['native', 'android', 'ios', 'web'];

module.exports = config;
