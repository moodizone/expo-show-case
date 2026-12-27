// On GitHub Pages the app lives in a folder of the site, such as /expo-show-case. Set BASE_URL for that build.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.BASE_URL ?? '' },
});
