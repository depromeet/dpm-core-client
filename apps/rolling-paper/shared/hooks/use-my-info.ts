'use client';

import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import { getApiErrorStatus } from '../api';
import { isTransientQueryError } from '../api/query-error';
import { rollingPaperQueries, type MyInfoResponse } from '../api/rolling-paper';

type MyInfoQueryOptions = Omit<
	UseQueryOptions<MyInfoResponse | null>,
	'queryKey' | 'queryFn' | 'select'
>;

export function useMyInfo(queryOptions?: MyInfoQueryOptions) {
	const query = useQuery({
		...rollingPaperQueries.myInfo,
		throwOnError: (error) => getApiErrorStatus(error) !== 401,
		...queryOptions,
	});

	const isGuest =
		(query.isSuccess && query.data === null) || getApiErrorStatus(query.error) === 401;
	const isMemberError =
		query.isError && !isGuest && (!query.data || !isTransientQueryError(query.error));

	return { ...query, isGuest, isMemberError };
}
