'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';

import mailbox from '@/public/mailbox.webp';
import { Snowfall } from '@/shared/components';
import { Button } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';

const receivedCount = 4;

interface InvitationPageProps {
	name: string;
	writeHref: string;
}

export function InvitationPage({ name, writeHref }: InvitationPageProps) {
	return (
		<>
			<Snowfall />
			<div className="flex flex-col items-center gap-5.25 px-4 pt-[clamp(2rem,calc(50dvh-15.75rem),9.625rem)] pb-12 text-center">
				<div className="flex w-full flex-col items-center gap-3">
					<Txt
						as="p"
						variant="caption1"
						weight="semibold"
						className="bg-rp-cream-a14 rounded-full px-2 py-1"
					>
						롤링페이퍼 초대장
					</Txt>
					<Txt as="h1" variant="headline1" weight="bold" className="max-w-full wrap-break-word">
						{name}님이
						<br />
						롤링페이퍼를 기다려요
					</Txt>
					<Txt
						as="p"
						variant="body2"
						weight="medium"
						className="max-w-full tracking-[-0.02em] wrap-break-word"
					>
						크리스마스를 기념해 {name}님에게
						<br />
						따뜻한 한마디를 남겨주세요
					</Txt>
				</div>
				<div className="relative size-50 max-w-full shrink-0 overflow-hidden">
					<Image
						src={mailbox}
						alt=""
						width={750}
						height={760}
						priority
						className="absolute top-[calc(50%+0.09375rem)] left-[0.19%] h-auto w-full -translate-y-1/2"
					/>
				</div>
				<Txt as="p" variant="body2" className="flex min-h-10 items-center justify-center">
					<span>
						지금까지 <span className="font-semibold">{receivedCount}</span>개의 롤링페이퍼를
						받았어요
					</span>
				</Txt>
			</div>
			<AppLayout.Footer className="rp-wide-background gap-0 pt-5 [--rp-wide-background-image:linear-gradient(to_bottom_in_oklab,transparent,color-mix(in_oklab,var(--color-rp-blush-100)_90%,transparent)_40%)]">
				<Button
					asChild
					variant="navy"
					className="min-h-12 px-3 text-center wrap-break-word whitespace-normal"
				>
					<Link href={writeHref}>{name}님에게 롤링페이퍼 쓰기</Link>
				</Button>
				<Link href="/" className="text-rp-navy flex min-h-10 items-center justify-center">
					<Txt as="span" variant="body2" weight="semibold">
						롤링페이퍼 홈으로
					</Txt>
				</Link>
			</AppLayout.Footer>
		</>
	);
}
