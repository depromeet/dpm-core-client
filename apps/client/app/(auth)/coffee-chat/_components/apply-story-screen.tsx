'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { cn } from '@dpm-core/shared';

import { useKeyboardInset } from '@/hooks/use-keyboard-inset';

import { APPLY_STORY_MAX_LENGTH, isApplyStoryFilled } from '../_lib/apply';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { useApplyFlow } from './apply-flow-provider';
import { ApplyAppBar, ApplyStepIndicator } from './apply-step-header';

/**
 * 커피챗 신청 1/2 · 나누고 싶은 이야기 (SEC-02-F01 ~ F02)
 * 한 글자 이상 쓰면 [다음]이 켜지고, 입력하는 동안에는 [다음]을 키보드 위에 붙여요.
 */
export const ApplyStoryScreen = () => {
	const router = useRouter();
	const { partner, draft, updateDraft } = useApplyFlow();
	const [isFocused, setIsFocused] = useState(false);
	const keyboardInset = useKeyboardInset();
	const fieldId = useId();
	const countId = useId();

	const canProceed = isApplyStoryFilled(draft.story);

	const handleNextClick = () => {
		if (!canProceed) return;
		router.push(COFFEE_CHAT_ROUTES.applySchedule(partner.memberId));
	};

	return (
		<div
			className="pt-safe-area flex h-dvh flex-col bg-white"
			style={{ paddingBottom: keyboardInset }}
		>
			<ApplyAppBar fallbackHref={COFFEE_CHAT_ROUTES.dipperCard(partner.memberId)} />
			<main className="scrollbar-hide flex flex-1 flex-col gap-6 overflow-auto px-5 pt-5 pb-6">
				<div className="flex flex-col gap-4">
					<ApplyStepIndicator step={1} />
					<div className="flex flex-col gap-2">
						<h1 className="text-headline1 font-bold break-keep text-gray-900">
							{partner.name}님과
							<br />
							어떤 이야기를 나누고 싶나요?
						</h1>
						<p className="text-body1 font-medium text-gray-500">
							적어두면 상대가 미리 준비해올 수 있어요.
						</p>
					</div>
				</div>
				<div
					className={cn(
						'flex h-[168px] shrink-0 flex-col gap-2 rounded-2xl border-[1.5px] bg-white p-4 transition-colors',
						isFocused ? 'border-[#160042]' : 'border-gray-200',
					)}
				>
					<label htmlFor={fieldId} className="sr-only">
						나누고 싶은 이야기
					</label>
					<textarea
						id={fieldId}
						value={draft.story}
						maxLength={APPLY_STORY_MAX_LENGTH}
						placeholder="예) 포트폴리오 구성, 요즘 하는 작업, 현업 이야기"
						aria-describedby={countId}
						onChange={(event) => updateDraft({ story: event.target.value })}
						onFocus={() => setIsFocused(true)}
						onBlur={() => setIsFocused(false)}
						className="flex-1 resize-none bg-transparent text-body1 font-medium break-keep text-gray-900 outline-none placeholder:text-gray-400"
					/>
					<p id={countId} className="text-right text-caption1 font-medium text-gray-400">
						<span className="sr-only">글자 수 </span>
						{draft.story.length}/{APPLY_STORY_MAX_LENGTH}
					</p>
				</div>
			</main>
			{/* 입력 중에는 키보드 위에 꽉 찬 버튼으로 붙여요. */}
			<div
				className={cn(
					'shrink-0',
					isFocused ? 'px-0' : 'px-4 pt-3 pb-[calc(12px+var(--safe-area-inset-bottom))]',
				)}
			>
				<button
					type="button"
					disabled={!canProceed}
					onMouseDown={(event) => event.preventDefault()}
					onClick={handleNextClick}
					className={cn(
						'flex w-full cursor-pointer items-center justify-center text-body1 font-semibold transition-colors disabled:cursor-not-allowed',
						isFocused ? 'h-14' : 'h-12 rounded-lg',
						canProceed ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-400',
					)}
				>
					다음
				</button>
			</div>
		</div>
	);
};
