'use client';

import { Txt } from '@depromeet/dpm-system';

import { Header } from '@/shared/components';
import { useAppConfig, useOpenExternalUrl } from '@/shared/webview';

// TODO: 유의미한 링크로 수정하기
const EXTERNAL_URL = 'https://naver.com';

export function HomeHeader() {
	const { isApp } = useAppConfig();
	const { openExternalUrl } = useOpenExternalUrl();

	const handleBack = () => {
		/**
		 * TODO
		 * 웹뷰 브릿지를 이용해서 뒤로가기 메시지를 보내서
		 * Stack Navigation을 pop하기
		 */
	};

	const handleOpenExternalUrl = async () => {
		if (typeof window === 'undefined') {
			return;
		}

		if (!isApp) {
			window.open(EXTERNAL_URL, 'noreferrer noopener');
			return;
		}

		await openExternalUrl(EXTERNAL_URL);
	};

	return (
		<Header
			leftAddon={isApp ? <Header.Back className="text-rp-label-night" onBack={handleBack} /> : null}
			rightAddon={
				<button onClick={handleOpenExternalUrl}>
					<Txt className="text-rp-label-night" variant="body2">
						의견 남기기
					</Txt>
				</button>
			}
		/>
	);
}
