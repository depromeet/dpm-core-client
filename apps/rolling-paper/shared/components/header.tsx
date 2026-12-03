'use client';

import { useRouter } from 'next/navigation';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { createContext, useContext } from 'react';
import type { TxtProps } from '@depromeet/dpm-system';
import { Txt } from '@depromeet/dpm-system';

import { cn } from '../utils';
import { ChevronLeft } from './icons';

const HeaderContext = createContext(false);

interface HeaderProps {
	leftAddon?: ReactNode;
	children?: ReactNode;
	rightAddon?: ReactNode;
	className?: string;
}

function HeaderImpl({ children, leftAddon, rightAddon, className }: HeaderProps) {
	return (
		<HeaderContext.Provider value={true}>
			<header className={cn('relative h-12 px-4 py-3', className)}>
				<div className="absolute top-1/2 left-4 flex -translate-y-1/2 items-center">
					{leftAddon}
				</div>
				{children}
				<div className="absolute top-1/2 right-4 flex -translate-y-1/2 items-center">
					{rightAddon}
				</div>
			</header>
		</HeaderContext.Provider>
	);
}

type HeaderTitleProps = TxtProps;

function HeaderTitle({ className, children, ...props }: HeaderTitleProps) {
	const context = useContext(HeaderContext);

	if (!context) {
		throw new Error('Header.Title은 Header 하위에서 사용되어야 합니다.');
	}

	return (
		<Txt
			as="h1"
			variant="body1"
			weight="semibold"
			className={cn('absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2', className)}
			{...props}
		>
			{children}
		</Txt>
	);
}

interface HeaderBackWithOnBack {
	// 뒤로가기 시 경로 이동 외의 다른 커스텀 동작을 넣을 때 사용
	onBack: () => void;
	fallback?: never;
	className?: string;
}

interface HeaderBackWithFallback {
	onBack?: never;
	// 뒤로가기 history가 없을 때 이동할 경로
	fallback: string;
}

type HeaderBackProps =
	| HeaderBackWithOnBack
	| (HeaderBackWithFallback & Omit<ComponentPropsWithRef<'button'>, 'onClick'>);

function HeaderBack({ onBack, fallback, ...props }: HeaderBackProps) {
	const context = useContext(HeaderContext);

	if (!context) {
		throw new Error('Header.Back은 Header 하위에서 사용되어야 합니다.');
	}

	const router = useRouter();

	const handleBack = () => {
		if (onBack) {
			onBack();
			return;
		}

		if (typeof window === 'undefined') {
			return;
		}

		const canGoBack = window.history.length > 1;

		if (canGoBack) {
			router.back();
			return;
		}

		router.replace(fallback);
	};

	return (
		<button onClick={handleBack} {...props}>
			<ChevronLeft />
		</button>
	);
}

const Header = Object.assign(HeaderImpl, {
	Title: HeaderTitle,
	Back: HeaderBack,
});

export { Header };
