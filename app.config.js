// app.json の設定に、ビルド環境ごとの値を加える（どれも GitHub Actions が自動で設定する）。
// - EXPO_BASE_URL：GitHub Pages（https://<ユーザー名>.github.io/<リポジトリ名>/）で公開するときのパス（deploy-pwa.yml）
// - ANDROID_VERSION_CODE：Android の通し番号（versionCode）。Google Play には毎回大きい番号で出す（build-android.yml）
// - IOS_BUILD_NUMBER：iPhone のビルド番号。App Store / TestFlight には毎回大きい番号で出す（build-ios.yml）
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    ...(process.env.ANDROID_VERSION_CODE ? { versionCode: Number(process.env.ANDROID_VERSION_CODE) } : {}),
  },
  ios: {
    ...config.ios,
    ...(process.env.IOS_BUILD_NUMBER ? { buildNumber: String(process.env.IOS_BUILD_NUMBER) } : {}),
  },
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
