'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { toast, Txt } from '@depromeet/dpm-system';

import loadingLetterFallback from '@/public/animations/loading-letter-fallback.png';
import { env } from '@/shared/config';
import { consumeKakaoLoginReturnPath } from '@/shared/kakao';

async function saveKakaoSession() {
	const reissueUrl = new URL('/v1/reissue', env.NEXT_PUBLIC_API_BASE_URL);
	const reissue = await fetch(reissueUrl, {
		credentials: 'include',
		cache: 'no-store',
		redirect: 'error',
	});
	if (!reissue.ok) {
		return false;
	}

	const response = await fetch('/api/session/kakao', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: await reissue.text(),
	});
	return response.ok;
}

interface KakaoLoginCallbackProps {
	isAuthenticated: boolean;
	isNewUser: boolean;
}

export function KakaoLoginCallback({ isAuthenticated, isNewUser }: KakaoLoginCallbackProps) {
	const hasStartedCallback = useRef(false);

	const router = useRouter();

	useEffect(() => {
		// Strict Mode에서 Effect가 다시 실행돼도 이미 소비한 복귀 경로를 읽어 홈으로 이동하지 않도록 막음.
		if (hasStartedCallback.current) {
			return;
		}
		hasStartedCallback.current = true;

		const returnPath = consumeKakaoLoginReturnPath();
		if (!returnPath) {
			window.location.replace('/');
			return;
		}

		const completeLogin = async () => {
			const hasSession = isAuthenticated && (await saveKakaoSession().catch(() => false));
			if (!hasSession) {
				toast.error('카카오 로그인을 완료하지 못했어요. 다시 시도해 주세요.');
				router.replace(returnPath);
				return;
			}

			window.location.replace(isNewUser ? '/signup/complete' : returnPath);
		};

		completeLogin();
	}, [isAuthenticated, isNewUser, router]);

	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-7 px-6 py-10">
			<div className="relative isolate w-full max-w-44">
				<div className="bg-rp-night-700/60 pointer-events-none absolute inset-5 -z-10 rounded-full blur-2xl" />
				<picture>
					<source
						media="(prefers-reduced-motion: no-preference)"
						srcSet="/animations/loading-letter.webp"
						type="image/webp"
					/>
					<Image src={loadingLetterFallback} alt="" className="h-auto w-full" unoptimized />
				</picture>
			</div>
			<div className="flex items-center justify-center gap-2.5 text-center">
				<label className="sr-only">
					카카오 로그인 처리 중
					<progress />
				</label>
				<span className="border-rp-cream-a14 border-t-rp-cream size-4 shrink-0 rounded-full border-2 motion-safe:animate-spin" />
				<Txt variant="body2" weight="medium" className="text-rp-label-kv">
					로그인을 확인하고 있어요
				</Txt>
			</div>
		</div>
	);
}
