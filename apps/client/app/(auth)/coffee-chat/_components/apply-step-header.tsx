'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft, cn } from '@dpm-core/shared';

const APPLY_STEP_COUNT = 2;
/** 시안의 단계 막대는 세 칸이에요. 마지막 칸은 신청 완료예요. */
const APPLY_STEP_SEGMENTS = 3;

/** 신청 화면 앱바 · 뒤로 가기만 있어요. 바로 열었으면 fallbackHref로 가요. */
export const ApplyAppBar = ({ fallbackHref }: { fallbackHref: string }) => {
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
				aria-label="뒤로 가기"
				onClick={handleBackClick}
				className="flex size-8 cursor-pointer items-center justify-center"
			>
				<ChevronLeft className="[&_path]:fill-gray-900" />
			</button>
		</div>
	);
};

/** 단계 표시 · 지나온 칸만 진하게 칠하고 옆에 `1 / 2`를 써요. */
export const ApplyStepIndicator = ({ step }: { step: number }) => (
	<div className="flex items-center gap-2">
		<div aria-hidden="true" className="flex gap-1">
			{Array.from({ length: APPLY_STEP_SEGMENTS }, (_, index) => (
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
