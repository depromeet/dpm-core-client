'use client';

import { useId, useState } from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import {
	type CoffeeChatRejectReason,
	REJECT_REASON_LABELS,
	REJECT_REASON_MAX_LENGTH,
	REJECT_REASONS,
} from '../_lib/received-request';

export interface RejectRequestSelection {
	reason: CoffeeChatRejectReason | null;
	customReason: string | null;
}

interface RejectRequestSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	applicantName: string;
	isSubmitting: boolean;
	onConfirm: (selection: RejectRequestSelection) => void;
}

/**
 * 거절 시트 (SEC-05-F03)
 * 이유를 고르지 않아도 거절할 수 있고, 직접 입력을 고르면 아래에 입력칸이 열려요.
 * 직접 입력을 골랐는데 비어 있으면 [거절하기]가 꺼져요.
 */
export const RejectRequestSheet = ({
	open,
	onOpenChange,
	isSubmitting,
	...props
}: RejectRequestSheetProps) => (
	<Drawer
		open={open}
		// 보내는 동안에는 시트를 닫지 않아요.
		onOpenChange={(nextOpen) => {
			if (!isSubmitting) onOpenChange(nextOpen);
		}}
	>
		<DrawerContent className="inset-x-4 bottom-[calc(16px+var(--safe-area-inset-bottom))] mt-0 max-h-[85dvh] rounded-3xl bg-white shadow-[0_8px_32px_rgb(0_0_0/0.12)] data-[vaul-drawer-direction=bottom]:inset-x-4 data-[vaul-drawer-direction=bottom]:rounded-3xl">
			{open ? (
				<RejectRequestBody
					{...props}
					isSubmitting={isSubmitting}
					onClose={() => onOpenChange(false)}
				/>
			) : null}
		</DrawerContent>
	</Drawer>
);

const RejectRequestBody = ({
	applicantName,
	isSubmitting,
	onConfirm,
	onClose,
}: Omit<RejectRequestSheetProps, 'open' | 'onOpenChange'> & { onClose: () => void }) => {
	const [reason, setReason] = useState<CoffeeChatRejectReason | null>(null);
	const [customReason, setCustomReason] = useState('');
	const customFieldId = useId();
	const countId = useId();

	const isCustom = reason === 'CUSTOM';
	const canConfirm = !isCustom || customReason.trim().length > 0;

	const handleConfirm = () => {
		if (!canConfirm || isSubmitting) return;
		onConfirm({ reason, customReason: isCustom ? customReason.trim() : null });
	};

	return (
		<div className="flex flex-col gap-4 overflow-y-auto px-6 pt-7 pb-5">
			<div className="flex flex-col gap-1.5">
				<DrawerTitle className="text-title1 font-bold text-[#191F28]">
					{applicantName}님의 신청을 거절할까요?
				</DrawerTitle>
				<DrawerDescription className="text-body2 font-medium tracking-[-0.02em] text-[#6B7684]">
					이유를 골라주세요
				</DrawerDescription>
			</div>

			<fieldset className="flex flex-col gap-2">
				<legend className="sr-only">거절 이유</legend>
				<div className="flex flex-col">
					{REJECT_REASONS.map((value) => {
						const checked = reason === value;
						return (
							<label key={value} className="flex h-10 cursor-pointer items-center gap-2.5">
								<input
									type="radio"
									name="reject-reason"
									checked={checked}
									onChange={() => setReason(value)}
									className="peer sr-only"
								/>
								<span
									aria-hidden="true"
									className={cn(
										'flex size-4 shrink-0 items-center justify-center rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-[#5E83FE]/40',
										checked ? 'bg-[#5E83FE]' : 'border border-gray-500/20 bg-white',
									)}
								>
									{checked ? <span className="size-1.5 rounded-full bg-white" /> : null}
								</span>
								<span
									className={cn(
										'text-body1 text-[#191F28]',
										checked ? 'font-semibold' : 'font-medium',
									)}
								>
									{REJECT_REASON_LABELS[value]}
								</span>
							</label>
						);
					})}
				</div>
				{isCustom ? (
					<div className="flex h-[132px] flex-col gap-2 rounded-xl border border-gray-200 p-4 focus-within:border-[#160042]">
						<label htmlFor={customFieldId} className="sr-only">
							거절 이유 직접 입력
						</label>
						<textarea
							id={customFieldId}
							value={customReason}
							maxLength={REJECT_REASON_MAX_LENGTH}
							placeholder="거절 이유를 적어주세요"
							aria-describedby={countId}
							onChange={(event) => setCustomReason(event.target.value)}
							className="flex-1 resize-none bg-transparent text-body2 font-medium break-keep text-gray-900 outline-none placeholder:text-gray-400"
						/>
						<p id={countId} className="text-right text-caption1 font-medium text-gray-400">
							<span className="sr-only">글자 수 </span>
							{customReason.length}/{REJECT_REASON_MAX_LENGTH}
						</p>
					</div>
				) : null}
			</fieldset>

			<div className="flex gap-2">
				<button
					type="button"
					disabled={isSubmitting}
					onClick={onClose}
					className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-lg bg-gray-100 text-body1 font-semibold text-gray-800 disabled:cursor-not-allowed"
				>
					닫기
				</button>
				<button
					type="button"
					disabled={!canConfirm || isSubmitting}
					aria-busy={isSubmitting}
					onClick={handleConfirm}
					className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-lg bg-[#F04452] text-body1 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
				>
					{isSubmitting ? '보내는 중' : '거절하기'}
				</button>
			</div>
		</div>
	);
};
