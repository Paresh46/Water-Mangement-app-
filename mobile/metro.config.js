const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);


// Add support for .mjs and .cjs files
config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs', 'cjs'];

// Disable package exports to fix resolution issues with some packages on Web
config.resolver.unstable_enablePackageExports = false;

module.exports = config;

