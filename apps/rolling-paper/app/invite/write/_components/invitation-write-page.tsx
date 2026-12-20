'use client';

import { redirect, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { toast } from '@depromeet/dpm-system';
import { useMutation, useQuery } from '@tanstack/react-query';
import { preload } from 'react-dom';

import {
	rollingPaperQueries,
	rollingPaperMutations,
	type CreateGiftRequest,
} from '@/shared/api/rolling-paper';
import { RouteError } from '@/shared/components';
import { useHasMounted, useMyInfo } from '@/shared/hooks';
import { isGiftToken, useLetterShare } from '@/shared/invitation';
import { ComposeEditor, RecipientComposeFormSkeleton } from '@/shared/rolling-paper/compose';

import { GiftWaiting, inviteFlySrc } from './gift-waiting';

function getWaitingToken() {
	const token: unknown = history.state?.giftWaiting;
	return typeof token === 'string' && isGiftToken(token) ? token : null;
}

export function InvitationWritePage() {
	const request = useRef<CreateGiftRequest | null>(null);

	const mounted = useHasMounted();
	const router = useRouter();
	const { share, ensureGiftShareSupported, isSharing, isAppSessionReady } = useLetterShare();
	const member = useMyInfo({ enabled: isAppSessionReady });
	const gift = useMutation({
		...rollingPaperMutations.createGift,
		onSuccess: ({ token }, body) => {
			if (request.current !== body || !member.data) {
				return;
			}
			history.pushState({ giftWaiting: token }, '');
			void share({ token, senderName: member.data.name });
		},
		onError: (_, body) => {
			if (request.current === body) {
				toast.error('초대장을 만들지 못했어요. 다시 시도해 주세요.');
			}
		},
	});
	const restoredToken = mounted && !gift.data ? getWaitingToken() : null;
	const preview = useQuery({
		...rollingPaperQueries.giftPreview(restoredToken ?? ''),
		enabled: Boolean(restoredToken && isAppSessionReady && member.data),
		refetchOnMount: 'always',
		throwOnError: false,
	});

	useEffect(() => {
		return () => {
			request.current = null;
		};
	}, []);

	const handleShare = (letter: Omit<CreateGiftRequest, 'requestKey'>) => {
		if (!member.data || gift.isPending || !ensureGiftShareSupported()) {
			return;
		}
		const previous = request.current;
		const hasChanged =
			!previous ||
			previous.content !== letter.content ||
			previous.recipientName !== letter.recipientName ||
			previous.stationery !== letter.stationery ||
			previous.visibility !== letter.visibility;
		const body = hasChanged ? { ...letter, requestKey: crypto.randomUUID() } : previous;
		request.current = body;
		preload(inviteFlySrc, {
			as: 'image',
			type: 'image/avif',
			media: '(prefers-reduced-motion: no-preference)',
			fetchPriority: 'low',
		});
		gift.mutate(body);
	};

	if (!mounted || !isAppSessionReady || member.isPending) {
		return <RecipientComposeFormSkeleton />;
	}
	if (member.isGuest) {
		redirect('/');
	}
	if (member.isMemberError || !member.data) {
		return <RouteError onRetry={() => member.refetch()} />;
	}
	if (history.state?.giftFinished) {
		redirect('/me?tab=sent');
	}
	if (restoredToken) {
		if (preview.isPending || !preview.isFetchedAfterMount) {
			return <RecipientComposeFormSkeleton />;
		}
		if (preview.isError) {
			return <RouteError onRetry={() => preview.refetch()} />;
		}
		if (preview.data.state !== 'MINE') {
			redirect('/');
		}
	}

	const senderName = member.data.name;
	const token = gift.data?.token ?? restoredToken;
	if (token) {
		return (
			<GiftWaiting
				token={token}
				isSharing={isSharing}
				onShare={() => share({ token, senderName })}
			/>
		);
	}
	return (
		<ComposeEditor
			senderName={senderName}
			isPending={gift.isPending}
			onBack={() => router.back()}
			delivery={{ kind: 'attachment', onShare: handleShare }}
		/>
	);
}
