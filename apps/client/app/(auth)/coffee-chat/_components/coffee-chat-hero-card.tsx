'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@dpm-core/utils/cn';

import heroIcedCoffee from '@/assets/images/coffee-chat/hero-iced-coffee.svg';
import { ChatIcon, ChevronRightSmallIcon, PinIcon } from '@/components/coffee-chat/icons';
import { PartSymbol } from '@/components/coffee-chat/part-symbol';
import { useOpenExternalUrl } from '@/hooks/use-open-external-url';

import { COFFEE_CHAT_ROUTES, type UpcomingCoffeeChat } from '../_lib/coffee-chat-home';
import { formatCoffeeChatDateTime, formatDDay, formatPartLabel } from '../_lib/format';

/** ① 확정된 커피챗이 있을 때 · 다가오는 커피챗 */
export const UpcomingHeroCard = ({ coffeeChat }: { coffeeChat: UpcomingCoffeeChat }) => {
	const { openExternalUrl } = useOpenExternalUrl();
	const { coffeeChatId, scheduledAt, dDay, place, partner, openChatUrl } = coffeeChat;

	return (
		<HeroCardFrame
			overlay={
				<>
					<Link
						href={COFFEE_CHAT_ROUTES.my}
						aria-label={`${partner.name}님과의 커피챗, ${formatCoffeeChatDateTime(scheduledAt)}`}
						className="absolute inset-0 z-10 rounded-[20px]"
					/>
					{openChatUrl ? (
						<button
							type="button"
							onClick={() => openExternalUrl(openChatUrl)}
							className="absolute top-4 right-4 z-20 flex h-[34px] cursor-pointer items-center gap-[5px] rounded-full border border-white/20 bg-white/15 pr-4 pl-3.5 text-body2 font-medium text-white backdrop-blur-[4px]"
						>
							<ChatIcon />
							오픈채팅
						</button>
					) : null}
					<Link
						href={COFFEE_CHAT_ROUTES.talkMenu(coffeeChatId)}
						className="absolute right-5 bottom-5 z-20 flex items-center gap-0.5 text-[13px] leading-5 font-medium text-white"
					>
						토크 메뉴
						<ChevronRightSmallIcon />
					</Link>
				</>
			}
		>
			<div className="flex w-[179px] flex-col gap-3">
				<div className="flex flex-col gap-1">
					<div className="flex flex-col gap-2">
						<div className="flex items-center gap-2">
							<HeroBadge className="bg-coffeechat-bar text-coffeechat-ink">
								{formatDDay(dDay)}
							</HeroBadge>
							<HeroLabel>다가오는 커피챗</HeroLabel>
						</div>
						<HeroTitle className="whitespace-nowrap">
							{formatCoffeeChatDateTime(scheduledAt)}
						</HeroTitle>
					</div>
					<p className="text-coffeechat-muted flex items-center gap-1 text-body2 font-medium tracking-[-0.02em]">
						<PinIcon className="shrink-0" />
						<span className="truncate">{place}</span>
					</p>
				</div>
				<hr className="border-white/10" />
				<div className="flex items-center gap-1.5">
					<PartSymbol part={partner.part} size={20} tone="tint" shape="circle" />
					<p className="flex min-w-0 items-center gap-1">
						<span className="truncate text-body2 font-semibold text-white">{partner.name}님</span>
						<span className="text-coffeechat-muted shrink-0 text-caption1 font-medium">
							{formatPartLabel(partner.part)} · {partner.teamNumber}팀
						</span>
					</p>
				</div>
			</div>
		</HeroCardFrame>
	);
};

/** ② 확정은 없고, 응답할 받은 신청이 있을 때 */
export const ReceivedHeroCard = ({
	pendingCount,
	pendingCoffeeChatId,
}: {
	pendingCount: number;
	pendingCoffeeChatId: number | null;
}) => (
	<HeroCardFrame>
		<HeroContent
			label={
				<div className="flex items-center gap-2">
					<HeroBadge className="bg-[#D74F88] text-white">NEW</HeroBadge>
					<HeroLabel className="font-medium">받은 신청</HeroLabel>
				</div>
			}
			title={`${pendingCount}개가 기다리고 있어요`}
			description="시간을 골라 수락해주세요"
		/>
		<HeroAction
			href={
				pendingCount === 1 && pendingCoffeeChatId !== null
					? COFFEE_CHAT_ROUTES.request(pendingCoffeeChatId)
					: COFFEE_CHAT_ROUTES.myReceivedRequests
			}
		>
			신청 보기
		</HeroAction>
	</HeroCardFrame>
);

/** ③ 커피챗을 열어두지 않았을 때 */
export const ClosedHeroCard = () => (
	<HeroCardFrame>
		<HeroContent
			label={<HeroLabel>커피챗</HeroLabel>}
			title="커피챗을 열어둘까요?"
			description="열어두면 신청을 받을 수 있어요"
		/>
		<HeroAction href={COFFEE_CHAT_ROUTES.settings}>커피챗 열기</HeroAction>
	</HeroCardFrame>
);

/** ④ 받은 신청도 확정된 커피챗도 없고, 이미 커피챗을 열어뒀을 때 */
export const OpenHeroCard = ({ openDipperCount }: { openDipperCount: number }) => (
	<HeroCardFrame className="py-[22px]">
		<HeroContent
			label={<HeroLabel>커피챗</HeroLabel>}
			title={
				<>
					먼저 커피챗을
					<br />
					신청해볼까요?
				</>
			}
			description={`열어둔 디퍼 ${openDipperCount}명이 기다리고 있어요`}
		/>
	</HeroCardFrame>
);

const HeroCardFrame = ({
	className,
	overlay,
	children,
}: {
	className?: string;
	/** 카드 전체를 기준으로 겹쳐 놓는 링크 · 버튼 */
	overlay?: ReactNode;
	children: ReactNode;
}) => (
	<article
		className={cn(
			'bg-coffeechat-hero relative flex h-[170px] w-full flex-col justify-center overflow-hidden rounded-[20px] p-5',
			className,
		)}
	>
		<span
			aria-hidden="true"
			className="bg-coffeechat-glow-violet pointer-events-none absolute -top-10 -right-[57px] size-[220px] rounded-full blur-[15px]"
		/>
		<span
			aria-hidden="true"
			className="bg-coffeechat-glow-blue pointer-events-none absolute top-[77px] -right-[74px] size-[181px] rounded-full blur-[15px]"
		/>
		<Image
			src={heroIcedCoffee}
			alt=""
			width={184}
			height={170}
			className="pointer-events-none absolute top-0 right-0"
		/>
		<span
			aria-hidden="true"
			className="pointer-events-none absolute top-[124px] right-[123px] size-5 rotate-[14deg] rounded-[4.8px] bg-linear-135 from-white/55 to-[#CCD1FF]/10 opacity-50 shadow-[inset_1px_1px_4px_rgb(255_255_255/0.6)] blur-[0.4px]"
		/>
		<div className="relative">{children}</div>
		{overlay}
	</article>
);

const HeroContent = ({
	label,
	title,
	description,
}: {
	label: ReactNode;
	title: ReactNode;
	description: string;
}) => (
	<div className="flex w-[210px] flex-col gap-1">
		<div className="flex flex-col gap-2">
			{label}
			<HeroTitle>{title}</HeroTitle>
		</div>
		<p className="text-coffeechat-muted text-body2 font-medium tracking-[-0.02em]">{description}</p>
	</div>
);

const HeroAction = ({ href, children }: { href: string; children: ReactNode }) => (
	<Link
		href={href}
		className="bg-coffeechat-bar text-coffeechat-navy mt-3 inline-flex h-[34px] w-fit items-center rounded-full px-[18px] text-body2 font-semibold"
	>
		{children}
	</Link>
);

const HeroBadge = ({ className, children }: { className: string; children: ReactNode }) => (
	<span
		className={cn(
			'inline-flex h-6 items-center rounded-sm px-2 text-caption1 font-semibold',
			className,
		)}
	>
		{children}
	</span>
);

const HeroLabel = ({ className, children }: { className?: string; children: ReactNode }) => (
	<span className={cn('text-coffeechat-subtle text-body2 font-semibold', className)}>
		{children}
	</span>
);

const HeroTitle = ({ className, children }: { className?: string; children: ReactNode }) => (
	<p className={cn('text-title1 font-bold text-white', className)}>{children}</p>
);
