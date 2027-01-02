'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { KeywordIcon } from '@/components/coffee-chat/keyword-icon';
import {
	getCoffeeChatHistoryDetailQuery,
	getCoffeeChatOverviewQuery,
} from '@/remotes/queries/coffee-chat';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import {
	COFFEE_CHAT_REVIEW_KEYWORD_LABELS,
	COFFEE_CHAT_REVIEW_KEYWORDS,
	type CoffeeChatReviewKeyword,
} from '../_lib/dipper-card';
import { getMockHistoryDetail } from '../_lib/mock-coffee-chat-history';
import {
	applyMockReviewToDetail,
	getMockReviewTargetStatus,
	markMockReviewWritten,
	mockSubmitCoffeeChatReview,
} from '../_lib/mock-review';
import {
	type CoffeeChatReviewTarget,
	REVIEW_COMMENT_MAX_LENGTH,
	type SubmitCoffeeChatReview,
	type SubmitCoffeeChatReviewRequest,
	THOUGHTFUL_REVIEW_LENGTH,
} from '../_lib/review';
import { IceLatteBackdrop } from './ice-latte-backdrop';

/**
 * 후기 작성 페이지 컨테이너 · 서버 API가 나오기 전까지 목 캐시로 이미 쓴 후기인지 판단하고,
 * 남긴 결과를 내 커피챗 지난 탭과 커피챗 상세에 바로 반영해요.
 */
export const ReviewPageContent = ({ target }: { target: CoffeeChatReviewTarget }) => {
	const queryClient = useQueryClient();
	const { data: overview } = useQuery(getCoffeeChatOverviewQuery);

	const handleSubmitted = (request: SubmitCoffeeChatReviewRequest) => {
		queryClient.setQueryData(getCoffeeChatOverviewQuery.queryKey, (current) =>
			markMockReviewWritten(current ?? overview, target.coffeeChatId),
		);
		queryClient.setQueryData(
			getCoffeeChatHistoryDetailQuery(target.coffeeChatId).queryKey,
			(current) => {
				const detail = current ?? getMockHistoryDetail(target.coffeeChatId);
				return detail ? applyMockReviewToDetail(detail, request, new Date().toISOString()) : detail;
			},
		);
	};

	return (
		<ReviewScreen
			target={{ ...target, status: getMockReviewTargetStatus(overview, target) }}
			onSubmitted={handleSubmitted}
		/>
	);
};

interface ReviewScreenProps {
	target: CoffeeChatReviewTarget;
	onSubmit?: SubmitCoffeeChatReview;
	/** 저장에 성공하면 불러요. 내 커피챗 · 커피챗 상세의 후기 상태를 고쳐요. */
	onSubmitted?: (request: SubmitCoffeeChatReviewRequest) => void;
}

type Attendance = 'attended' | 'no-show';

/** 아래 항목이 올라오는 모션 · fade-in + slide-up 16px · 250ms · ease-out (SEC-04-F02) */
const REVEAL_MOTION =
	'animate-in fade-in slide-in-from-bottom-4 duration-250 ease-out fill-mode-both motion-reduce:animate-none';
/** 키워드 칩은 40ms 간격으로 하나씩 올라와요. */
const CHIP_STAGGER_MS = 40;

/**
 * 커피챗 후기 (SEC-04) · 한 화면에서 진행 여부를 묻고, '네, 했어요'를 고르면
 * 키워드와 한 줄 후기가 아래에서 올라와요. '상대가 오지 않았어요'면 바로 노쇼로 저장할 수 있어요.
 */
export const ReviewScreen = ({
	target,
	onSubmit = mockSubmitCoffeeChatReview,
	onSubmitted,
}: ReviewScreenProps) => {
	const [isDone, setIsDone] = useState(target.status === 'WRITTEN');
	const [attendance, setAttendance] = useState<Attendance | null>(null);
	const [keywords, setKeywords] = useState<CoffeeChatReviewKeyword[]>([]);
	const [comment, setComment] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const isSubmittingRef = useRef(false);
	const { partner } = target;

	if (isDone) return <ReviewDone partnerName={partner.name} attendance={attendance} />;
	if (target.status === 'EXPIRED') return <ReviewExpired partnerName={partner.name} />;

	const canSubmit = attendance === 'no-show' || (attendance === 'attended' && keywords.length > 0);

	const submit = async () => {
		if (!canSubmit || isSubmittingRef.current) return;
		isSubmittingRef.current = true;
		setIsSubmitting(true);
		const request: SubmitCoffeeChatReviewRequest =
			attendance === 'no-show'
				? { coffeeChatId: target.coffeeChatId, attended: false }
				: {
						coffeeChatId: target.coffeeChatId,
						attended: true,
						keywords,
						comment: comment.trim() || null,
					};
		try {
			await onSubmit(request);
			onSubmitted?.(request);
			setIsDone(true);
		} catch {
			toast.error('후기를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
		} finally {
			isSubmittingRef.current = false;
			setIsSubmitting(false);
		}
	};

	return (
		<div className="flex min-h-dvh flex-col bg-white">
			<ReviewAppBar />
			<main className="flex flex-1 flex-col gap-6 px-5 pt-4 pb-6">
				<h1 className="text-headline2 font-bold text-gray-900">
					{partner.name}님과
					<br />
					커피챗을 진행했나요?
				</h1>
				<fieldset className="flex flex-col gap-2">
					<legend className="sr-only">진행 여부</legend>
					{(
						[
							['attended', '네, 했어요'],
							['no-show', '상대가 오지 않았어요'],
						] as const
					).map(([value, label]) => (
						<button
							key={value}
							type="button"
							aria-pressed={attendance === value}
							onClick={() => setAttendance(value)}
							className={cn(
								'h-12 cursor-pointer rounded-xl border text-body1 font-medium transition-colors',
								attendance === value
									? 'border-[#5E83FE] bg-[#EFF3FF] font-semibold text-[#3B5BDB]'
									: 'border-gray-200 text-gray-700',
							)}
						>
							{label}
						</button>
					))}
				</fieldset>
				{attendance === 'attended' ? (
					<ReviewForm
						keywords={keywords}
						onToggleKeyword={(keyword) =>
							setKeywords((current) =>
								current.includes(keyword)
									? current.filter((item) => item !== keyword)
									: [...current, keyword],
							)
						}
						comment={comment}
						onChangeComment={setComment}
					/>
				) : null}
			</main>
			<div className="sticky bottom-0 bg-white px-5 pt-3 pb-[calc(16px+var(--safe-area-inset-bottom))]">
				<button
					type="button"
					disabled={isSubmitting || !canSubmit}
					onClick={submit}
					className="h-12 w-full cursor-pointer rounded-xl bg-gray-900 text-body1 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
				>
					작성 완료
				</button>
			</div>
		</div>
	);
};

const ReviewForm = ({
	keywords,
	onToggleKeyword,
	comment,
	onChangeComment,
}: {
	keywords: CoffeeChatReviewKeyword[];
	onToggleKeyword: (keyword: CoffeeChatReviewKeyword) => void;
	comment: string;
	onChangeComment: (comment: string) => void;
}) => {
	const commentId = useId();

	return (
		<div className={cn('flex flex-col gap-8 pt-2', REVEAL_MOTION)}>
			<fieldset className="flex flex-col gap-3">
				<legend className="pb-3 text-title2 font-bold text-gray-900">어떤 점이 좋았나요?</legend>
				<div className="flex flex-wrap gap-2">
					{COFFEE_CHAT_REVIEW_KEYWORDS.map((keyword, index) => {
						const isSelected = keywords.includes(keyword);
						return (
							<button
								key={keyword}
								type="button"
								aria-pressed={isSelected}
								onClick={() => onToggleKeyword(keyword)}
								style={{ animationDelay: `${index * CHIP_STAGGER_MS}ms` }}
								className={cn(
									REVEAL_MOTION,
									'flex h-9 cursor-pointer items-center gap-1 rounded-full border px-3 text-body2 font-medium transition-colors',
									isSelected
										? 'border-[#5E83FE] bg-[#EFF3FF] text-[#3B5BDB]'
										: 'border-transparent bg-gray-50 text-gray-700',
								)}
							>
								<KeywordIcon keyword={keyword} size={16} />
								{COFFEE_CHAT_REVIEW_KEYWORD_LABELS[keyword]}
							</button>
						);
					})}
				</div>
			</fieldset>
			<div className="flex flex-col gap-3">
				<label htmlFor={commentId} className="text-title2 font-bold text-gray-900">
					한 줄 후기 <span className="text-body2 font-medium text-gray-400">(선택)</span>
				</label>
				<div className="flex flex-col rounded-2xl border border-gray-200 px-4 pt-3 pb-2 focus-within:border-gray-900">
					<textarea
						id={commentId}
						value={comment}
						maxLength={REVIEW_COMMENT_MAX_LENGTH}
						onChange={(event) => onChangeComment(event.target.value)}
						rows={4}
						placeholder="상대에게만 보여요. 고마웠던 점을 남겨주세요."
						className="resize-none text-body1 text-gray-900 placeholder:text-gray-400 focus:outline-none"
					/>
					<span className="self-end text-caption1 font-medium text-gray-400">
						{comment.length}/{REVIEW_COMMENT_MAX_LENGTH}
					</span>
				</div>
				<p className="flex items-center gap-1.5 rounded-xl bg-gray-50 px-3 py-2.5 text-caption1 font-medium text-gray-500">
					<span aria-hidden="true">🎁</span>
					{THOUGHTFUL_REVIEW_LENGTH}자 넘는 정성 후기는 매달 3명을 골라 커피를 보내요
				</p>
			</div>
		</div>
	);
};

/** 완료 화면에서 뒤로 가면 작성 화면이 아니라 커피챗 홈으로 가요. (SEC-04-F05) */
const useBackToCoffeeChatHome = () => {
	const router = useRouter();

	useEffect(() => {
		window.history.pushState(window.history.state, '');
		const handlePopState = () => router.replace(COFFEE_CHAT_ROUTES.home);
		window.addEventListener('popstate', handlePopState);
		return () => window.removeEventListener('popstate', handlePopState);
	}, [router]);
};

const ReviewDone = ({
	partnerName,
	attendance,
}: {
	partnerName: string;
	attendance: Attendance | null;
}) => {
	useBackToCoffeeChatHome();
	return <ReviewDoneView partnerName={partnerName} attendance={attendance} />;
};

const ReviewDoneView = ({
	partnerName,
	attendance,
}: {
	partnerName: string;
	attendance: Attendance | null;
}) => (
	<div className="pt-safe-area relative flex h-dvh flex-col overflow-hidden bg-[#02071C]">
		<IceLatteBackdrop tone="coffee" />
		<main className="relative flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center">
			<span className="flex size-10 items-center justify-center rounded-full bg-white text-gray-900">
				<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
					<path
						d="M5 10.5l3.2 3.2L15 6.8"
						stroke="currentColor"
						strokeWidth="2.4"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</span>
			<h1 className="text-headline1 font-bold text-white">후기를 남겼어요</h1>
			<p className="text-body1 font-medium text-white/70">
				{attendance === 'no-show'
					? '운영진이 확인할게요.'
					: attendance === 'attended'
						? `${partnerName}님에게 키워드와 한 줄 후기를 남겼어요.`
						: // 이미 남긴 후기를 다시 열었을 때는 무엇을 남겼는지 몰라서 단정하지 않아요.
							`${partnerName}님과의 커피챗 후기를 남겼어요.`}
			</p>
		</main>
		<div className="relative px-5 pb-[calc(16px+var(--safe-area-inset-bottom))]">
			<Link
				href={COFFEE_CHAT_ROUTES.home}
				replace
				className="flex h-12 items-center justify-center rounded-xl bg-white text-body1 font-semibold text-gray-900"
			>
				홈으로
			</Link>
		</div>
	</div>
);

const ReviewExpired = ({ partnerName }: { partnerName: string }) => (
	<div className="flex min-h-dvh flex-col bg-white">
		<ReviewAppBar />
		<main className="flex flex-1 flex-col items-center justify-center gap-2 px-5 text-center">
			<h1 className="text-title1 font-bold text-gray-900">후기 작성 기한이 지났어요</h1>
			<p className="text-body2 font-medium text-gray-500">
				{partnerName}님과의 커피챗 후기는 만남 다음 날부터 2일 동안 남길 수 있어요.
			</p>
		</main>
	</div>
);

const ReviewAppBar = () => {
	const router = useRouter();

	const handleCloseClick = () => {
		if (window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(COFFEE_CHAT_ROUTES.my);
	};

	return (
		<header className="relative flex h-12 shrink-0 items-center px-3">
			<button
				type="button"
				aria-label="닫기"
				onClick={handleCloseClick}
				className="flex size-8 cursor-pointer items-center justify-center text-gray-900"
			>
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path
						d="M18 6L6 18M6 6L18 18"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
					/>
				</svg>
			</button>
			<span className="absolute left-1/2 -translate-x-1/2 text-body1 font-bold text-gray-900">
				후기 작성
			</span>
		</header>
	);
};
