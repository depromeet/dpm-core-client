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
		retry: false,
	}),
	createInvite: queryOptions({
		queryKey: [...allKey, 'create-invite'],
		queryFn: rollingPaperService.createInvite,
	}),
};
