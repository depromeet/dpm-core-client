import { useState } from 'react';
import { Button, toast } from '@depromeet/dpm-system';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toApiError } from '@/shared/api';
import {
	OfflineWriteError,
	rollingPaperMutations,
	rollingPaperQueries,
} from '@/shared/api/rolling-paper';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/shared/components/ui';
import { letterDialogDimmedEdges } from '@/shared/rolling-paper';

interface HidePendingDialogProps {
	giftId: number;
	onHide: () => void;
}

export function HidePendingDialog({ giftId, onHide }: HidePendingDialogProps) {
	const [open, setOpen] = useState(false);
	const queryClient = useQueryClient();

	const closeAndRefresh = async () => {
		const { queryKey } = rollingPaperQueries.sent;
		await queryClient.cancelQueries({ queryKey }, { silent: true });
		queryClient.setQueryData(queryKey, (data) => {
			if (!data) {
				return data;
			}
			return {
				...data,
				pendingRollingPapers: data.pendingRollingPapers.filter((gift) => gift.giftId !== giftId),
			};
		});
		setOpen(false);
		onHide();
		await Promise.all([
			queryClient.invalidateQueries({ queryKey }),
			queryClient.invalidateQueries({ queryKey: rollingPaperQueries.myInfo.queryKey }),
		]);
	};

	const { mutate: hidePendingGift, isPending } = useMutation({
		...rollingPaperMutations.hidePendingGift,
		onSuccess: closeAndRefresh,
		onError: async (error) => {
			if (error instanceof OfflineWriteError) {
				toast.error('인터넷 연결 후 다시 시도해 주세요.');
				return;
			}
			const { status, code, message } = await toApiError(error);
			const isClaimed = status === 409 && code === 'ROLLING_PAPER-409-04';
			const isMissing = status === 404 && code === 'ROLLING_PAPER-404-06';
			if (isClaimed || isMissing) {
				toast.info(message);
				return closeAndRefresh();
			}
			toast.error(message);
		},
	});

	const handleOpenChange = (nextOpen: boolean) => {
		if (!isPending) {
			setOpen(nextOpen);
		}
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<button
					type="button"
					className="pointer-events-auto relative cursor-pointer text-sm/5 underline decoration-from-font [text-underline-position:from-font] after:absolute after:inset-x-0 after:-inset-y-3"
				>
					친구에게 보내지 않았나요?
				</button>
			</DialogTrigger>
			<DialogContent
				backdrop={letterDialogDimmedEdges}
				showCloseButton={false}
				className="top-auto bottom-[max(1.25rem,var(--spacing-safe-area-bottom))] left-[calc((100%-var(--removed-body-scroll-bar-size,0px)+var(--spacing-safe-area-left)-var(--spacing-safe-area-right))/2)] w-[calc(100%-2.5rem-var(--removed-body-scroll-bar-size,0px)-var(--spacing-safe-area-left)-var(--spacing-safe-area-right))] max-w-[calc(var(--container-lg)-2.5rem-var(--spacing-safe-area-left)-var(--spacing-safe-area-right))] translate-y-0 gap-5 rounded-2xl p-5"
			>
				<DialogHeader className="gap-2 text-left">
					<DialogTitle className="text-[1.375rem]/[1.875rem] font-bold tracking-[-0.02em]">
						보낸 롤페함에서 삭제할까요?
					</DialogTitle>
					<DialogDescription className="text-sm/5 font-medium text-label-tertiary">
						친구가 롤페를 읽으면 다시 생겨요.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose asChild>
						<Button type="button" variant="assistive" size="lg" disabled={isPending}>
							취소
						</Button>
					</DialogClose>
					<Button
						type="button"
						variant="secondary"
						size="lg"
						disabled={isPending}
						onClick={() => hidePendingGift(giftId)}
					>
						삭제
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
