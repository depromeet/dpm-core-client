'use client';

import { useRouter } from 'next/navigation';
import type { ComponentPropsWithoutRef, ComponentPropsWithRef, ReactNode } from 'react';
import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import type { TxtProps } from '@depromeet/dpm-system';
import { DialogOverlay, DialogPortal, Txt } from '@depromeet/dpm-system';

import { ChevronLeft } from '../components/icons';
import { cn } from '../utils';
import styles from './app-layout.module.css';

const AppLayoutContext = createContext(false);
const AppLayoutHeaderContext = createContext(false);

function AppLayoutRoot({ className, style, ...props }: ComponentPropsWithoutRef<'main'>) {
	const layoutRef = useRef<HTMLElement>(null);

	useLayoutEffect(() => {
		const layout = layoutRef.current;

		if (!layout) {
			return;
		}

		const layoutStyle = getComputedStyle(layout);
		const documentColor =
			layoutStyle.getPropertyValue('--app-layout-document-color').trim() ||
			layoutStyle.backgroundColor;

		if (documentColor === 'rgba(0, 0, 0, 0)') {
			return;
		}

		const { style: documentStyle } = document.documentElement;
		const backgroundProperty = '--app-layout-page-color';
		documentStyle.setProperty(backgroundProperty, documentColor);

		return () => {
			documentStyle.removeProperty(backgroundProperty);
		};
		// oxlint-disable-next-line react/exhaustive-effect-dependencies -- main의 className이나 style이 바뀌면 계산된 배경색을 다시 읽는다.
	}, [className, style]);

	return (
		<AppLayoutContext.Provider value={true}>
			<main
				{...props}
				ref={layoutRef}
				data-app-layout=""
				style={style}
				className={cn('flex min-h-dvh w-full flex-col', styles.layout, className)}
			/>
		</AppLayoutContext.Provider>
	);
}

export function AppLayoutContent({ className, ...props }: ComponentPropsWithRef<'div'>) {
	return (
		<div
			{...props}
			className={cn(
				'mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col',
				styles.content,
				className,
			)}
		/>
	);
}

interface AppLayoutDialogOverlayProps extends ComponentPropsWithRef<typeof DialogOverlay> {
	pageBackdrop?: boolean;
}

function AppLayoutDialogOverlay({
	pageBackdrop = false,
	className,
	...props
}: AppLayoutDialogOverlayProps) {
	return (
		<DialogPortal>
			<DialogOverlay
				{...props}
				className={cn(styles.dialogOverlay, pageBackdrop ? styles.pageBackdrop : null, className)}
			/>
		</DialogPortal>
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
			<AppLayoutContent>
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
			</AppLayoutContent>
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

function AppLayoutFooter({ className, children, ...props }: AppLayoutFooterProps) {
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

		const hasRubberBandScrolling = CSS.supports('-webkit-touch-callout', 'none');
		const root = document.documentElement;
		let overscroll = 0;

		const updateFooterOverscroll = () => {
			const scrollEnd = root.scrollHeight - root.clientHeight;
			const nextOverscroll = Math.max(0, window.scrollY - scrollEnd);

			if (overscroll === nextOverscroll) {
				return;
			}

			overscroll = nextOverscroll;
			footer.style.setProperty('--app-layout-footer-overscroll', `${overscroll}px`);
		};

		if (hasRubberBandScrolling) {
			window.addEventListener('scroll', updateFooterOverscroll, { passive: true });
		}

		return () => {
			observer.disconnect();
			layout.style.removeProperty('--app-layout-footer-height');
			window.removeEventListener('scroll', updateFooterOverscroll);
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
					'pointer-events-none fixed inset-x-0 right-(--removed-body-scroll-bar-size,0px) bottom-0 z-20 gap-1.5 pb-[max(1.25rem,var(--spacing-safe-area-bottom))]',
					styles.footer,
					className,
				)}
			>
				<div className="mx-auto flex w-full max-w-lg flex-col gap-[inherit] pr-[max(1rem,var(--spacing-safe-area-right))] pl-[max(1rem,var(--spacing-safe-area-left))] *:pointer-events-auto">
					{children}
				</div>
			</footer>
		</div>
	);
}

export const AppLayout = Object.assign(AppLayoutRoot, {
	DialogOverlay: AppLayoutDialogOverlay,
	Header: Object.assign(AppLayoutHeader, {
		Title: AppLayoutHeaderTitle,
		Back: AppLayoutHeaderBack,
	}),
	Footer: AppLayoutFooter,
});
