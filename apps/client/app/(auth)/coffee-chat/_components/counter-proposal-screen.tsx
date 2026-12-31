'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { toast } from '@dpm-core/shared';

import type { CoffeeChatProposals } from '../_lib/apply';
import type { CoffeeChatScheduleSelection, CoffeeChatSlotCalendar } from '../_lib/apply-schedule';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { mockCounterProposeRequest } from '../_lib/mock-received-request';
import type {
	CoffeeChatReceivedRequest,
	CounterProposeCoffeeChatRequest,
} from '../_lib/received-request';
import { ApplyStepLayout } from './apply-step-layout';
import { ProposalField } from './proposal-field';
import { SchedulePickerSheet } from './schedule-picker-sheet';

const PROPOSAL_INDEXES = [0, 1] as const;
type ProposalIndex = (typeof PROPOSAL_INDEXES)[number];

interface CounterProposalScreenProps {
	request: CoffeeChatReceivedRequest;
	/** 내가 가능한 시간에서 확정된 커피챗과 지난 시간을 뺀 슬롯 */
	calendar: CoffeeChatSlotCalendar;
	/** 서버 API가 나오기 전까지는 목 제안을 써요. */
	onCounterPropose?: CounterProposeCoffeeChatRequest;
}

/**
 * 다른 시간 제안하기 (SEC-05-F04)
 * 신청 2/3 일정 화면을 제안 모드로 다시 써요. 상대가 가능한 시간 안내와 장소 칸은 없고,
 * 신청자가 낸 제안과 같은 일시는 고를 수 없어요.
 */
export const CounterProposalScreen = ({
	request,
	calendar,
	onCounterPropose = mockCounterProposeRequest,
}: CounterProposalScreenProps) => {
	const router = useRouter();
	const [proposals, setProposals] = useState<CoffeeChatProposals>([null, null]);
	const [editingIndex, setEditingIndex] = useState<ProposalIndex | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const isSubmittingRef = useRef(false);
	const noteId = useId();

	const [first, second] = proposals;
	const canSubmit = Boolean(first && second);

	const handleConfirmProposal = (index: ProposalIndex, selection: CoffeeChatScheduleSelection) => {
		setProposals((previous) => {
			const next = [...previous] as CoffeeChatProposals;
			next[index] = selection;
			return next;
		});
	};

	const handleSubmit = async () => {
		if (!first || !second || isSubmittingRef.current) return;
		isSubmittingRef.current = true;
		setIsSubmitting(true);
		try {
			await onCounterPropose({ coffeeChatId: request.coffeeChatId, proposals: [first, second] });
			router.replace(`${COFFEE_CHAT_ROUTES.home}?toast=countered`);
		} catch {
			toast.error('제안을 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
		} finally {
			isSubmittingRef.current = false;
			setIsSubmitting(false);
		}
	};

	return (
		<ApplyStepLayout
			leading="close"
			fallbackHref={COFFEE_CHAT_ROUTES.request(request.coffeeChatId)}
			title="언제 만날까요?"
			description="제안할 시간 2개를 골라주세요."
			buttonLabel="완료"
			canProceed={canSubmit}
			isLoading={isSubmitting}
			onNext={handleSubmit}
			contentClassName="pt-3"
		>
			<div className="flex flex-col gap-3">
				<div className="flex flex-col gap-6">
					{PROPOSAL_INDEXES.map((index) => (
						<ProposalField
							key={index}
							label={`제안 ${index + 1}`}
							value={proposals[index]}
							describedBy={noteId}
							onOpen={() => setEditingIndex(index)}
						/>
					))}
				</div>
				<p id={noteId} className="text-caption1 font-normal text-gray-400">
					{request.applicant.name}님이 낸 제안과 같은 시간은 고를 수 없어요.
				</p>
			</div>

			<SchedulePickerSheet
				open={editingIndex !== null}
				onOpenChange={(open) => {
					if (!open) setEditingIndex(null);
				}}
				partnerName={request.applicant.name}
				note="흐린 날짜는 내가 만날 수 없는 날이에요."
				calendar={calendar}
				value={editingIndex === null ? null : proposals[editingIndex]}
				excludedSelections={
					editingIndex === null ? [] : [proposals[1 - editingIndex], ...request.proposals]
				}
				onConfirm={(selection) => {
					if (editingIndex !== null) handleConfirmProposal(editingIndex, selection);
				}}
			/>
		</ApplyStepLayout>
	);
};
