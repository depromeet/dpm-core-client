'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';

import { ClockIcon, MapPinIcon } from '@/components/coffee-chat/icons';

import { isApplyScheduleFilled } from '../_lib/apply';
import type { CoffeeChatScheduleSelection } from '../_lib/apply-schedule';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { formatAvailableTime } from '../_lib/dipper-card';
import { useApplyFlow } from './apply-flow-provider';
import { ApplyPlaceSheet } from './apply-place-sheet';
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
	const [isPlaceSheetOpen, setIsPlaceSheetOpen] = useState(false);
	const placeLabelId = useId();
	const noteId = useId();

	const availableSlotCount = partner.slotCalendar.availableDays.reduce(
		(count, day) => count + day.slots.filter((slot) => slot.available).length,
		0,
	);
	const hasEnoughSlots = availableSlotCount >= PROPOSAL_INDEXES.length;
	const canProceed = hasEnoughSlots && isApplyScheduleFilled(draft);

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
					{hasEnoughSlots ? (
						<ul
							aria-label={`${partner.name}님이 가능한 시간`}
							className="text-body2 font-medium tracking-[-0.02em] text-gray-800"
						>
							{partner.availableTimes.map((availableTime) => {
								const label = formatAvailableTime(availableTime);
								return <li key={label}>{label}</li>;
							})}
						</ul>
					) : (
						<output className="text-body2 font-medium text-gray-800">
							제안할 수 있는 시간이 2개 미만이에요. 나중에 다시 확인해 주세요.
						</output>
					)}
				</div>

				<div className="flex flex-col gap-3">
					<div className="flex flex-col gap-6">
						{PROPOSAL_INDEXES.map((index) => (
							<ProposalField
								key={index}
								label={`제안 ${index + 1}`}
								value={draft.proposals[index]}
								describedBy={noteId}
								disabled={!hasEnoughSlots}
								onOpen={() => setEditingIndex(index)}
							/>
						))}
					</div>
					<p id={noteId} className="text-caption1 font-normal text-gray-400">
						가능한 날짜 · 시간 안에서만 고를 수 있어요.
					</p>
				</div>

				<div className="flex flex-col gap-2 pt-2">
					<span id={placeLabelId} className="text-body2 font-medium text-gray-600">
						장소
					</span>
					<button
						type="button"
						aria-labelledby={placeLabelId}
						aria-haspopup="dialog"
						onClick={() => setIsPlaceSheetOpen(true)}
						className="flex h-12 items-center gap-2.5 rounded-xl border border-gray-200 px-4 text-left text-body1"
					>
						<MapPinIcon className="shrink-0 text-gray-500" />
						{draft.place ? (
							<span className="truncate font-medium text-gray-900">{draft.place}</span>
						) : (
							<span className="truncate text-gray-400">예) 강남역 2번 출구 근처 카페</span>
						)}
					</button>
				</div>
			</div>

			<ApplyPlaceSheet
				open={isPlaceSheetOpen}
				onOpenChange={setIsPlaceSheetOpen}
				value={draft.place}
				onSelect={(place) => updateDraft({ place })}
			/>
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
