'use client';

import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';

import { AppLayout } from '@/shared/layout';
import { useAppConfig, useOpenExternalUrl } from '@/shared/webview';

// TODO: 유의미한 링크로 수정하기
const EXTERNAL_URL = 'https://naver.com';

// TODO: 유저 인증 이후 디퍼가 아니면 마이페이지 보여주기
const showMyPage = false;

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
		<AppLayout.Header
			sticky={false}
			className="bg-rp-night-950"
			leftAddon={
				isApp ? (
					<AppLayout.Header.Back
						className="text-rp-label-night"
						onBack={handleBack}
						aria-label="뒤로가기"
					/>
				) : null
			}
			rightAddon={
				showMyPage ? (
					<Link href="/mypage" className="text-rp-label-night flex min-h-11 items-center">
						<Txt as="span" variant="body1">
							마이페이지
						</Txt>
					</Link>
				) : (
					<button type="button" onClick={handleOpenExternalUrl}>
						<Txt as="span" className="text-rp-label-night" variant="body2">
							의견 남기기
						</Txt>
					</button>
				)
			}
		/>
	);
}
