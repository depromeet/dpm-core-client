'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@depromeet/dpm-system';

import kakaoLogin from '@/public/kakao/kakao-login.svg';

import { AppLayout } from '../layout';
import { saveSignupSource, type SignupSource } from '../rolling-paper';

interface KakaoStartFooterProps {
	source: SignupSource;
	className?: string;
}

export function KakaoStartFooter({ source, className }: KakaoStartFooterProps) {
	const router = useRouter();

	const handleStart = () => {
		saveSignupSource(source);
		// TODO: 카카오 인증 연동 시 실제 로그인 시작으로 교체
		router.push('/signup/complete');
	};

	return (
		<AppLayout.Footer className={className}>
			<Button
				type="button"
				variant="none"
				size="lg"
				className="bg-kakao gap-2 text-black/85"
				onClick={handleStart}
			>
				<Image src={kakaoLogin} alt="" width={24} height={24} />
				카카오로 시작하기
			</Button>
		</AppLayout.Footer>
	);
}
