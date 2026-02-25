const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

// Forçamos o uso de um caminho relativo ou absoluto limpo
const projectRoot = process.cwd();
const config = getDefaultConfig(projectRoot);

config.resolver.sourceExts.push('cjs');

// NativeWind v4+ config
module.exports = withNativeWind(config, { 
    input: "./global.css",
    inlineStyles: true 
});