import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';

import { SignupCompleteFooter } from './signup-complete-footer';

export function SignupCompletePage() {
	return (
		<>
			<Snowfall />
			<div className="flex flex-col items-center gap-1 pt-[clamp(var(--spacing-safe-area-top),50dvh-18.625rem,10rem)] pb-5 text-center">
				<Image
					src="/signup-complete.gif"
					alt=""
					width={375}
					height={375}
					className="aspect-square h-auto w-full max-w-[min(23.4375rem,58dvh)]"
					priority
					unoptimized
				/>
				<div className="flex flex-col gap-3 px-4">
					<Txt as="h1" variant="headline1" weight="bold">
						가입을 완료했어요!
					</Txt>
					<Txt as="p" variant="body2" weight="medium">
						친구들에게 초대장을 보내고
						<br />
						롤링페이퍼를 받아보세요
					</Txt>
				</div>
			</div>
			<SignupCompleteFooter />
		</>
	);
}
