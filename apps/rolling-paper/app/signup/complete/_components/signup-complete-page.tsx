import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

import mailbox from '@/public/mailbox.webp';
import { Snowfall } from '@/shared/components';

import { SignupCompleteFooter } from './signup-complete-footer';

export function SignupCompletePage() {
	return (
		<>
			<Snowfall />
			<div className="flex flex-col items-center gap-5 px-4 pt-[clamp(2rem,calc(50dvh-16rem),8.125rem)] pb-12 text-center">
				<Image
					src={mailbox}
					alt=""
					width={200}
					height={200}
					className="aspect-square max-w-full object-cover"
					priority
				/>
				<div className="flex flex-col gap-3">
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
