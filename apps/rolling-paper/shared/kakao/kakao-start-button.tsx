'use client';

import Image from 'next/image';
import { Button } from '@depromeet/dpm-system';

import kakaoLogin from '@/public/kakao/kakao-login.svg';

import { startKakaoLogin } from './kakao-login';

interface KakaoStartButtonProps {
	invitationPath?: string;
	disabled?: boolean;
	label?: string;
}

export function KakaoStartButton({
	invitationPath,
	disabled,
	label = '카카오로 시작하기',
}: KakaoStartButtonProps) {
	return (
		<Button
			type="button"
			variant="none"
			size="lg"
			className="bg-kakao gap-2 text-black/85"
			disabled={disabled}
			onClick={() => startKakaoLogin(invitationPath)}
		>
			<Image src={kakaoLogin} alt="" width={24} height={24} />
			{label}
		</Button>
	);
}
