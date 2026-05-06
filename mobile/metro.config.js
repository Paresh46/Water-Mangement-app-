const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);


// Add support for .mjs files (used by d3 and other modern libraries)
config.resolver.sourceExts.push('mjs');

module.exports = config;

