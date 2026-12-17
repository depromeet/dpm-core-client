'use client';

import { useRouter } from 'next/navigation';
import { useId } from 'react';

import { APPLY_STORY_MAX_LENGTH, isApplyStoryFilled } from '../_lib/apply';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { useApplyFlow } from './apply-flow-provider';
import { ApplyStepLayout } from './apply-step-layout';

/**
 * 커피챗 신청 1/3 · 나누고 싶은 이야기 (SEC-02-F01 ~ F02)
 * 한 글자 이상 쓰면 [다음]이 켜지고, 입력하는 동안에는 [다음]을 키보드 위에 붙여요.
 */
export const ApplyStoryScreen = () => {
	const router = useRouter();
	const { partner, draft, updateDraft } = useApplyFlow();
	const fieldId = useId();
	const countId = useId();

	const canProceed = isApplyStoryFilled(draft.story);

	const handleNextClick = () => {
		if (!canProceed) return;
		router.push(COFFEE_CHAT_ROUTES.applySchedule(partner.memberId));
	};

	return (
		<ApplyStepLayout
			step={1}
			fallbackHref={COFFEE_CHAT_ROUTES.dipperCard(partner.memberId)}
			title={
				<>
					{partner.name}님과
					<br />
					어떤 이야기를 나누고 싶나요?
				</>
			}
			description="적어두면 상대가 미리 준비해올 수 있어요."
			buttonLabel="다음"
			canProceed={canProceed}
			onNext={handleNextClick}
		>
			<div className="flex h-[168px] shrink-0 flex-col gap-2 rounded-2xl border-[1.5px] border-gray-200 bg-white p-4 transition-colors focus-within:border-[#160042]">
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
					className="flex-1 resize-none bg-transparent text-body1 font-medium break-keep text-gray-900 outline-none placeholder:text-gray-400"
				/>
				<p id={countId} className="text-right text-caption1 font-medium text-gray-400">
					<span className="sr-only">글자 수 </span>
					{draft.story.length}/{APPLY_STORY_MAX_LENGTH}
				</p>
			</div>
		</ApplyStepLayout>
	);
};
