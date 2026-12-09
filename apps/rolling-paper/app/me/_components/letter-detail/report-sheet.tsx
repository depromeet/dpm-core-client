import { type FormEvent, useCallback, useRef, useState } from 'react';
import {
	Button,
	Drawer,
	DrawerClose,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
	Textarea,
	Txt,
	toast,
} from '@depromeet/dpm-system';
import { useMutation } from '@tanstack/react-query';

import { toApiError } from '@/shared/api';
import { rollingPaperMutations, type RollingPaperReportReason } from '@/shared/api/rolling-paper';
import { DrawerContent } from '@/shared/components/ui';
import { letterDialogDimmedEdges } from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

const maxDetailLength = 100;

const reasons = [
	{ value: 'ABUSE', label: '욕설·비하 표현' },
	{ value: 'SEXUAL', label: '성적인 내용' },
	{ value: 'SPAM', label: '스팸·광고' },
	{ value: 'PRIVACY', label: '개인정보 노출' },
	{ value: 'ETC', label: '직접 입력' },
] satisfies { value: RollingPaperReportReason; label: string }[];

interface ReportSheetProps {
	rollingPaperId: number;
	onReport: () => void;
}

export function ReportSheet({ rollingPaperId, onReport }: ReportSheetProps) {
	const [open, setOpen] = useState(false);
	const [reason, setReason] = useState<RollingPaperReportReason | null>(null);
	const [description, setDescription] = useState('');

	const cancelRef = useRef<HTMLButtonElement>(null);
	const descriptionRef = useRef<HTMLTextAreaElement>(null);

	const { mutate: report, isPending } = useMutation({
		...rollingPaperMutations.report,
		onSuccess: () => {
			setOpen(false);
			onReport();
		},
		onError: async (error) => {
			const { status, code, message } = await toApiError(error);
			if (status === 409 && code === 'ROLLING_PAPER-409-03') {
				setOpen(false);
				toast.info(message);
				return;
			}
			toast.error(message);
		},
	});

	const isCustomReason = reason === 'ETC';
	const detail = description.trim();
	const detailLength = Array.from(detail).length;
	const isValidDetail = detailLength > 0 && detailLength <= maxDetailLength;
	const canSubmit = reason !== null && (!isCustomReason || isValidDetail) && !isPending;

	const handleOpenChange = (nextOpen: boolean) => {
		if (isPending) {
			return;
		}
		if (nextOpen) {
			setReason(null);
			setDescription('');
		}

		setOpen(nextOpen);
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!canSubmit || reason === null) {
			return;
		}

		const body = reason === 'ETC' ? { reason, detail } : { reason };
		report({ path: { rollingPaperId }, body });
	};

	const handleOpenAutoFocus = (event: Event) => {
		event.preventDefault();
		cancelRef.current?.focus({ preventScroll: true });
	};

	const syncReportViewport = useCallback((form: HTMLFormElement | null) => {
		const viewport = window.visualViewport;
		const overlay = form?.previousElementSibling;
		if (!form || !viewport || !overlay?.matches('[data-slot="drawer-overlay"]')) {
			return;
		}

		let scrollFrame = 0;
		const updateViewport = () => {
			cancelAnimationFrame(scrollFrame);
			scrollFrame = requestAnimationFrame(() => {
				const input = descriptionRef.current;
				if (!input || document.activeElement !== input) {
					form.style.removeProperty('--report-viewport-height');
					form.style.removeProperty('--report-viewport-inset');
					return;
				}

				const { height, offsetTop } = viewport;
				if (height <= 0) {
					return;
				}

				const visibleBottom = offsetTop + height;
				const keyboardInset = Math.max(0, overlay.getBoundingClientRect().bottom - visibleBottom);
				form.style.setProperty('--report-viewport-height', `${height}px`);
				form.style.setProperty('--report-viewport-inset', `${keyboardInset}px`);

				const scrollArea = input?.closest('[data-slot="drawer-scroll-area"]');
				if (!scrollArea) {
					return;
				}

				const inputBounds = input.getBoundingClientRect();
				const scrollBounds = scrollArea.getBoundingClientRect();
				const bottomOverflow = inputBounds.bottom - scrollBounds.bottom;
				scrollArea.scrollTop +=
					bottomOverflow > 0 ? bottomOverflow : Math.min(0, inputBounds.top - scrollBounds.top);
			});
		};

		updateViewport();
		window.addEventListener('resize', updateViewport);
		viewport.addEventListener('resize', updateViewport);
		viewport.addEventListener('scroll', updateViewport);
		form.addEventListener('focusin', updateViewport);
		return () => {
			window.removeEventListener('resize', updateViewport);
			viewport.removeEventListener('resize', updateViewport);
			viewport.removeEventListener('scroll', updateViewport);
			form.removeEventListener('focusin', updateViewport);
			cancelAnimationFrame(scrollFrame);
		};
	}, []);

	return (
		<Drawer open={open} onOpenChange={handleOpenChange} noBodyStyles repositionInputs={false}>
			<DrawerTrigger asChild>
				<button
					type="button"
					className="text-rp-label-night pointer-events-auto relative cursor-pointer text-sm/5 after:absolute after:inset-x-0 after:-inset-y-3"
				>
					메시지 신고하기
				</button>
			</DrawerTrigger>
			<DrawerContent
				edgeColors={letterDialogDimmedEdges}
				asChild
				className={cn(
					'mx-auto max-w-[calc(var(--container-lg)-2rem)] rounded-2xl after:hidden',
					'[--initial-transform:calc(100%+var(--report-sheet-bottom))] [--report-sheet-bottom:max(1.25rem,var(--spacing-safe-area-bottom))]',
					'data-[vaul-drawer-direction=bottom]:right-[calc(1rem+var(--removed-body-scroll-bar-size,0px))] data-[vaul-drawer-direction=bottom]:left-4',
					'data-[vaul-drawer-direction=bottom]:bottom-[calc(var(--report-sheet-bottom)+var(--report-viewport-inset,0px))] data-[vaul-drawer-direction=bottom]:max-h-[calc(var(--report-viewport-height,100dvh)-var(--spacing-safe-area-top)-var(--report-sheet-bottom)-1.25rem)]',
				)}
				onOpenAutoFocus={handleOpenAutoFocus}
			>
				<form ref={syncReportViewport} onSubmit={handleSubmit}>
					<div
						data-slot="drawer-scroll-area"
						className="min-h-0 overflow-y-auto overscroll-contain"
					>
						<div className="flex flex-col gap-4 px-5 pt-5">
							<DrawerHeader
								className="gap-2 p-0 text-left group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left"
								showCloseButton={false}
							>
								<DrawerTitle className="text-[1.375rem]/[1.875rem] font-bold tracking-[-0.02em]">
									신고하시겠어요?
								</DrawerTitle>
								<DrawerDescription className="font-medium text-label-tertiary">
									아래 항목에서 신고할 내용을 선택하거나 입력 후 전송해주세요.
								</DrawerDescription>
							</DrawerHeader>

							<div className="flex flex-col gap-2 p-1">
								<fieldset className="flex min-w-0 flex-col gap-3">
									<legend className="sr-only">신고 사유</legend>
									{reasons.map(({ value, label }) => (
										<label key={value} className="flex cursor-pointer items-center gap-2">
											<input
												type="radio"
												name="reason"
												value={value}
												checked={reason === value}
												onChange={() => setReason(value)}
												className="peer sr-only forced-colors:not-sr-only"
											/>
											<span
												aria-hidden="true"
												className="grid size-5 shrink-0 place-items-center rounded-full border border-line-normal peer-checked:border-primary-normal peer-checked:bg-primary-normal peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-normal peer-checked:before:size-2 peer-checked:before:rounded-full peer-checked:before:bg-white forced-colors:hidden"
											/>
											<Txt
												as="span"
												variant="body1"
												weight="medium"
												className="text-label-tertiary"
											>
												{label}
												{value === 'ETC' && isCustomReason ? (
													<span
														aria-hidden="true"
														className="ml-1 text-lg/[1.625rem] font-bold text-primary-normal"
													>
														*
													</span>
												) : null}
											</Txt>
										</label>
									))}
								</fieldset>
								{isCustomReason ? (
									<Textarea
										ref={descriptionRef}
										name="reportReason"
										aria-label="직접 입력할 신고 사유"
										placeholder="어떤 부분의 개선이 필요한지 적어주세요."
										variant="line"
										className="min-h-[clamp(4rem,calc(var(--report-viewport-height,100dvh)-9rem),7.5rem)] overscroll-y-contain text-base/5 placeholder:text-sm"
										value={description}
										onChange={(event) => setDescription(event.target.value)}
										required
										data-vaul-no-drag
									/>
								) : null}
							</div>
						</div>
					</div>
					<DrawerFooter className="flex-row">
						<DrawerClose asChild>
							<Button
								ref={cancelRef}
								type="button"
								variant="assistive"
								size="lg"
								disabled={isPending}
								className="min-w-0 flex-1"
							>
								취소
							</Button>
						</DrawerClose>
						<Button
							type="submit"
							variant="secondary"
							size="lg"
							disabled={!canSubmit}
							className="min-w-0 flex-1"
						>
							신고하기
						</Button>
					</DrawerFooter>
				</form>
			</DrawerContent>
		</Drawer>
	);
}
