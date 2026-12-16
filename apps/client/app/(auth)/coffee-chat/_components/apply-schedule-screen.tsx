'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';

import { ClockIcon, MapPinIcon } from '@/components/coffee-chat/icons';

import { APPLY_PLACE_MAX_LENGTH, isApplyScheduleFilled } from '../_lib/apply';
import type { CoffeeChatScheduleSelection } from '../_lib/apply-schedule';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { formatAvailableTime } from '../_lib/dipper-card';
import { useApplyFlow } from './apply-flow-provider';
import { ApplyStepLayout } from './apply-step-layout';
import { ProposalField } from './proposal-field';
import { SchedulePickerSheet } from './schedule-picker-sheet';

const PROPOSAL_INDEXES = [0, 1] as const;
type ProposalIndex = (typeof PROPOSAL_INDEXES)[number];

/**
 * 커피챗 신청 2/3 · 언제 만날까요? (SEC-02-F03 ~ F04)
 * 상대가 가능한 시간 안에서 제안 2개를 고르고 장소를 적으면 [다음]이 켜져요.
 */
export const ApplyScheduleScreen = () => {
	const router = useRouter();
	const { partner, draft, updateDraft } = useApplyFlow();
	const [editingIndex, setEditingIndex] = useState<ProposalIndex | null>(null);
	const placeId = useId();
	const noteId = useId();

	const canProceed = isApplyScheduleFilled(draft);

	const handleConfirmProposal = (index: ProposalIndex, selection: CoffeeChatScheduleSelection) => {
		const proposals = [...draft.proposals] as typeof draft.proposals;
		proposals[index] = selection;
		updateDraft({ proposals });
	};

	const handleNextClick = () => {
		if (!canProceed) return;
		router.push(COFFEE_CHAT_ROUTES.applyOpenChat(partner.memberId));
	};

	return (
		<ApplyStepLayout
			step={2}
			fallbackHref={COFFEE_CHAT_ROUTES.apply(partner.memberId)}
			title="언제 만날까요?"
			description={`${partner.name}님이 가능한 시간 중 2개를 골라주세요.`}
			buttonLabel="다음"
			canProceed={canProceed}
			onNext={handleNextClick}
			contentClassName="pt-3"
		>
			<div className="flex flex-col gap-4">
				<div className="flex items-start gap-2.5 rounded-[14px] bg-gray-50 px-4 py-3.5">
					<ClockIcon className="text-coffeechat-muted mt-px shrink-0" />
					<ul
						aria-label={`${partner.name}님이 가능한 시간`}
						className="text-body2 font-medium tracking-[-0.02em] text-gray-800"
					>
						{partner.availableTimes.map((availableTime) => {
							const label = formatAvailableTime(availableTime);
							return <li key={label}>{label}</li>;
						})}
					</ul>
				</div>

				<div className="flex flex-col gap-3">
					<div className="flex flex-col gap-6">
						{PROPOSAL_INDEXES.map((index) => (
							<ProposalField
								key={index}
								label={`제안 ${index + 1}`}
								value={draft.proposals[index]}
								describedBy={noteId}
								onOpen={() => setEditingIndex(index)}
							/>
						))}
					</div>
					<p id={noteId} className="text-caption1 font-normal text-gray-400">
						가능한 날짜 · 시간 안에서만 고를 수 있어요.
					</p>
				</div>

				<div className="flex flex-col gap-2 pt-2">
					<label htmlFor={placeId} className="text-body2 font-medium text-gray-600">
						장소
					</label>
					<div className="flex h-12 items-center gap-2 rounded-xl border border-gray-200 bg-white pr-3 pl-3.5 transition-colors focus-within:border-[#160042]">
						<MapPinIcon className="shrink-0 text-gray-500" />
						<input
							id={placeId}
							value={draft.place}
							maxLength={APPLY_PLACE_MAX_LENGTH}
							placeholder="예) 강남역 2번 출구 근처 카페"
							onChange={(event) => updateDraft({ place: event.target.value })}
							className="min-w-0 flex-1 bg-transparent text-body1 font-medium text-gray-900 outline-none placeholder:text-gray-400"
						/>
					</div>
				</div>
			</div>

			<SchedulePickerSheet
				open={editingIndex !== null}
				onOpenChange={(open) => {
					if (!open) setEditingIndex(null);
				}}
				partnerName={partner.name}
				calendar={partner.slotCalendar}
				value={editingIndex === null ? null : draft.proposals[editingIndex]}
				excludedSelections={editingIndex === null ? [] : [draft.proposals[1 - editingIndex]]}
				onConfirm={(selection) => {
					if (editingIndex !== null) handleConfirmProposal(editingIndex, selection);
				}}
			/>
		</ApplyStepLayout>
	);
};
