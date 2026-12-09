export const BANNER_ID='ca-app-pub-6575366284458197/2554285106';
export const INTERSTITIAL_ID='ca-app-pub-6575366284458197/2394503003';
// Live ads are explicitly enabled only after audience, privacy and release review.
// Development JS always uses Google test units even if the environment is misconfigured.
export const liveAds=!__DEV__&&process.env.EXPO_PUBLIC_ADS_LIVE==='true';
