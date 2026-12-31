'use client';

import { useRouter } from 'next/navigation';
import { useId } from 'react';
import { toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { isOpenChatUrl } from '../_lib/apply';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { useApplyFlow } from './apply-flow-provider';
import { ApplyStepLayout } from './apply-step-layout';

/**
 * 커피챗 신청 3/3 · 연락할 오픈채팅 링크
 * open.kakao.com 링크만 받고, [완료]를 누르면 신청을 보내요. 보내는 동안에는 다시 보낼 수 없어요.
 */
export const ApplyOpenChatScreen = () => {
	const router = useRouter();
	const { partner, draft, updateDraft, isSubmitting, submit } = useApplyFlow();
	const fieldId = useId();
	const noteId = useId();

	const hasValue = draft.openChatUrl.trim().length > 0;
	const isValid = isOpenChatUrl(draft.openChatUrl);
	const showError = hasValue && !isValid;

	const handleSubmit = async () => {
		if (!isValid) return;
		try {
			const submission = await submit();
			if (!submission) return;
			// 완료 화면에서 뒤로 가도 신청 화면으로 돌아오지 않게 바꿔서 가요.
			router.replace(COFFEE_CHAT_ROUTES.applyComplete(partner.memberId));
		} catch {
			toast.error('신청을 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
		}
	};

	return (
		<ApplyStepLayout
			step={3}
			fallbackHref={COFFEE_CHAT_ROUTES.applySchedule(partner.memberId)}
			title="연락할 오픈채팅을 알려주세요"
			description={`신청이 수락되면 ${partner.name}님에게만 링크가 보여요.`}
			buttonLabel="완료"
			canProceed={isValid}
			isLoading={isSubmitting}
			onNext={handleSubmit}
			contentClassName="pt-3"
		>
			<div className="flex flex-col gap-2">
				<label htmlFor={fieldId} className="text-body2 font-semibold text-gray-600">
					오픈채팅 링크
				</label>
				<input
					id={fieldId}
					type="url"
					inputMode="url"
					autoComplete="off"
					disabled={isSubmitting}
					value={draft.openChatUrl}
					placeholder="링크"
					aria-invalid={showError}
					aria-describedby={noteId}
					onChange={(event) => updateDraft({ openChatUrl: event.target.value })}
					className={cn(
						'h-12 rounded-xl border bg-white px-4 text-body1 font-medium text-gray-900 transition-colors outline-none placeholder:text-gray-400',
						showError ? 'border-red-400' : 'border-gray-200 focus:border-[#160042]',
					)}
				/>
				<p
					id={noteId}
					className={cn('text-caption1 font-normal', showError ? 'text-red-500' : 'text-gray-400')}
				>
					open.kakao.com 링크만 넣을 수 있어요.
				</p>
			</div>
		</ApplyStepLayout>
	);
};
