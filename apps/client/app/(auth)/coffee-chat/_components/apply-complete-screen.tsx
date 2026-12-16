'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import emptyDipperLatte from '@/assets/images/coffee-chat/empty-dipper-latte.svg';

import { formatScheduleDate } from '../_lib/apply-schedule';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { formatPartLabel } from '../_lib/format';
import { useApplyFlow } from './apply-flow-provider';

/** 시안 바코드 막대 굵기. 꾸밈이라 읽히지 않아요. */
const BARCODE_BAR_WIDTHS = [
	2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1, 1, 2, 1,
	3, 2, 1, 2, 1, 1, 3, 1, 2,
];

const appliedAtFormat = new Intl.DateTimeFormat('ko-KR', {
	timeZone: 'Asia/Seoul',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23',
});

/** 예) 2026.12.06 14:32 */
const formatAppliedAt = (isoString: string) => {
	const parts = Object.fromEntries(
		appliedAtFormat.formatToParts(new Date(isoString)).map(({ type, value }) => [type, value]),
	);
	return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`;
};

/**
 * 커피챗 신청 완료 (SEC-02-F05)
 * 보낸 신청을 영수증처럼 보여주고 [홈으로]로 커피챗 홈에 가요.
 * 영수증이 나오는 모션은 디자이너가 따로 작업해서, 여기서는 정지 화면만 그려요.
 */
export const ApplyCompleteScreen = () => {
	const router = useRouter();
	const { partner, submission } = useApplyFlow();

	// 신청을 보내지 않고 바로 열었으면 보여줄 영수증이 없어서 홈으로 보내요.
	useEffect(() => {
		if (!submission) router.replace(COFFEE_CHAT_ROUTES.home);
	}, [router, submission]);

	if (!submission) return null;

	const { request, result } = submission;
	const [firstProposal, secondProposal] = request.proposals;

	return (
		<div className="pt-safe-area relative flex h-dvh flex-col overflow-hidden bg-[#02071C]">
			<CompleteBackdrop />
			<main className="scrollbar-hide relative flex flex-1 flex-col items-center gap-7 overflow-auto px-5 pt-[89px] pb-6">
				<div className="flex flex-col items-center gap-2 text-center">
					<h1 className="text-headline1 font-bold text-white">커피챗을 신청했어요</h1>
					<p className="text-body1 font-medium text-white/60">
						{partner.name}님이 답하면 바로 알려드릴게요.
					</p>
				</div>

				<div className="flex w-full max-w-[336px] flex-col items-center">
					<span aria-hidden="true" className="h-3.5 w-full rounded-full bg-white/[0.14]" />
					<article aria-label="신청 영수증" className="-mt-2 w-[312px] max-w-[93%]">
						<div className="flex flex-col gap-4 bg-white px-5 pt-7 pb-5">
							<header className="flex flex-col items-center gap-1.5">
								<Image src={emptyDipperLatte} alt="" width={48} height={48} />
								<div className="flex flex-col items-center gap-1">
									<p className="text-body1 font-semibold text-gray-900">DPM COFFEE CHAT</p>
									<p className="text-caption1 font-medium text-gray-500">
										<span className="sr-only">신청 일시 </span>
										{formatAppliedAt(result.appliedAt)}
									</p>
								</div>
							</header>
							<hr className="border-t border-dashed border-gray-200" />
							<div className="flex flex-col gap-3">
								<div className="flex items-center gap-1.5">
									<p className="text-body1 font-semibold text-gray-900">커피챗 · {partner.name}</p>
									<span className="inline-flex h-6 items-center rounded-full bg-gray-100 px-2 text-caption1 font-semibold text-gray-700">
										{formatPartLabel(partner.part)}
									</span>
								</div>
								<dl className="flex flex-col gap-1.5 text-body2 font-medium tracking-[-0.02em]">
									<ReceiptRow
										label="제안 1"
										value={`${formatScheduleDate(firstProposal.date)} ${firstProposal.time}`}
									/>
									<ReceiptRow
										label="제안 2"
										value={`${formatScheduleDate(secondProposal.date)} ${secondProposal.time}`}
									/>
									<ReceiptRow label="장소" value={request.place} />
									<div className="flex flex-col gap-2">
										<dt className="text-gray-500">└ 이야기</dt>
										<dd className="pl-3 break-keep whitespace-pre-line text-gray-800">
											{request.story}
										</dd>
									</div>
								</dl>
							</div>
							<hr className="border-t border-dashed border-gray-200" />
							<div aria-hidden="true" className="flex h-[34px] justify-center gap-0.5">
								{BARCODE_BAR_WIDTHS.map((width, index) => (
									<span key={index} className="h-full shrink-0 bg-gray-900" style={{ width }} />
								))}
							</div>
						</div>
						<TornEdge />
					</article>
				</div>
			</main>
			<div className="relative shrink-0 p-4 pb-[calc(16px+var(--safe-area-inset-bottom))]">
				<button
					type="button"
					onClick={() => router.replace(COFFEE_CHAT_ROUTES.home)}
					className="text-coffeechat-ink flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-white text-body1 font-semibold"
				>
					홈으로
				</button>
			</div>
		</div>
	);
};

const ReceiptRow = ({ label, value }: { label: string; value: string }) => (
	<div className="flex items-start justify-between gap-2">
		<dt className="shrink-0 text-gray-500">└ {label}</dt>
		<dd className="min-w-0 text-right break-keep text-gray-800">{value}</dd>
	</div>
);

/** 영수증 아래 찢긴 가장자리 */
const TornEdge = () => (
	<svg
		aria-hidden="true"
		width="100%"
		height="7"
		viewBox="0 0 312 7"
		preserveAspectRatio="none"
		className="block"
	>
		<path
			d={`M0 0H312V0${Array.from({ length: 26 }, (_, index) => {
				const right = 312 - index * 12;
				return `L${right - 6} 7L${right - 12} 0`;
			}).join('')}Z`}
			fill="white"
		/>
	</svg>
);

/** 아이스 라떼 배경 · 모션은 디자이너 작업으로 바꿔요. */
const CompleteBackdrop = () => (
	<div
		aria-hidden="true"
		className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#1C0F08_0%,#4A2A17_42%,#7C4E2D_78%,#9B6A43_100%)]"
	>
		<span className="absolute -top-10 right-[52px] h-[440px] w-5 rotate-[12deg] rounded-[10px] bg-[linear-gradient(180deg,#3D2999_0%,#3D2999_45%,rgb(61_41_153/0.35)_80%,rgb(61_41_153/0)_100%)]" />
		{ICE_CUBES.map(({ className }) => (
			<span
				key={className}
				className={`absolute rounded-[14px] border border-white/45 bg-[linear-gradient(143deg,rgb(255_255_255/0.14)_0%,rgb(255_255_255/0.03)_71%)] backdrop-blur-[2px] ${className}`}
			/>
		))}
	</div>
);

const ICE_CUBES = [
	{ className: '-top-6 -left-10 size-[100px] -rotate-12' },
	{ className: 'top-[300px] -right-8 size-[88px] rotate-12' },
	{ className: 'top-[430px] -right-4 size-[96px] -rotate-6' },
	{ className: 'bottom-24 -left-10 size-[110px] rotate-[20deg]' },
];
