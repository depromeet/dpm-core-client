'use client';

import { useQuery } from '@tanstack/react-query';

import { getApiErrorStatus } from '../api';
import { isTransientQueryError } from '../api/query-error';
import { rollingPaperQueries } from '../api/rolling-paper';

interface MyInfoOptions {
	initialGuest?: boolean;
	throwOnError?: boolean;
}

export function useMyInfo(
	enabled = true,
	{ initialGuest, throwOnError = true }: MyInfoOptions = {},
) {
	const query = useQuery({
		...rollingPaperQueries.myInfo,
		enabled,
		initialData: initialGuest ? null : undefined,
		throwOnError: (error) => throwOnError && getApiErrorStatus(error) !== 401,
	});

	const isGuest =
		(query.isSuccess && query.data === null) || getApiErrorStatus(query.error) === 401;
	const isMemberError =
		query.isError && !isGuest && (!query.data || !isTransientQueryError(query.error));

	return { ...query, isGuest, isMemberError };
}
