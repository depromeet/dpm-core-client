'use client';

import Link from 'next/link';
import { useId } from 'react';
import { toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import {
	type CoffeeChatApplyAvailability,
	type DipperCardSource,
	getDipperCardCtaButtons,
} from '../_lib/dipper-card';

const ROLLING_PAPER_URL =
	process.env.NEXT_PUBLIC_ROLLING_PAPER_URL ||
	(process.env.NODE_ENV === 'development' ? 'https://local-core.depromeet.com:3011' : '');

const CTA_BUTTON_CLASS_NAME =
	'flex h-12 w-full items-center justify-center rounded-lg px-4 text-body1 font-semibold';

/** 롤링페이퍼 작성 화면으로 가요. 앱에서 롤링페이퍼 웹뷰로 여는 연결은 롤링페이퍼 진입 연동 때 붙여요. */
const handleWriteRollingPaper = (memberId: number) => {
	if (!ROLLING_PAPER_URL) {
		toast.error('롤링페이퍼를 열지 못했어요. 잠시 후 다시 시도해 주세요.');
		return;
	}
	window.location.assign(`${ROLLING_PAPER_URL}/members/${memberId}/write`);
};

interface DipperCardBottomCtaProps {
	memberId: number;
	source: DipperCardSource;
	apply: CoffeeChatApplyAvailability;
}

/**
 * 디퍼 명함 하단 CTA (SEC-01-F07)
 * 커피챗 탭에서 들어오면 [커피챗 신청하기] 하나, 다른 곳에서 들어오면 [롤링페이퍼 쓰기]도 함께 보여줘요.
 * 신청할 수 없으면 버튼을 비활성으로 두고 서버가 내려준 사유를 보여주고,
 * 상대가 커피챗을 닫았으면 신청 버튼을, 내 명함이면 CTA 전체를 숨겨요.
 */
export const DipperCardBottomCta = ({ memberId, source, apply }: DipperCardBottomCtaProps) => {
	const messageId = useId();

	const { showRollingPaper, showApply } = getDipperCardCtaButtons(source, apply);
	if (!showRollingPaper && !showApply) return null;

	const unavailable = apply.status === 'UNAVAILABLE' ? apply : null;

	return (
		<div className="flex shrink-0 flex-col gap-3 bg-white px-4 pt-5 pb-[calc(12px+var(--safe-area-inset-bottom))]">
			{unavailable ? (
				<p id={messageId} className="text-center text-caption1 font-medium text-gray-500">
					{unavailable.message}
				</p>
			) : null}
			<div className="flex flex-col gap-2">
				{showRollingPaper ? (
					<button
						type="button"
						onClick={() => handleWriteRollingPaper(memberId)}
						className={cn(CTA_BUTTON_CLASS_NAME, 'cursor-pointer bg-[#ACB7F2] text-gray-800')}
					>
						롤링페이퍼 쓰기
					</button>
				) : null}
				{showApply ? (
					unavailable ? (
						<button
							type="button"
							disabled
							aria-describedby={messageId}
							className={cn(CTA_BUTTON_CLASS_NAME, 'bg-gray-800 text-white opacity-40')}
						>
							{unavailable.reason === 'WAITING_RESPONSE' ? '응답 기다리는 중' : '커피챗 신청하기'}
						</button>
					) : (
						<Link
							href={COFFEE_CHAT_ROUTES.apply(memberId)}
							className={cn(CTA_BUTTON_CLASS_NAME, 'bg-gray-800 text-white')}
						>
							커피챗 신청하기
						</Link>
					)
				) : null}
			</div>
		</div>
	);
};
