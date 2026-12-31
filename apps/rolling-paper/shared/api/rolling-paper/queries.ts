import { queryOptions } from '@tanstack/react-query';

import { ms } from '@/shared/utils';

import type { MyInfoResponse } from './models';
import { rollingPaperService } from './service';

const allKey = ['rolling-paper'] as const;

export const rollingPaperQueries = {
	all: allKey,

	event: queryOptions({
		queryKey: [...allKey, 'event'],
		queryFn: rollingPaperService.event,
	}),
	myInfo: queryOptions<MyInfoResponse | null>({
		queryKey: [...allKey, 'my-info'],
		queryFn: rollingPaperService.myInfo,
		staleTime: ms.minutes(3),
	}),
	received: queryOptions({
		queryKey: [...allKey, 'me', 'received'],
		queryFn: rollingPaperService.received,
	}),
	sent: queryOptions({
		queryKey: [...allKey, 'me', 'sent'],
		queryFn: rollingPaperService.sent,
	}),
	recipients: queryOptions({
		queryKey: [...allKey, 'recipients'],
		queryFn: rollingPaperService.recipients,
		staleTime: ms.minutes(3),
	}),
	memberRollingPapers: (memberId: number) =>
		queryOptions({
			queryKey: [...allKey, 'members', memberId, 'rolling-papers'],
			queryFn: () => rollingPaperService.memberRollingPapers(memberId),
		}),
	giftPreview: (token: string) =>
		queryOptions({
			queryKey: [...allKey, 'gifts', token],
			queryFn: () => rollingPaperService.giftPreview(token),
			retry: false,
			staleTime: 0,
		}),
	invitationPreview: (slug: string) =>
		queryOptions({
			queryKey: [...allKey, 'invites', slug, 'preview'],
			queryFn: () => rollingPaperService.invitationPreview(slug),
		}),
	inviteRollingPapers: (slug: string) => {
		const queryKey: (string | number)[] = [...allKey, 'invites', slug, 'rolling-papers'];
		return queryOptions({
			queryKey,
			queryFn: () => rollingPaperService.inviteRollingPapers(slug),
		});
	},
	createInvite: queryOptions({
		queryKey: [...allKey, 'create-invite'],
		queryFn: rollingPaperService.createInvite,
		retry: false,
	}),
};
