'use client';

import Image from 'next/image';
import { Button } from '@depromeet/dpm-system';

import kakaoLogin from '@/public/kakao/kakao-login.svg';
import { startKakaoLogin } from '@/shared/kakao';
import { AppLayout } from '@/shared/layout';

interface KakaoStartFooterProps {
	className?: string;
}

export function KakaoStartFooter({ className }: KakaoStartFooterProps) {
	return (
		<AppLayout.Footer className={className}>
			<Button
				type="button"
				variant="none"
				size="lg"
				className="bg-kakao gap-2 text-black/85"
				onClick={() => startKakaoLogin()}
			>
				<Image src={kakaoLogin} alt="" width={24} height={24} />
				카카오로 시작하기
			</Button>
		</AppLayout.Footer>
	);
}
