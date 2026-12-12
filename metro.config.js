const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// expo-sqlite's web build loads a WebAssembly file.
config.resolver.assetExts.push('wasm');

module.exports = withNativewind(config);
