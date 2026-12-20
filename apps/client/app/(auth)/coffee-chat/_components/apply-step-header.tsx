'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { APPLY_STEP_COUNT } from '../_lib/apply';

/**
 * 신청 화면 앱바 · 뒤로 가기만 있어요. 바로 열었으면 fallbackHref로 가요.
 * 다른 시간 제안처럼 흐름 밖에서 연 화면은 닫기(×)로 보여줘요.
 */
export const ApplyAppBar = ({
	fallbackHref,
	leading = 'back',
}: {
	fallbackHref: string;
	leading?: 'back' | 'close';
}) => {
	const router = useRouter();

	const handleBackClick = () => {
		if (window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(fallbackHref);
	};

	return (
		<div className="flex h-12 shrink-0 items-center pr-4 pl-3">
			<button
				type="button"
				aria-label={leading === 'close' ? '닫기' : '뒤로 가기'}
				onClick={handleBackClick}
				className="flex size-8 cursor-pointer items-center justify-center text-gray-900"
			>
				{leading === 'close' ? (
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<path
							d="M18 6L6 18M6 6L18 18"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				) : (
					<ChevronLeft className="[&_path]:fill-gray-900" />
				)}
			</button>
		</div>
	);
};

/** 단계 표시 · 지나온 칸만 진하게 칠하고 옆에 `1 / 3`을 써요. */
export const ApplyStepIndicator = ({ step }: { step: number }) => (
	<div className="flex items-center gap-2">
		<div aria-hidden="true" className="flex gap-1">
			{Array.from({ length: APPLY_STEP_COUNT }, (_, index) => (
				<span
					key={index}
					className={cn('h-1 w-5 rounded-full', index < step ? 'bg-[#160042]' : 'bg-gray-200')}
				/>
			))}
		</div>
		<span className="text-caption1 font-medium text-gray-400">
			<span className="sr-only">신청 단계 </span>
			{step} / {APPLY_STEP_COUNT}
		</span>
	</div>
);
