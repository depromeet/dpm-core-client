export interface KakaoShareSdk {
	init: (key: string) => void;
	isInitialized: () => boolean;
	Share: {
		sendDefault: (message: {
			objectType: 'feed';
			content: {
				title: string;
				description: string;
				imageUrl: string;
				imageWidth: number;
				imageHeight: number;
				link: { mobileWebUrl: string; webUrl: string };
			};
			buttons: { title: string; link: { mobileWebUrl: string; webUrl: string } }[];
		}) => void | Promise<void>;
	};
}

declare global {
	interface Window {
		Kakao?: KakaoShareSdk;
	}
}
