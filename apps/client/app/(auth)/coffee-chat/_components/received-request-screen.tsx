'use client';

import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { ClockIcon, MapPinIcon } from '@/components/coffee-chat/icons';
import { PartSymbol } from '@/components/coffee-chat/part-symbol';
import { getCoffeeChatOverviewQuery } from '@/remotes/queries/coffee-chat';

import { type CoffeeChatScheduleSelection, formatScheduleDate } from '../_lib/apply-schedule';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { parseDipperLink } from '../_lib/dipper-card';
import { formatPartLabel } from '../_lib/format';
import { mockAcceptRequest, mockRejectRequest } from '../_lib/mock-received-request';
import {
	assertCanRespondToMockRequest,
	getMockReceivedRequestStatus,
	type MockRequestResponse,
	respondToMockRequest,
} from '../_lib/mock-response-flow';
import {
	type AcceptCoffeeChatRequest,
	type CoffeeChatApplicant,
	type CoffeeChatReceivedRequest,
	formatRemainingTime,
	type RejectCoffeeChatRequest,
} from '../_lib/received-request';
import { DipperLinkBadge } from './dipper-link-badge';
import { IceLatteBackdrop, ReceiptTornEdge } from './ice-latte-backdrop';
import { RejectRequestSheet, type RejectRequestSelection } from './reject-request-sheet';

const STATUS_MESSAGES = {
	CONFIRMED: '이미 수락한 신청이에요',
	REJECTED: '이미 거절한 신청이에요',
	EXPIRED: '만료된 신청이에요',
	CANCELED: '취소된 신청이에요',
} as const;

/**
 * 받은 신청 페이지 컨테이너예요. 서버 API가 나오기 전까지 목 캐시에서 신청 상태를 읽고,
 * 응답 결과를 같은 캐시에 남겨 커피챗 홈과 내 커피챗 목록에 바로 반영해요.
 */
export const ReceivedRequestPageContent = ({ request }: { request: CoffeeChatReceivedRequest }) => {
	const queryClient = useQueryClient();
	const { data: overview } = useQuery(getCoffeeChatOverviewQuery);
	const status = getMockReceivedRequestStatus(overview, request);
	if (status === null) notFound();

	const respond = async (send: () => Promise<void>, response: MockRequestResponse) => {
		// 다른 화면에서 이미 응답했다면 서버를 다시 부르지 않아요.
		const latest = queryClient.getQueryData(getCoffeeChatOverviewQuery.queryKey) ?? overview;
		assertCanRespondToMockRequest(latest, request.coffeeChatId);
		await send();
		queryClient.setQueryData(getCoffeeChatOverviewQuery.queryKey, (current) =>
			respondToMockRequest(current ?? latest, request.coffeeChatId, response),
		);
	};

	return (
		<ReceivedRequestScreen
			request={{ ...request, status }}
			onAccept={(params) =>
				respond(() => mockAcceptRequest(params), {
					status: 'CONFIRMED',
					selection: params.selection,
					place: request.place,
				})
			}
			onReject={(params) => respond(() => mockRejectRequest(params), { status: 'REJECTED' })}
		/>
	);
};

interface ReceivedRequestScreenProps {
	request: CoffeeChatReceivedRequest;
	/** 서버 API가 나오기 전까지는 목 응답을 써요. */
	onAccept?: AcceptCoffeeChatRequest;
	onReject?: RejectCoffeeChatRequest;
}

/**
 * 받은 신청 (SEC-05-F02)
 * 제안 1 · 2 중 만날 시간을 하나 고르면 [수락하기]가 켜져요.
 * 답장 기한이 지나거나 신청자가 취소했으면 버튼을 끄고 상태를 알려줘요.
 */
export const ReceivedRequestScreen = ({
	request,
	onAccept = mockAcceptRequest,
	onReject = mockRejectRequest,
}: ReceivedRequestScreenProps) => {
	const router = useRouter();
	const [selection, setSelection] = useState<CoffeeChatScheduleSelection | null>(null);
	const [isAccepting, setIsAccepting] = useState(false);
	const [isRejectSheetOpen, setIsRejectSheetOpen] = useState(false);
	const [isRejecting, setIsRejecting] = useState(false);
	const isAcceptingRef = useRef(false);
	const remaining = useRemainingTime(request.respondBy);

	const isExpired = request.status === 'EXPIRED' || remaining === 0;
	const closedStatus = request.status !== 'PENDING' ? request.status : isExpired ? 'EXPIRED' : null;
	const canRespond = closedStatus === null;

	const handleAccept = async () => {
		if (!selection || !canRespond || isAcceptingRef.current) return;
		isAcceptingRef.current = true;
		setIsAccepting(true);
		try {
			await onAccept({ coffeeChatId: request.coffeeChatId, selection });
			router.replace(`${COFFEE_CHAT_ROUTES.home}?toast=accepted`);
		} catch {
			toast.error('응답을 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
		} finally {
			isAcceptingRef.current = false;
			setIsAccepting(false);
		}
	};

	const handleReject = async ({ reason, customReason }: RejectRequestSelection) => {
		if (!canRespond || isRejecting) return;
		setIsRejecting(true);
		try {
			await onReject({ coffeeChatId: request.coffeeChatId, reason, customReason });
			router.replace(`${COFFEE_CHAT_ROUTES.home}?toast=rejected`);
		} catch {
			toast.error('응답을 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
			setIsRejecting(false);
		}
	};

	return (
		<div className="bg-coffeechat-navy pt-safe-area relative flex h-dvh flex-col overflow-hidden">
			<IceLatteBackdrop tone="lavender" />
			<header className="relative flex h-12 shrink-0 items-center justify-center pr-4 pl-3">
				<BackButton />
				<h1 className="text-body1 font-semibold text-white">받은 신청</h1>
			</header>

			<main className="scrollbar-hide relative flex flex-1 flex-col gap-3.5 overflow-auto px-4 pt-5">
				<ApplicantCard applicant={request.applicant} />
				<article aria-label="신청 내용">
					<div className="flex flex-col gap-3.5 rounded-t-md bg-white px-[18px] pt-[18px] pb-4">
						<ReceiptSection label="나누고 싶은 이야기">
							<p className="text-body2 font-medium tracking-[-0.02em] break-keep whitespace-pre-line text-gray-900">
								{request.story}
							</p>
						</ReceiptSection>
						<ReceiptSection label="만날 장소">
							<p className="flex items-center gap-1.5 text-body2 font-medium tracking-[-0.02em] text-gray-900">
								<MapPinIcon className="size-4 shrink-0" />
								{request.place}
							</p>
						</ReceiptSection>
						<hr className="border-t border-dashed border-gray-200" />
						<ProposalChoices
							proposals={request.proposals}
							value={selection}
							disabled={!canRespond}
							onChange={setSelection}
						/>
						<hr className="border-t border-dashed border-gray-200" />
						<div className="flex items-center justify-between">
							<span className="text-caption1 font-semibold text-gray-500">답장 기한까지</span>
							{closedStatus ? (
								<span className="text-body2 font-semibold text-gray-500">
									{STATUS_MESSAGES[closedStatus]}
								</span>
							) : (
								<span
									role="timer"
									aria-label="답장 기한까지 남은 시간"
									className="text-body2 font-semibold text-[#FF4848] tabular-nums"
								>
									{remaining === null ? '--:--' : formatRemainingTime(remaining)}
								</span>
							)}
						</div>
					</div>
					<ReceiptTornEdge width={343} />
				</article>
			</main>

			<div className="relative flex shrink-0 flex-col items-center gap-3 p-4 pb-[calc(16px+var(--safe-area-inset-bottom))]">
				<div className="flex w-full gap-2">
					<button
						type="button"
						disabled={!canRespond || isAccepting}
						onClick={() => setIsRejectSheetOpen(true)}
						className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-lg bg-white/12 text-body1 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
					>
						거절하기
					</button>
					<button
						type="button"
						disabled={!selection || !canRespond || isAccepting}
						aria-busy={isAccepting}
						onClick={handleAccept}
						className="text-coffeechat-ink flex h-12 flex-1 cursor-pointer items-center justify-center rounded-lg bg-white text-body1 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
					>
						{isAccepting ? '보내는 중' : '수락하기'}
					</button>
				</div>
				{canRespond && request.canCounterPropose ? (
					<Link
						href={COFFEE_CHAT_ROUTES.requestCounter(request.coffeeChatId)}
						className="pt-1.5 text-[13px] leading-5 font-medium text-white/80"
					>
						다른 시간 제안하기
					</Link>
				) : null}
			</div>

			<RejectRequestSheet
				open={isRejectSheetOpen}
				onOpenChange={setIsRejectSheetOpen}
				applicantName={request.applicant.name}
				isSubmitting={isRejecting}
				onConfirm={handleReject}
			/>
		</div>
	);
};

/** 신청자 명함을 유리 카드로 보여줘요. 누르면 신청자 명함으로 가요. */
const ApplicantCard = ({ applicant }: { applicant: CoffeeChatApplicant }) => {
	const { memberId, name, part, cohort, teamNumber, company, interests, introduction, links } =
		applicant;
	const meta = [company, `${cohort}기 ${teamNumber}팀`].filter(Boolean).join(' · ');
	const dipperLinks = links.flatMap((url) => parseDipperLink(url) ?? []);

	return (
		<section
			aria-label={`${name}님 명함`}
			className="relative flex shrink-0 flex-col gap-4 rounded-3xl border border-white/28 bg-[linear-gradient(135deg,rgb(255_255_255/0.26)_0%,rgb(255_255_255/0.08)_71%)] px-5 pt-5 pb-4 shadow-[0_12px_30px_rgb(0_0_0/0.25)] backdrop-blur-[12px]"
		>
			<Link
				href={`/coffee-chat/dippers/${memberId}`}
				aria-label={`${name}님 명함 보기`}
				className="absolute inset-0 rounded-3xl"
			/>
			<div className="flex flex-col gap-3">
				<div className="flex items-center gap-3.5">
					<PartSymbol part={part} size={52} />
					<div className="flex min-w-0 flex-col gap-0.5">
						<div className="flex items-center gap-2">
							<p className="truncate text-headline1 font-bold text-white">{name}</p>
							<span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#EFF3FF] px-2 text-caption1 font-semibold text-[#1821DD]">
								{formatPartLabel(part)}
							</span>
						</div>
						<p className="truncate text-body2 font-medium tracking-[-0.02em] text-white/72">
							{meta}
						</p>
					</div>
				</div>
				{interests.length > 0 ? (
					<div className="flex items-center gap-1.5">
						<span className="shrink-0 text-body2 font-medium tracking-[-0.02em] text-white/60">
							관심사
						</span>
						<ul aria-label="관심사" className="flex flex-wrap gap-1.5">
							{interests.map((interest) => (
								<li
									key={interest}
									className="inline-flex h-6 items-center rounded-full bg-white/14 px-2 text-caption1 font-semibold text-white"
								>
									{interest}
								</li>
							))}
						</ul>
					</div>
				) : null}
				{introduction ? (
					<p className="text-body1 font-medium break-keep text-white/95">“{introduction}”</p>
				) : null}
			</div>
			{dipperLinks.length > 0 ? (
				// 링크 배지는 카드 전체 링크 위에 올려서 따로 누를 수 있게 해요.
				<ul aria-label="링크" className="relative flex flex-wrap gap-2 py-[5px]">
					{dipperLinks.map((link) => (
						<li key={link.url} className="flex">
							<DipperLinkBadge link={link} />
						</li>
					))}
				</ul>
			) : null}
		</section>
	);
};

const ReceiptSection = ({ label, children }: { label: string; children: ReactNode }) => (
	<section className="flex flex-col gap-1.5">
		<h2 className="text-caption1 font-semibold text-gray-500">{label}</h2>
		{children}
	</section>
);

/** 제안 1 · 2 중 하나만 고를 수 있어요. */
const ProposalChoices = ({
	proposals,
	value,
	disabled,
	onChange,
}: {
	proposals: CoffeeChatScheduleSelection[];
	value: CoffeeChatScheduleSelection | null;
	disabled: boolean;
	onChange: (selection: CoffeeChatScheduleSelection) => void;
}) => {
	const labelId = useId();

	return (
		<fieldset aria-labelledby={labelId} disabled={disabled} className="flex flex-col gap-2">
			<legend id={labelId} className="mb-2 text-caption1 font-semibold text-gray-500">
				만날 시간을 골라주세요
			</legend>
			{proposals.map((proposal) => {
				const label = `${formatScheduleDate(proposal.date)} ${proposal.time}`;
				const checked = value?.date === proposal.date && value.time === proposal.time;
				return (
					<label
						key={label}
						className={cn(
							'flex h-[52px] cursor-pointer items-center gap-2.5 rounded-[14px] border px-3.5 transition-colors has-disabled:cursor-not-allowed has-disabled:opacity-60',
							checked ? 'border-coffeechat-event bg-coffeechat-event' : 'border-gray-200 bg-white',
						)}
					>
						<input
							type="radio"
							name="proposal"
							checked={checked}
							onChange={() => onChange(proposal)}
							className="sr-only"
						/>
						<ClockIcon className={cn('shrink-0', checked ? 'text-[#160042]' : 'text-gray-500')} />
						<span
							className={cn(
								'flex-1 text-body1',
								checked ? 'font-semibold text-gray-900' : 'font-medium text-gray-800',
							)}
						>
							{label}
						</span>
						<span
							aria-hidden="true"
							className={cn(
								'flex size-[22px] shrink-0 items-center justify-center rounded-full',
								checked ? 'bg-[#5E83FE]' : 'border-[1.5px] border-gray-200',
							)}
						>
							{checked ? (
								<svg width="14" height="14" viewBox="0 0 14 14" fill="none">
									<path
										d="M3 7.2L5.8 10L11 4.4"
										stroke="white"
										strokeWidth="1.75"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							) : null}
						</span>
					</label>
				);
			})}
		</fieldset>
	);
};

/** 답장 기한까지 남은 시간(ms)을 1초마다 다시 구해요. 화면에 붙기 전에는 null이에요. */
const useRemainingTime = (deadline: string) => {
	const [remaining, setRemaining] = useState<number | null>(null);

	useEffect(() => {
		const deadlineTime = new Date(deadline).getTime();
		const update = () => setRemaining(Math.max(0, deadlineTime - Date.now()));
		update();
		const timer = window.setInterval(update, 1000);
		return () => window.clearInterval(timer);
	}, [deadline]);

	return remaining;
};

const BackButton = () => {
	const router = useRouter();

	const handleBackClick = () => {
		if (window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(COFFEE_CHAT_ROUTES.home);
	};

	return (
		<button
			type="button"
			aria-label="뒤로 가기"
			onClick={handleBackClick}
			className="absolute left-3 flex size-8 cursor-pointer items-center justify-center"
		>
			<ChevronLeft className="[&_path]:fill-white" />
		</button>
	);
};
