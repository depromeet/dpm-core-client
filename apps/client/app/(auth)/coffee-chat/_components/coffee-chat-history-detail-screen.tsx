'use client';

import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { Badge } from '@/components/coffee-chat/badge';
import { MapPinIcon } from '@/components/coffee-chat/icons';
import { KeywordIcon } from '@/components/coffee-chat/keyword-icon';
import { PartSymbol } from '@/components/coffee-chat/part-symbol';
import { getCoffeeChatHistoryDetailQuery } from '@/remotes/queries/coffee-chat';

import {
	type CoffeeChatHistoryDetail,
	type CoffeeChatReview,
	formatHistoryDate,
	formatHistoryDateTime,
	getQuestionTitle,
} from '../_lib/coffee-chat-history';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { COFFEE_CHAT_REVIEW_KEYWORD_LABELS } from '../_lib/dipper-card';
import { formatPartLabel } from '../_lib/format';

/** 지난 커피챗 상세 · 만남 정보 → 궁금한 점 → 내가 남긴 후기 → 상대가 남긴 후기 순이에요. */
export const CoffeeChatHistoryDetailScreen = ({ detail }: { detail: CoffeeChatHistoryDetail }) => {
	const { partner, myReview, partnerReview } = detail;

	return (
		<div className="flex min-h-dvh flex-col bg-white">
			<HistoryDetailAppBar />
			<main className="flex flex-1 flex-col pb-10">
				<div className="flex flex-col gap-6 px-4 pt-2 pb-6">
					<MeetingCard detail={detail} />
					<DetailSection title={getQuestionTitle(detail)}>
						<TextCard text={detail.question.text} date={detail.question.askedAt} />
					</DetailSection>
				</div>
				<hr aria-hidden="true" className="h-2 border-0 bg-gray-50" />
				<div className="flex flex-col gap-6 px-4 pt-6">
					<DetailSection title="내가 남긴 후기">
						{myReview.status === 'WRITTEN' ? <ReviewContent review={myReview.review} /> : null}
						{myReview.status === 'PENDING' ? (
							<div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-gray-200 px-4 py-5 text-center">
								<p className="text-body1 font-semibold text-gray-900">
									{partner.name}님과의 커피챗은 어땠나요?
								</p>
								<p className="text-caption1 font-medium text-gray-500">후기를 작성해주세요.</p>
								<Link
									href={COFFEE_CHAT_ROUTES.review(detail.coffeeChatId)}
									className="mt-2 rounded-full bg-gray-900 px-3 py-1.5 text-body2 font-semibold text-white"
								>
									후기 작성
								</Link>
							</div>
						) : null}
						{myReview.status === 'EXPIRED' ? <NoticeCard title="후기를 남기지 않았어요" /> : null}
						{myReview.status === 'NO_SHOW' ? (
							<NoticeCard
								title="상대가 오지 않았다고 알렸어요"
								description="운영진이 확인할게요."
							/>
						) : null}
					</DetailSection>
					<DetailSection title={`${partner.name}님이 남긴 후기`}>
						{partnerReview.status === 'WRITTEN' ? (
							<ReviewContent review={partnerReview.review} />
						) : null}
						{partnerReview.status === 'WAITING' ? (
							<NoticeCard
								title="아직 받은 후기가 없어요"
								description={`${partner.name}님이 후기를 남기면 알림으로 알려드릴게요`}
							/>
						) : null}
						{partnerReview.status === 'EXPIRED' ? (
							<NoticeCard title="후기를 남기지 않았어요" />
						) : null}
					</DetailSection>
				</div>
			</main>
		</div>
	);
};

const MeetingCard = ({ detail }: { detail: CoffeeChatHistoryDetail }) => {
	const { partner, direction } = detail;

	return (
		<section aria-label="만남 정보" className="flex flex-col rounded-xl bg-gray-50 px-4">
			<div className="flex flex-col gap-1 py-4">
				<p className="text-title2 font-bold text-gray-900">
					{formatHistoryDateTime(detail.scheduledAt)}
				</p>
				<p className="flex items-center gap-1 text-caption1 font-medium text-gray-500">
					<MapPinIcon className="size-3.5 shrink-0" />
					{detail.place}
				</p>
			</div>
			<div className="flex items-center gap-2 border-t border-gray-100 py-3">
				<PartSymbol part={partner.part} size={20} />
				<span className="text-body2 font-semibold text-gray-900">{partner.name}님</span>
				<span className="text-caption1 font-medium text-gray-500">
					{formatPartLabel(partner.part)} · {partner.teamNumber}팀
				</span>
				<Badge shape="round" tone={direction === 'RECEIVED' ? 'info' : 'neutral'}>
					{direction === 'RECEIVED' ? '받음' : '보냄'}
				</Badge>
			</div>
		</section>
	);
};

const DetailSection = ({ title, children }: { title: string; children: ReactNode }) => (
	<section aria-label={title} className="flex flex-col gap-3">
		<h2 className="text-body1 font-bold text-gray-900">{title}</h2>
		{children}
	</section>
);

const TextCard = ({ text, date }: { text: string; date: string }) => (
	<div className="flex flex-col gap-1.5 rounded-xl bg-gray-50 px-4 py-3.5">
		<p className="text-body2 font-medium break-keep whitespace-pre-line text-gray-900">{text}</p>
		<p className="text-caption1 font-medium text-gray-400">{formatHistoryDate(date)}</p>
	</div>
);

/** 키워드 칩과 한 줄 후기 · 읽기 전용이에요. 한 줄 후기는 선택이라 없으면 칩만 보여줘요. */
const ReviewContent = ({ review }: { review: CoffeeChatReview }) => (
	<div className="flex flex-col gap-2">
		<ul aria-label="고른 키워드" className="flex flex-wrap gap-1.5">
			{review.keywords.map((keyword) => (
				<li
					key={keyword}
					className="flex h-8 items-center gap-1 rounded-full bg-gray-50 px-3 text-caption1 font-medium text-gray-700"
				>
					<KeywordIcon keyword={keyword} size={16} />
					{COFFEE_CHAT_REVIEW_KEYWORD_LABELS[keyword]}
				</li>
			))}
		</ul>
		{review.comment ? (
			<TextCard text={review.comment} date={review.writtenAt} />
		) : (
			<p className="text-caption1 font-medium text-gray-400">
				{formatHistoryDate(review.writtenAt)}
			</p>
		)}
	</div>
);

const NoticeCard = ({ title, description }: { title: string; description?: string }) => (
	<div
		className={cn(
			'flex flex-col items-center gap-1 rounded-xl bg-gray-50 px-4 text-center',
			description ? 'py-4' : 'py-3.5',
		)}
	>
		<p className="text-body2 font-semibold text-gray-700">{title}</p>
		{description ? <p className="text-caption1 font-medium text-gray-500">{description}</p> : null}
	</div>
);

const HistoryDetailAppBar = () => {
	const router = useRouter();

	const handleBackClick = () => {
		if (window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(`${COFFEE_CHAT_ROUTES.my}?tab=history`);
	};

	return (
		<header className="relative flex h-12 shrink-0 items-center px-3">
			<button
				type="button"
				aria-label="뒤로 가기"
				onClick={handleBackClick}
				className="flex size-8 cursor-pointer items-center justify-center"
			>
				<ChevronLeft className="[&_path]:fill-gray-900" />
			</button>
			<h1 className="absolute left-1/2 -translate-x-1/2 text-body1 font-bold text-gray-900">
				커피챗 상세
			</h1>
		</header>
	);
};

/** 지난 커피챗 상세 컨테이너 · 불러오는 중 · 실패 · 없는 커피챗 화면을 그려요. */
export const CoffeeChatHistoryDetailContainer = ({ coffeeChatId }: { coffeeChatId: number }) => {
	const { data, isPending, isError, refetch, isRefetching } = useQuery(
		getCoffeeChatHistoryDetailQuery(coffeeChatId),
	);

	if (isPending) {
		return (
			<output aria-label="커피챗 상세를 불러오는 중" className="flex min-h-dvh flex-col bg-white">
				<HistoryDetailAppBar />
				<span className="mx-4 mt-2 block h-32 animate-pulse rounded-xl bg-gray-100" />
				<span className="mx-4 mt-6 block h-24 animate-pulse rounded-xl bg-gray-100" />
			</output>
		);
	}
	if (isError) {
		return (
			<div className="flex min-h-dvh flex-col bg-white">
				<HistoryDetailAppBar />
				<div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 text-center">
					<p className="text-body1 font-semibold text-gray-900">커피챗 상세를 불러오지 못했어요</p>
					<button
						type="button"
						disabled={isRefetching}
						onClick={() => refetch()}
						className="h-11 cursor-pointer rounded-xl bg-gray-900 px-5 text-body2 font-semibold text-white disabled:bg-gray-200 disabled:text-gray-400"
					>
						다시 불러오기
					</button>
				</div>
			</div>
		);
	}
	if (data === null) notFound();
	return <CoffeeChatHistoryDetailScreen detail={data} />;
};
