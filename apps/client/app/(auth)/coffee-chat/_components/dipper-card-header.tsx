'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft } from '@dpm-core/shared';

import { PartSymbol } from '@/components/coffee-chat/part-symbol';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { type CoffeeChatDipperCard, parseDipperLink } from '../_lib/dipper-card';
import { formatPartLabel } from '../_lib/format';
import { DipperLinkBadge } from './dipper-link-badge';

type DipperCardHeaderProps = Pick<
	CoffeeChatDipperCard,
	'name' | 'part' | 'cohort' | 'teamNumber' | 'company' | 'links'
> & {
	/** 명함 미리보기처럼 앱바에 제목을 둘 때 */
	appBarTitle?: string;
};

/** 네이비 배경의 명함 머리 · 파트 심볼 · 이름 · 파트 배지 · 회사와 기수 팀 · 링크 배지 */
export const DipperCardHeader = ({
	appBarTitle,
	name,
	part,
	cohort,
	teamNumber,
	company,
	links,
}: DipperCardHeaderProps) => {
	const dipperLinks = Array.from(new Set(links)).flatMap((url) => parseDipperLink(url) ?? []);
	// 회사 인증이 없으면 기수 · 팀만 보여줘요.
	const meta = [company, teamNumber === null ? `${cohort}기` : `${cohort}기 ${teamNumber}팀`]
		.filter(Boolean)
		.join(' · ');

	return (
		<header className="bg-coffeechat-hero pt-safe-area relative overflow-hidden pb-11">
			<span
				aria-hidden="true"
				className="bg-coffeechat-glow-violet absolute -top-[92px] left-[220px] size-[300px] opacity-60"
			/>
			<span
				aria-hidden="true"
				className="bg-coffeechat-glow-blue absolute top-40 -left-[60px] size-[240px]"
			/>
			<div className="relative">
				<div className="relative flex h-12 items-center px-4">
					<BackButton />
					{appBarTitle ? (
						<p className="absolute left-1/2 -translate-x-1/2 text-body1 font-bold text-white">
							{appBarTitle}
						</p>
					) : null}
				</div>
				<div className="mt-[5px] flex flex-col gap-4 px-5">
					<div className="flex items-center gap-3">
						<PartSymbol
							part={part ?? 'ETC'}
							size={56}
							className="shadow-[0_7px_17.5px_rgb(0_0_0/0.25)]"
						/>
						<div className="flex min-w-0 flex-col gap-2">
							<div className="flex items-center gap-2">
								<h1 className="truncate text-headline1 font-bold text-white">{name}</h1>
								{part ? (
									<span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#EFF3FF] px-2 text-caption1 font-semibold text-[#1821DD]">
										{formatPartLabel(part)}
									</span>
								) : null}
							</div>
							<p className="text-coffeechat-subtle truncate text-body1 font-medium">{meta}</p>
						</div>
					</div>
					{dipperLinks.length > 0 ? (
						<ul aria-label="링크" className="flex flex-wrap gap-2 py-[5px]">
							{dipperLinks.map((link) => (
								<li key={link.url} className="flex">
									<DipperLinkBadge link={link} />
								</li>
							))}
						</ul>
					) : null}
				</div>
			</div>
		</header>
	);
};

/** 들어온 화면으로 돌아가요. 바로 열었으면 커피챗 홈으로 가요. */
const BackButton = () => {
	const router = useRouter();

	const handleBackClick = () => {
		// Navigation API는 현재 출처에서 돌아갈 수 있는 기록만 세요.
		const navigation = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
		if (navigation?.canGoBack ?? window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(COFFEE_CHAT_ROUTES.home);
	};

	return (
		<button
			type="button"
			aria-label="뒤로 가기"
			onClick={handleBackClick}
			className="-ml-1 flex size-8 cursor-pointer items-center justify-center text-white"
		>
			<ChevronLeft />
		</button>
	);
};
