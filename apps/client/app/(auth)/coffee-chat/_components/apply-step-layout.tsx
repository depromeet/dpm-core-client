'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '@dpm-core/utils/cn';

import { useKeyboardInset } from '@/hooks/use-keyboard-inset';

import { ApplyAppBar, ApplyStepIndicator } from './apply-step-header';

interface ApplyStepLayoutProps {
	/** 신청 단계. 없으면 단계 표시를 그리지 않아요. */
	step?: number;
	leading?: 'back' | 'close';
	/** 바로 열었을 때 뒤로 가기가 갈 곳 */
	fallbackHref: string;
	title: ReactNode;
	description: ReactNode;
	buttonLabel: string;
	canProceed: boolean;
	isLoading?: boolean;
	onNext: () => void;
	children: ReactNode;
	/** 시안마다 제목 위 여백이 달라요. 1/3은 20, 2/3 · 3/3은 12예요. */
	contentClassName?: string;
}

/**
 * 커피챗 신청 단계 화면의 공통 틀이에요.
 * 입력칸에 초점이 있는 동안에는 하단 버튼을 키보드 위에 꽉 찬 버튼으로 붙여요.
 */
export const ApplyStepLayout = ({
	step,
	leading,
	fallbackHref,
	title,
	description,
	buttonLabel,
	canProceed,
	isLoading = false,
	onNext,
	children,
	contentClassName,
}: ApplyStepLayoutProps) => {
	const [isEditing, setIsEditing] = useState(false);
	const keyboardInset = useKeyboardInset();
	const contentRef = useRef<HTMLElement>(null);

	// 화면 안의 입력칸에 초점이 들어오고 나가는 것만 보고 버튼 모양을 바꿔요.
	useEffect(() => {
		const content = contentRef.current;
		if (!content) return;

		const handleFocusIn = ({ target }: FocusEvent) =>
			setIsEditing(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement);
		const handleFocusOut = () => setIsEditing(false);

		content.addEventListener('focusin', handleFocusIn);
		content.addEventListener('focusout', handleFocusOut);
		return () => {
			content.removeEventListener('focusin', handleFocusIn);
			content.removeEventListener('focusout', handleFocusOut);
		};
	}, []);

	return (
		<div
			className="pt-safe-area flex h-dvh flex-col bg-white"
			style={{ paddingBottom: keyboardInset }}
		>
			<ApplyAppBar fallbackHref={fallbackHref} leading={leading} />
			<main
				ref={contentRef}
				className={cn(
					'scrollbar-hide flex flex-1 flex-col gap-6 overflow-auto px-5 pb-6',
					contentClassName ?? 'pt-5',
				)}
			>
				<div className="flex flex-col gap-4">
					{step ? <ApplyStepIndicator step={step} /> : null}
					<div className="flex flex-col gap-2">
						<h1 className="text-headline1 font-bold break-keep text-gray-900">{title}</h1>
						<p className="text-body1 font-medium break-keep text-gray-500">{description}</p>
					</div>
				</div>
				{children}
			</main>
			<div
				className={cn(
					'shrink-0',
					!isEditing && 'px-4 pt-3 pb-[calc(12px+var(--safe-area-inset-bottom))]',
				)}
			>
				<button
					type="button"
					disabled={!canProceed || isLoading}
					aria-busy={isLoading}
					// 키보드 위 버튼을 눌러도 입력칸 초점을 잃지 않게 해서 버튼이 아래로 튀지 않아요.
					onMouseDown={(event) => event.preventDefault()}
					onClick={onNext}
					className={cn(
						'flex w-full cursor-pointer items-center justify-center text-body1 font-semibold transition-colors disabled:cursor-not-allowed',
						isEditing ? 'h-14' : 'h-12 rounded-lg',
						canProceed ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-400',
						isLoading && 'opacity-60',
					)}
				>
					{isLoading ? '보내는 중' : buttonLabel}
				</button>
			</div>
		</div>
	);
};
