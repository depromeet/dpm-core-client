'use client';

import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getApiErrorStatus } from '@/shared/api';
import {
	GiftClaimError,
	type GiftPreviewResponse,
	rollingPaperMutations,
	rollingPaperQueries,
} from '@/shared/api/rolling-paper';
import { useMyInfo } from '@/shared/hooks';
import { useAppSessionReady } from '@/shared/webview';

type GiftStatus = GiftPreviewResponse['state'] | 'CHECKING' | 'LOGIN' | 'MISSING' | 'ERROR';

interface UseGiftOptions {
	token: string;
	initialGuest?: boolean;
	gift?: GiftPreviewResponse;
}

export function useGift({ token, initialGuest = false, gift }: UseGiftOptions) {
	const hasStartedClaim = useRef(false);

	const isAppSessionReady = useAppSessionReady();
	const member = useMyInfo({
		enabled: isAppSessionReady,
		initialData: initialGuest ? null : undefined,
	});
	const isAuthenticated =
		isAppSessionReady && member.isSuccess && !member.isFetching && Boolean(member.data);
	const preview = useQuery({
		...rollingPaperQueries.giftPreview(token),
		enabled: isAuthenticated,
		throwOnError: false,
		refetchOnMount: 'always',
	});
	const client = useQueryClient();
	const claim = useMutation({
		...rollingPaperMutations.claimGift,
		throwOnError: false,
		onSuccess: () =>
			Promise.all([
				client.invalidateQueries({ queryKey: rollingPaperQueries.received.queryKey }),
				client.invalidateQueries({
					queryKey: rollingPaperQueries.myInfo.queryKey,
					refetchType: 'none',
				}),
			]),
	});
	const { mutate } = claim;
	const canClaim =
		isAuthenticated &&
		preview.isFetchedAfterMount &&
		preview.isSuccess &&
		preview.data.state === 'CLAIMABLE';

	const getStatus = (): GiftStatus => {
		if (!isAppSessionReady || member.isPending || member.isFetching) {
			return 'CHECKING';
		}
		if (member.isGuest) {
			return gift?.state === 'EVENT_CLOSED' ? 'EVENT_CLOSED' : 'LOGIN';
		}
		if (member.isError) {
			return 'ERROR';
		}
		if (claim.isSuccess) {
			return 'CLAIMED_BY_ME';
		}
		if (claim.isPending) {
			return 'CLAIMABLE';
		}
		if (!preview.isFetchedAfterMount || preview.isPending) {
			return 'CHECKING';
		}
		if (preview.isSuccess && preview.data.state !== 'CLAIMABLE') {
			return preview.data.state;
		}
		if (preview.isError || claim.isError) {
			const failure = claim.error instanceof GiftClaimError ? claim.error : null;
			const status = getApiErrorStatus(preview.error ?? failure?.cause);

			if (status === 401) {
				return 'LOGIN';
			}
			if (status === 404) {
				return 'MISSING';
			}
			// 미리보기 이후 수령 요청 시점에 서버 상태가 바뀔 수 있음
			switch (failure?.code) {
				case 'ROLLING_PAPER-409-04':
					return 'CLAIMED_BY_OTHER';
				case 'ROLLING_PAPER-400-03':
					return 'EVENT_CLOSED';
				case 'ROLLING_PAPER-403-04':
					return 'MINE';
				default:
					return 'ERROR';
			}
		}
		return 'CHECKING';
	};

	const retry = () => {
		if (member.isError) {
			return member.refetch();
		}
		if (preview.isError) {
			return preview.refetch();
		}
		mutate(token);
	};

	useEffect(() => {
		if (!canClaim || hasStartedClaim.current) {
			return;
		}
		hasStartedClaim.current = true;
		mutate(token);
	}, [canClaim, mutate, token]);

	return {
		status: getStatus(),
		senderName: preview.data?.senderName ?? gift?.senderName,
		retry,
		token,
		isNew: claim.isSuccess,
	};
}
