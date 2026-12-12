const kakaoNativeAppKey = process.env.KAKAO_NATIVE_APP_KEY;
const isProductionBuild = process.env.EAS_BUILD_PROFILE === 'production';
const isAppLinksEnabled = ['preview', 'production'].includes(process.env.EAS_BUILD_PROFILE);
const easProjectId = '036040bf-3e75-4d0e-877c-cb579653f8e8';

if (!kakaoNativeAppKey && isProductionBuild) {
	throw new Error('KAKAO_NATIVE_APP_KEY is required for production builds');
}

if (!kakaoNativeAppKey) {
	console.warn('⚠️ KAKAO_NATIVE_APP_KEY is not set. Kakao login will be disabled.');
}

/** @type {import('expo/config').ExpoConfig} */
const config = {
	name: 'Depromeet',
	slug: 'depromeet-core',
	version: '1.2.6',
	runtimeVersion: { policy: 'appVersion' },
	updates: {
		url: `https://u.expo.dev/${easProjectId}`,
	},
	orientation: 'portrait',
	icon: './assets/images/icon.png',
	scheme: 'native',
	userInterfaceStyle: 'automatic',
	newArchEnabled: true,
	ios: {
		supportsTablet: true,
		bundleIdentifier: 'com.depromeet.core.app',
		associatedDomains: isProductionBuild ? ['applinks:core.depromeet.com'] : [],
		infoPlist: {
			ITSAppUsesNonExemptEncryption: false,
			NSAppTransportSecurity: {
				NSAllowsArbitraryLoads: true,
			},
		},
	},
	android: {
		googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
		adaptiveIcon: {
			foregroundImage: './assets/images/adaptive-icon.png',
			backgroundColor: '#ffffff',
		},
		edgeToEdgeEnabled: true,
		predictiveBackGestureEnabled: false,
		package: 'com.depromeet.core.app',
		intentFilters: isAppLinksEnabled
			? [
					{
						action: 'VIEW',
						autoVerify: true,
						data: [
							{ scheme: 'https', host: 'core.depromeet.com', path: '/' },
							{ scheme: 'https', host: 'core.depromeet.com', pathPattern: '/session/.*/feedback' },
						],
						category: ['BROWSABLE', 'DEFAULT'],
					},
				]
			: [],
	},
	web: {
		output: 'static',
		favicon: './assets/images/favicon.png',
	},
	plugins: [
		'expo-router',
		[
			'expo-splash-screen',
			{
				backgroundColor: '#ffffff',
				image: './assets/images/splash-icon-light.png',
				resizeMode: 'contain',
				dark: {
					backgroundColor: '#1F2937',
					image: './assets/images/splash-icon-dark.png',
				},
				imageWidth: 200,
			},
		],
		[
			'expo-build-properties',
			{
				android: {
					usesCleartextTraffic: process.env.APP_ENV !== 'production',
					extraMavenRepos: ['https://devrepo.kakao.com/nexus/content/groups/public/'],
				},
			},
		],
		[
			'expo-notifications',
			{
				icon: './assets/images/icon.png',
				color: '#ffffff',
			},
		],
		// KAKAO_NATIVE_APP_KEY가 주입된 환경에서만 plugin 등록.
		// EAS CLI는 클라우드 시크릿 주입 전에 로컬에서 config를 평가하므로,
		// plugin이 missing 시 throw하면 모든 명령이 막힘. GOOGLE_SERVICES_JSON 패턴 따름.
		kakaoNativeAppKey && [
			'@react-native-kakao/core',
			{
				nativeAppKey: kakaoNativeAppKey,
				android: { authCodeHandlerActivity: true },
				ios: { handleKakaoOpenUrl: true },
			},
		],
	].filter(Boolean),
	experiments: {
		typedRoutes: true,
		reactCompiler: true,
	},
	owner: 'depromeet-core',
	extra: {
		router: {},
		eas: {
			projectId: easProjectId,
		},
		kakaoNativeAppKey,
	},
};

module.exports = { expo: config };
