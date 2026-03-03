// craco.config.js
module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Find and modify the source-map-loader rule
      const sourceMapLoader = webpackConfig.module.rules.find(
        (rule) =>
          rule.loader &&
          rule.loader.includes('source-map-loader')
      );

      if (sourceMapLoader) {
        // Exclude all node_modules from source-map-loader
        sourceMapLoader.exclude = /node_modules/;
      } else {
        // Fallback: add a new rule if not found (rare)
        webpackConfig.module.rules.push({
          test: /\.js$/,
          enforce: 'pre',
          use: ['source-map-loader'],
          exclude: /node_modules/,
        });
      }

      return webpackConfig;
    },
  },
};