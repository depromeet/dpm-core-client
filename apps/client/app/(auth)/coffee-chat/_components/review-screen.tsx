'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { KeywordIcon } from '@/components/coffee-chat/keyword-icon';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import {
	COFFEE_CHAT_REVIEW_KEYWORD_LABELS,
	COFFEE_CHAT_REVIEW_KEYWORDS,
	type CoffeeChatReviewKeyword,
} from '../_lib/dipper-card';
import { mockSubmitCoffeeChatReview } from '../_lib/mock-review';
import {
	type CoffeeChatReviewTarget,
	REVIEW_COMMENT_MAX_LENGTH,
	type SubmitCoffeeChatReview,
	THOUGHTFUL_REVIEW_LENGTH,
} from '../_lib/review';
import { IceLatteBackdrop } from './ice-latte-backdrop';

interface ReviewScreenProps {
	target: CoffeeChatReviewTarget;
	onSubmit?: SubmitCoffeeChatReview;
}

type ReviewStep = 'attendance' | 'review' | 'done';
type Attendance = 'attended' | 'no-show';

/**
 * 커피챗 후기 (SEC-04) · 진행 여부를 먼저 묻고, 만났으면 키워드와 한 줄 후기를 받아요.
 * 상대가 오지 않았으면 바로 노쇼로 저장해요.
 */
export const ReviewScreen = ({
	target,
	onSubmit = mockSubmitCoffeeChatReview,
}: ReviewScreenProps) => {
	const [step, setStep] = useState<ReviewStep>(target.status === 'WRITTEN' ? 'done' : 'attendance');
	const [attendance, setAttendance] = useState<Attendance | null>(null);
	const [keywords, setKeywords] = useState<CoffeeChatReviewKeyword[]>([]);
	const [comment, setComment] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const isSubmittingRef = useRef(false);
	const { partner } = target;

	if (target.status === 'EXPIRED') return <ReviewExpired partnerName={partner.name} />;
	if (step === 'done') return <ReviewDone partnerName={partner.name} attendance={attendance} />;

	const submit = async () => {
		if (isSubmittingRef.current) return;
		isSubmittingRef.current = true;
		setIsSubmitting(true);
		try {
			await onSubmit(
				attendance === 'no-show'
					? { coffeeChatId: target.coffeeChatId, attended: false }
					: {
							coffeeChatId: target.coffeeChatId,
							attended: true,
							keywords,
							comment: comment.trim() || null,
						},
			);
			setStep('done');
		} catch {
			toast.error('후기를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
		} finally {
			isSubmittingRef.current = false;
			setIsSubmitting(false);
		}
	};

	const handleAttendanceDone = () => {
		if (attendance === 'attended') {
			setStep('review');
			return;
		}
		void submit();
	};

	return (
		<div className="flex min-h-dvh flex-col bg-white">
			<ReviewAppBar />
			{step === 'attendance' ? (
				<main className="flex flex-1 flex-col gap-6 px-5 pt-4">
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
				</main>
			) : (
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
			)}
			<div className="sticky bottom-0 bg-white px-5 pt-3 pb-[calc(16px+var(--safe-area-inset-bottom))]">
				<button
					type="button"
					disabled={
						isSubmitting || (step === 'attendance' ? attendance === null : keywords.length === 0)
					}
					onClick={step === 'attendance' ? handleAttendanceDone : submit}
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
		<main className="flex flex-1 flex-col gap-8 px-5 pt-4 pb-6">
			<fieldset className="flex flex-col gap-3">
				<legend className="pb-3 text-title2 font-bold text-gray-900">어떤 점이 좋았나요?</legend>
				<div className="flex flex-wrap gap-2">
					{COFFEE_CHAT_REVIEW_KEYWORDS.map((keyword) => {
						const isSelected = keywords.includes(keyword);
						return (
							<button
								key={keyword}
								type="button"
								aria-pressed={isSelected}
								onClick={() => onToggleKeyword(keyword)}
								className={cn(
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
		</main>
	);
};

const ReviewDone = ({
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
			<h1 className="text-headline1 font-bold text-white">
				{attendance === 'no-show' ? '알려줘서 고마워요' : '후기를 남겼어요'}
			</h1>
			<p className="text-body1 font-medium text-white/70">
				{attendance === 'no-show'
					? `${partnerName}님이 오지 않은 커피챗으로 기록했어요.`
					: `${partnerName}님에게 키워드와 한 줄 후기를 남겼어요.`}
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
