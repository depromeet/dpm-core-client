import type { ReactNode } from 'react';
import * as RadioGroup from '@radix-ui/react-radio-group';
import type { AttendanceStatus } from '@dpm-core/api';
import { Button } from '@dpm-core/shared';

import { AttendanceStatusLabel } from '@/components/attendance';
import { ATTENDANCE_STATUS_OPTIONS } from '@/constants/attendance';
import { formatISOStringToFullDateString } from '@/lib/date';

interface AttendanceStatusSectionProps {
	isEditMode: boolean;
	selectedStatus: AttendanceStatus;
	originalStatus: AttendanceStatus;
	attendedAt: string | null;
	updatedAt: string | null;
	onStatusChange: (status: AttendanceStatus) => void;
	onSave: () => void;
	onCancel: () => void;
	onEdit: () => void;
	isSaveDisabled: boolean;
	isSaving: boolean;
	absenceReason?: string | null;
	absenceReasonReview?: ReactNode;
	absenceReasonBadge?: ReactNode;
}

export const AttendanceStatusSection = ({
	isEditMode,
	selectedStatus,
	originalStatus,
	attendedAt,
	updatedAt,
	onStatusChange,
	onSave,
	onCancel,
	onEdit,
	isSaveDisabled,
	isSaving,
	absenceReason,
	absenceReasonReview,
	absenceReasonBadge,
}: AttendanceStatusSectionProps) => {
	return (
		<section className="mb-6">
			<div className="mb-3 flex items-center justify-between">
				<h3 className="text-body1 font-semibold text-label-normal">출석 정보</h3>
				{updatedAt && (
					<p className="text-xs font-medium text-label-subtle">
						{formatISOStringToFullDateString(updatedAt)} 저장됨
					</p>
				)}
			</div>
			{isEditMode ? (
				<>
					<RadioGroup.Root
						value={selectedStatus}
						className="flex w-full rounded-lg border border-line-normal"
						onValueChange={(value) => onStatusChange(value as AttendanceStatus)}
					>
						{ATTENDANCE_STATUS_OPTIONS.map((status) => (
							<RadioGroup.Item
								disabled={isSaving}
								key={status.value}
								value={status.value}
								className="flex-1 px-3 py-2.5 text-label-assistive data-[state=checked]:bg-primary-extralight data-[state=checked]:text-primary-normal"
							>
								<span className="text-body2 font-normal whitespace-nowrap">{status.label}</span>
							</RadioGroup.Item>
						))}
					</RadioGroup.Root>
					<div className="mt-3 flex gap-2">
						<Button
							variant="none"
							size="none"
							onClick={onSave}
							disabled={isSaveDisabled}
							loading={isSaving}
							className="rounded-lg bg-gray-800 px-4 py-3 text-body2 font-medium text-white disabled:opacity-50"
						>
							저장하기
						</Button>
						<Button
							variant="none"
							size="none"
							onClick={onCancel}
							disabled={isSaving}
							className="rounded-lg bg-gray-100 px-4 py-3 text-body2 font-medium"
						>
							취소
						</Button>
					</div>
				</>
			) : (
				<>
					<div className="flex flex-col gap-3 rounded-lg bg-background-subtle px-5 py-4">
						<div className="flex items-center gap-4">
							<p className="w-20 text-body2 font-medium text-label-assistive">출석 상태</p>
							<div className="flex items-center gap-2">
								<AttendanceStatusLabel status={originalStatus} />
								{absenceReasonBadge}
							</div>
						</div>
						<div className="flex items-center gap-4">
							<p className="w-20 text-body2 font-medium text-label-assistive">출석 시간</p>
							<p className="text-body2 font-medium text-label-normal">
								{formatISOStringToFullDateString(attendedAt)}
							</p>
						</div>
						<div className="flex gap-4">
							<p className="w-20 shrink-0 text-body2 font-medium text-label-assistive">결석 사유</p>
							<div className="min-w-0 flex-1">
								<p className="text-body2 font-medium wrap-break-word text-label-normal">
									{absenceReason ?? '-'}
								</p>
								{absenceReasonReview}
							</div>
						</div>
					</div>
					<Button
						variant="none"
						size="none"
						onClick={onEdit}
						className="mt-3 rounded-lg border border-line-normal bg-white px-4 py-3 text-body2 font-medium"
					>
						수정
					</Button>
				</>
			)}
		</section>
	);
};
