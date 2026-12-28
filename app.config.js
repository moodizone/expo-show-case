// On GitHub Pages the app lives in a folder of the site, such as /expo-show-case. Set BASE_URL for that build.
// Expo Go takes the direction from this config on every load, so FORCE_RTL=1 starts it right to left.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.BASE_URL ?? '' },
  extra: { ...config.extra, ...(process.env.FORCE_RTL === '1' && { forcesRTL: true }) },
});
