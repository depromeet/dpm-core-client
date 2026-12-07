'use client';

import { useQuery } from '@tanstack/react-query';

import { getApiErrorStatus } from '../api';
import { rollingPaperQueries } from '../api/rolling-paper';

export function useMyInfo(enabled = true) {
	const myInfoQuery = useQuery({
		...rollingPaperQueries.myInfo,
		enabled,
		throwOnError: (error) => getApiErrorStatus(error) !== 401,
	});

	const isGuest = myInfoQuery.data === null || getApiErrorStatus(myInfoQuery.error) === 401;

	return { ...myInfoQuery, isGuest };
}
