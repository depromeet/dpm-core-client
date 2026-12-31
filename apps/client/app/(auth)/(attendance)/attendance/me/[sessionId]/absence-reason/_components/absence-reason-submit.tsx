'use client';

import { useRouter } from 'next/navigation';
import { Fragment, Suspense, useState } from 'react';
import { ErrorBoundary } from '@suspensive/react';
import {
	QueryErrorResetBoundary,
	useMutation,
	useQueryClient,
	useSuspenseQueries,
} from '@tanstack/react-query';
import dayjs from 'dayjs';
import koreanLocale from 'dayjs/locale/ko';
import { HTTPError } from 'ky';
import type { ApiErrorReponse, ImageResponse, Session } from '@dpm-core/api';
import {
	Button,
	Divider,
	Label,
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
	toast,
} from '@dpm-core/shared';

import { LoadingBox } from '@/components/loading-box';
import { useImageUploads } from '@/hooks/use-image-uploads';
import { submitAbsenceReasonOptions } from '@/remotes/mutations/attendance';
import {
	getAttendanceMeBySessionIdOptions,
	getAttendanceMeOptions,
	getMyAbsenceReasonOptions,
} from '@/remotes/queries/attendance';
import { getSessionDetailQuery } from '@/remotes/queries/session';

import { AbsenceEvidenceField } from './absence-evidence-field';
import { SessionDetailErrorFallback } from './session-detail-error-fallback';

interface AbsenceReasonSubmitProps {
	sessionId: number;
}

export const AbsenceReasonSubmit = ({ sessionId }: AbsenceReasonSubmitProps) => {
	return (
		<QueryErrorResetBoundary>
			<ErrorBoundary fallback={SessionDetailErrorFallback}>
				<Suspense fallback={<LoadingBox />}>
					<AbsenceReasonSubmitContainer sessionId={sessionId} />
				</Suspense>
			</ErrorBoundary>
		</QueryErrorResetBoundary>
	);
};

const AbsenceReasonSubmitContainer = ({ sessionId }: AbsenceReasonSubmitProps) => {
	const [{ data: sessionDetail }, { data: myAbsenceReason }] = useSuspenseQueries({
		queries: [getSessionDetailQuery(sessionId), getMyAbsenceReasonOptions({ sessionId })],
	});

	const session = sessionDetail.data;
	const myAbsenceReasonData = myAbsenceReason.data;
	const isApproved = myAbsenceReasonData?.status === 'APPROVED';

	return (
		// 제출 버튼을 위한 하단 여백
		<main className="pb-24">
			<SessionInfoCard
				week={session.week}
				name={session.name}
				date={session.date}
				place={session.place}
				isOnline={session.isOnline}
			/>
			<Divider className="my-0.5 bg-line-normal" />
			<AbsenceSubmitForm
				key={sessionId}
				isEditing={myAbsenceReasonData != null}
				isApproved={isApproved}
				defaultContents={myAbsenceReasonData?.contents ?? ''}
				defaultImages={myAbsenceReasonData?.images ?? []}
				sessionId={sessionId}
			/>
		</main>
	);
};

type SessionInfoCardProps = Pick<Session, 'week' | 'name' | 'date' | 'place' | 'isOnline'>;

function SessionInfoCard({ week, name, date, place, isOnline }: SessionInfoCardProps) {
	const rows = [
		{ label: '세션명', value: name },
		{ label: '세션 주차', value: `${week}주차` },
		{
			label: '세션 날짜',
			value: dayjs(date).locale(koreanLocale.name).format('YY.MM.DD (ddd) HH:mm'),
		},
		{ label: '세션 장소', value: isOnline ? '온라인' : place },
	];

	return (
		<section className="flex flex-col gap-4 px-4 py-5">
			<p className="text-title1 font-bold text-label-normal">결석 사유서 제출</p>
			<div className="flex flex-col gap-3 rounded-lg bg-background-subtle px-5 py-3 text-body2">
				{rows.map(({ label, value }) => (
					<div key={label} className="flex gap-4">
						<p className="w-17.5 shrink-0 font-medium text-label-assistive">{label}</p>
						<p className="min-w-0 flex-1 font-medium text-label-subtle">{value}</p>
					</div>
				))}
			</div>
		</section>
	);
}

interface AbsenceSubmitFormProps {
	isEditing: boolean;
	isApproved: boolean;
	sessionId: number;
	defaultContents: string;
	defaultImages: ImageResponse[];
}

const ABSENCE_REASON_GROUPS = [
	{
		label: '출석 인정',
		reasons: ['가족 결혼', '가족 장례', '본인 상견례'],
		guidance: '증빙을 제출하면 출석으로 인정돼요.',
	},
	{
		label: '지각 인정',
		reasons: ['코딩 테스트·취업 활동', '회사 출장·워크숍'],
		guidance:
			'증빙을 제출하면 취업 활동과 회사 출장·워크숍을 합쳐 2회까지 지각으로 처리돼요. 3회째부터는 결석으로 처리돼요.',
	},
];
const FORM_ID = 'absence-submit-form';
const ABSENCE_REASON_ID = 'absence-reason';

export function AbsenceSubmitForm({
	isEditing,
	isApproved,
	sessionId,
	defaultContents,
	defaultImages,
}: AbsenceSubmitFormProps) {
	const [contents, setContents] = useState(defaultContents);
	const { items, addFiles, remove, retry, imageIds, isReady } = useImageUploads(defaultImages);

	const router = useRouter();

	const queryClient = useQueryClient();
	const { mutate, isPending } = useMutation({
		...submitAbsenceReasonOptions(),
		onSuccess: async () => {
			toast.success(isEditing ? '결석 사유서를 수정했어요.' : '결석 사유서를 제출했어요.');

			// 내 출석 상태 무효화를 마치고 홈으로 이동
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: getAttendanceMeOptions().queryKey }),
				queryClient.invalidateQueries({
					queryKey: getAttendanceMeBySessionIdOptions({ sessionId }).queryKey,
				}),
				queryClient.invalidateQueries({
					queryKey: getMyAbsenceReasonOptions({ sessionId }).queryKey,
				}),
			]);

			router.replace('/');
		},
		onError: async (error) => {
			if (error instanceof HTTPError) {
				try {
					const { message, code } = (await error.response.json()) as ApiErrorReponse;
					if (code === 'ATTENDANCE-400-05' || code === 'ATTENDANCE-400-08') {
						toast.error('중복된 이미지를 삭제한 뒤 다시 제출해 주세요.');
						return;
					}
					if (code === 'ATTENDANCE-409-03') {
						await queryClient.invalidateQueries({ queryKey: ['ATTENDANCE'] });
					}
					toast.error(message || '결석 사유서 제출에 실패했어요.');
				} catch {
					toast.error('운영진에게 문의해 주세요.');
				}
				return;
			}

			toast.error('네트워크 상태를 확인해 주세요.');
		},
	});

	const selectedReasonGroup = ABSENCE_REASON_GROUPS.find(({ reasons }) =>
		reasons.includes(contents),
	);
	const isDisabled = isPending || isApproved;
	const isInvalid = contents === '' || imageIds.length === 0 || !isReady || isDisabled;

	// DCQ-280
	// 기존에는 자유 형식의 입력 방식이었으나, 선택형이면 좋을 것 같다는 운영진 측 니즈에 따라 Select 형식으로 변경됨
	// 이에 따라 기존에 자유 형식으로 받았던 결석 사유인지 판단하는 로직임
	const hasLegacyReason =
		defaultContents !== '' &&
		!ABSENCE_REASON_GROUPS.some(({ reasons }) => reasons.includes(defaultContents));

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (isInvalid) {
			return;
		}

		mutate({ sessionId, contents, imageIds });
	};

	return (
		<section>
			<form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 py-5">
				<div className="flex flex-col gap-2">
					<Label htmlFor={ABSENCE_REASON_ID} className="items-start gap-0.5">
						결석 사유
						<span aria-hidden="true" className="mt-0.5 size-1 rounded-full bg-red-400" />
					</Label>
					<Select value={contents} onValueChange={setContents} disabled={isDisabled} required>
						<SelectTrigger id={ABSENCE_REASON_ID} className="w-full">
							<SelectValue className="min-w-0" placeholder="결석 사유를 선택해 주세요">
								{contents && <span className="truncate">{contents}</span>}
							</SelectValue>
						</SelectTrigger>
						<SelectContent className="w-(--radix-select-trigger-width)">
							{ABSENCE_REASON_GROUPS.map(({ label, reasons }, index) => (
								<Fragment key={label}>
									{index > 0 && <SelectSeparator className="mx-0 my-2 bg-line-normal" />}
									<SelectGroup>
										<SelectLabel className="font-semibold text-label-assistive">
											{label}
										</SelectLabel>
										{reasons.map((reason) => (
											<SelectItem key={reason} value={reason}>
												{reason}
											</SelectItem>
										))}
									</SelectGroup>
								</Fragment>
							))}
							{hasLegacyReason && (
								<>
									<SelectSeparator className="mx-0 my-2 bg-line-normal" />
									<SelectGroup>
										<SelectLabel className="font-semibold text-label-assistive">
											기존 사유
										</SelectLabel>
										<SelectItem className="wrap-anywhere whitespace-normal" value={defaultContents}>
											{defaultContents}
										</SelectItem>
									</SelectGroup>
								</>
							)}
						</SelectContent>
					</Select>
					{selectedReasonGroup && (
						<p className="text-caption1 text-label-assistive">{selectedReasonGroup.guidance}</p>
					)}
				</div>
				<AbsenceEvidenceField
					items={items}
					onAddFiles={addFiles}
					onRemove={remove}
					onRetry={retry}
					disabled={isDisabled}
				/>
			</form>
			<div className="fixed right-0 bottom-0 left-0 z-10 mx-auto max-w-lg bg-background-normal px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">
				<Button
					type="submit"
					disabled={isInvalid}
					form={FORM_ID}
					variant="secondary"
					size="lg"
					className="w-full"
					loading={isPending}
				>
					{isEditing ? '수정 완료' : '제출하기'}
				</Button>
			</div>
		</section>
	);
}
