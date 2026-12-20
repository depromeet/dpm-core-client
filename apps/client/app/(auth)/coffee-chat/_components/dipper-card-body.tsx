import Image from 'next/image';
import type { ReactNode } from 'react';
import { cn } from '@dpm-core/utils/cn';

import noHistoryLatte from '@/assets/images/coffee-chat/no-history-latte.svg';
import { ClockIcon, QuoteIcon } from '@/components/coffee-chat/icons';
import { KeywordIcon } from '@/components/coffee-chat/keyword-icon';

import {
	COFFEE_CHAT_REVIEW_KEYWORD_LABELS,
	type CoffeeChatAvailableTime,
	type CoffeeChatDipperHistory,
	formatAvailableTime,
	formatResponseTime,
	sortKeywordStats,
} from '../_lib/dipper-card';

/** Case 2 · 커피챗을 한 적이 없으면 지표 · 요약 · 키워드 대신 보여줘요. */
export const NoHistoryBanner = () => (
	<div className="bg-coffeechat-banner relative h-[92px] overflow-hidden rounded-[20px]">
		<Image src={noHistoryLatte} alt="" width={141} height={92} className="absolute top-0 right-0" />
		<div className="relative flex flex-col gap-1 px-5 pt-[22px]">
			<p className="text-body1 font-bold text-gray-900">아직 커피챗을 한 적이 없어요</p>
			<p className="text-body2 font-medium tracking-[-0.02em] text-gray-500">
				첫 커피챗 상대가 되어보세요.
			</p>
		</div>
	</div>
);

export const IntroductionSection = ({ introduction }: { introduction: string }) => (
	<CardSection title="한 줄 소개">
		<p className="text-body1 font-medium break-keep text-gray-800">{introduction}</p>
	</CardSection>
);

export const InterestsSection = ({ interests }: { interests: string[] }) => (
	<CardSection title="관심사">
		<ul aria-label="관심사" className="flex flex-wrap gap-1.5">
			{interests.map((interest) => (
				<li
					key={interest}
					className="inline-flex h-6 items-center rounded-full bg-gray-100 px-2 text-caption1 font-semibold text-gray-700"
				>
					{interest}
				</li>
			))}
		</ul>
	</CardSection>
);

/** 또 만나고 싶어요 % (N명 중 M명) · 커피챗 매칭률 % (보통 N시간 안에 답해요) */
export const HistoryStats = ({
	revisit,
	matching,
}: Pick<CoffeeChatDipperHistory, 'revisit' | 'matching'>) => (
	<dl className="flex items-center gap-3 rounded-[20px] bg-gray-50 px-4 py-3">
		<StatItem
			label="또 만나고 싶어요"
			value={`${revisit.percent}%`}
			description={`${revisit.total}명 중 ${revisit.count}명`}
		/>
		<span aria-hidden="true" className="h-14 w-px shrink-0 bg-gray-500/[0.13]" />
		<StatItem
			label="커피챗 매칭률"
			value={`${matching.percent}%`}
			description={formatResponseTime(matching.averageResponseMinutes)}
		/>
	</dl>
);

const StatItem = ({
	label,
	value,
	description,
}: {
	label: string;
	value: string;
	description: string | null;
}) => (
	<div className="flex min-w-0 flex-1 flex-col gap-1">
		<dt className="text-caption1 font-medium text-gray-500">{label}</dt>
		<dd className="flex flex-col">
			<span className="text-headline1 font-semibold text-[#160042]">{value}</span>
			{description ? (
				<span className="text-caption1 font-normal text-gray-400">{description}</span>
			) : null}
		</dd>
	</div>
);

export const AvailableTimesSection = ({
	availableTimes,
}: {
	availableTimes: CoffeeChatAvailableTime[];
}) => (
	<CardSection title="커피챗 가능한 시간">
		<ul className="flex flex-col gap-2">
			{availableTimes.map((availableTime) => {
				const label = formatAvailableTime(availableTime);
				return (
					<li
						key={label}
						className="flex h-[42px] items-center gap-2 rounded-xl bg-gray-50 px-4 text-body2 font-medium tracking-[-0.02em] text-gray-800"
					>
						<ClockIcon className="text-coffeechat-muted shrink-0" />
						<span className="truncate">{label}</span>
					</li>
				);
			})}
		</ul>
	</CardSection>
);

export const ReviewSummarySection = ({
	reviewSummary,
}: {
	reviewSummary: NonNullable<CoffeeChatDipperHistory['reviewSummary']>;
}) => (
	<CardSection title="한 줄 후기 요약" caption={`후기 ${reviewSummary.reviewCount}개 기준`}>
		<figure className="bg-coffeechat-event flex flex-col gap-3 rounded-[18px] p-4">
			<QuoteIcon className="text-[#5E83FE]" />
			<blockquote className="text-[14px] leading-[22px] font-medium break-keep text-gray-800">
				{reviewSummary.text}
			</blockquote>
		</figure>
	</CardSection>
);

/** 받은 키워드 5개를 고른 비율만큼 막대로 보여주고, 1위만 강조해요. */
export const KeywordsSection = ({
	keywords,
}: {
	keywords: CoffeeChatDipperHistory['keywords'];
}) => {
	const sortedStats = sortKeywordStats(keywords.stats);

	return (
		<CardSection title="받은 키워드" caption={`${keywords.reviewerCount}명이 고른 비율`}>
			<ul aria-label="받은 키워드" className="flex flex-col gap-3">
				{sortedStats.map(({ keyword, percent }, index) => {
					const isTop = index === 0 && percent > 0;
					const label = COFFEE_CHAT_REVIEW_KEYWORD_LABELS[keyword];
					return (
						<li key={keyword} className="flex items-center gap-3 py-2">
							<KeywordIcon keyword={keyword} />
							<div className="flex min-w-0 flex-1 flex-col gap-2">
								<div className="flex items-center gap-2 text-body2">
									<span
										className={cn(
											'flex-1 truncate',
											isTop
												? 'font-semibold text-gray-900'
												: 'font-medium tracking-[-0.02em] text-gray-800',
										)}
									>
										{label}
									</span>
									<span
										className={cn(
											'shrink-0',
											isTop ? 'font-bold text-[#5E83FE]' : 'font-semibold text-gray-500',
										)}
									>
										{percent}%
									</span>
								</div>
								<div aria-hidden="true" className="h-1.5 overflow-hidden rounded-[3px] bg-gray-100">
									<div
										className={cn(
											'h-full rounded-[3px]',
											isTop ? 'bg-coffeechat-keyword-bar' : 'bg-coffeechat-bar',
										)}
										style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
									/>
								</div>
							</div>
						</li>
					);
				})}
			</ul>
		</CardSection>
	);
};

const CardSection = ({
	title,
	caption,
	children,
}: {
	title: string;
	caption?: string;
	children: ReactNode;
}) => (
	<section className="flex flex-col gap-3">
		<div className="flex items-center justify-between gap-2">
			<h2 className="text-title2 font-bold text-gray-900">{title}</h2>
			{caption ? (
				<span className="shrink-0 text-caption1 font-medium text-gray-400">{caption}</span>
			) : null}
		</div>
		{children}
	</section>
);
