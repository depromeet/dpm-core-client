'use client';

import { useRouter } from 'next/navigation';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import type { TxtProps } from '@depromeet/dpm-system';
import { Txt } from '@depromeet/dpm-system';

import { ChevronLeft } from '../components/icons';
import { cn } from '../utils';
import styles from './app-layout.module.css';

const AppLayoutContext = createContext(false);
const AppLayoutHeaderContext = createContext(false);

function AppLayoutRoot({ className, ...props }: ComponentPropsWithRef<'main'>) {
	return (
		<AppLayoutContext.Provider value={true}>
			<main
				{...props}
				data-app-layout=""
				className={cn(
					'pr-safe-area-right pl-safe-area-left flex min-h-dvh w-full flex-col',
					styles.layout,
					className,
				)}
			/>
		</AppLayoutContext.Provider>
	);
}

interface AppLayoutHeaderProps extends ComponentPropsWithRef<'header'> {
	sticky?: boolean;
	leftAddon?: ReactNode;
	rightAddon?: ReactNode;
	bottomAddon?: ReactNode;
}

function AppLayoutHeader({
	sticky = true,
	leftAddon,
	rightAddon,
	bottomAddon,
	className,
	children,
	...props
}: AppLayoutHeaderProps) {
	const isInAppLayout = useContext(AppLayoutContext);

	if (!isInAppLayout) {
		throw new Error('AppLayout.Header는 AppLayout 하위에서 사용되어야 합니다.');
	}

	return (
		<header
			{...props}
			className={cn('pt-safe-area-top shrink-0', sticky ? 'sticky top-0 z-10' : null, className)}
		>
			<AppLayoutHeaderContext.Provider value={true}>
				<div className="relative h-12 px-4 py-3">
					<div className="absolute top-1/2 left-4 flex -translate-y-1/2 items-center">
						{leftAddon}
					</div>
					{children}
					<div className="absolute top-1/2 right-4 flex -translate-y-1/2 items-center">
						{rightAddon}
					</div>
				</div>
			</AppLayoutHeaderContext.Provider>
			{bottomAddon}
		</header>
	);
}

function AppLayoutHeaderTitle({ className, ...props }: TxtProps) {
	const isInHeader = useContext(AppLayoutHeaderContext);

	if (!isInHeader) {
		throw new Error('AppLayout.Header.Title은 AppLayout.Header 하위에서 사용되어야 합니다.');
	}

	return (
		<Txt
			as="h1"
			variant="body1"
			weight="semibold"
			className={cn('absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2', className)}
			{...props}
		/>
	);
}

type AppLayoutHeaderBackProps = Omit<ComponentPropsWithRef<'button'>, 'onClick'> &
	({ onBack: () => void; fallback?: never } | { onBack?: never; fallback: string });

function AppLayoutHeaderBack({ onBack, fallback, ...props }: AppLayoutHeaderBackProps) {
	const isInHeader = useContext(AppLayoutHeaderContext);
	const router = useRouter();

	if (!isInHeader) {
		throw new Error('AppLayout.Header.Back은 AppLayout.Header 하위에서 사용되어야 합니다.');
	}

	const handleBack = () => {
		if (onBack) {
			onBack();
			return;
		}

		if (window.history.length > 1) {
			router.back();
			return;
		}

		router.replace(fallback);
	};

	return (
		<button type="button" onClick={handleBack} {...props}>
			<ChevronLeft />
		</button>
	);
}

type AppLayoutFooterProps = Omit<ComponentPropsWithRef<'footer'>, 'ref'>;

function AppLayoutFooter({ className, ...props }: AppLayoutFooterProps) {
	const isInAppLayout = useContext(AppLayoutContext);

	if (!isInAppLayout) {
		throw new Error('AppLayout.Footer는 AppLayout 하위에서 사용되어야 합니다.');
	}

	const footerRef = useRef<HTMLElement>(null);

	useLayoutEffect(() => {
		const footer = footerRef.current;
		const layout = footer?.closest<HTMLElement>('[data-app-layout]');

		if (!footer || !layout) {
			return;
		}

		const updateFooterHeight = () => {
			const height = `${footer.getBoundingClientRect().height}px`;
			layout.style.setProperty('--app-layout-footer-height', height);
		};

		const observer = new ResizeObserver(updateFooterHeight);
		observer.observe(footer, { box: 'border-box' });
		updateFooterHeight();

		return () => {
			observer.disconnect();
			layout.style.removeProperty('--app-layout-footer-height');
		};
	}, []);

	return (
		<div
			className="mt-auto shrink-0 pb-(--app-layout-footer-height)"
			data-app-layout-footer-space=""
		>
			<footer
				{...props}
				ref={footerRef}
				className={cn(
					'rp-wide-background pointer-events-none fixed inset-x-0 right-(--removed-body-scroll-bar-size,0px) bottom-0 z-20 mx-auto flex max-w-lg flex-col gap-1.5 pr-[max(1rem,var(--spacing-safe-area-right))] pb-[max(1.25rem,var(--spacing-safe-area-bottom))] pl-[max(1rem,var(--spacing-safe-area-left))] [--rp-wide-background-color:transparent] [--rp-wide-background-image:initial] *:pointer-events-auto',
					className,
				)}
			/>
		</div>
	);
}

export const AppLayout = Object.assign(AppLayoutRoot, {
	Header: Object.assign(AppLayoutHeader, {
		Title: AppLayoutHeaderTitle,
		Back: AppLayoutHeaderBack,
	}),
	Footer: AppLayoutFooter,
});
