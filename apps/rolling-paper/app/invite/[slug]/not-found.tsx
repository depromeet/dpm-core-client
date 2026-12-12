'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';

import emptyMailbox from '@/public/empty-mailbox.webp';
import { Snowfall } from '@/shared/components';
import { Button } from '@/shared/components/ui';
import { AppLayout, AppLayoutContent } from '@/shared/layout';

export default function InviteNotFound() {
	return (
		<AppLayout
			aria-labelledby="invite-not-found-title"
			className="bg-rp-night-950 text-rp-label-kv relative isolate bg-(image:--background-image-rp-night) pt-[max(2.75rem,var(--spacing-safe-area-top))]"
		>
			<Snowfall />
			<AppLayoutContent>
				<div className="flex flex-col items-center gap-5.25 px-4 pt-[clamp(2rem,50dvh-17.25rem,8.125rem)] pb-5 text-center">
					<div className="grid size-50 max-w-full place-items-center">
						<Image
							src={emptyMailbox}
							alt=""
							width={162}
							height={162}
							className="translate-y-0.375"
							unoptimized
						/>
					</div>
					<div className="flex flex-col items-center gap-3 break-keep">
						<Txt as="h1" variant="headline1" weight="bold" id="invite-not-found-title">
							초대장을 찾을 수 없어요
						</Txt>
						<Txt as="p" variant="body2" weight="medium" className="tracking-[-0.02em]">
							링크가 잘못됐거나
							<br />
							더 이상 받을 수 없는 롤링페이퍼예요
						</Txt>
					</div>
				</div>
				<AppLayout.Footer className="bg-(image:--background-image-rp-footer-night) pt-5">
					<Button asChild variant="gradient" className="w-full">
						<Link href="/">롤링페이퍼 홈으로</Link>
					</Button>
				</AppLayout.Footer>
			</AppLayoutContent>
		</AppLayout>
	);
}
