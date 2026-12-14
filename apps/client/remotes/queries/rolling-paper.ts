import { queryOptions } from '@tanstack/react-query';
import { rollingPaper } from '@dpm-core/api';

export const getRollingPaperEventStatusQuery = queryOptions({
	queryKey: ['rolling-paper-event-status'],
	queryFn: rollingPaper.getEvent,
	select: (res) => res.data.status,
	staleTime: 3 * 60 * 1000,
	retry: false,
});
