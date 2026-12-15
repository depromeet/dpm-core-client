import assert from 'node:assert/strict';
import test from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { HTTPError, TimeoutError } from 'ky';

import { retryQuery } from '../shared/api/query-error.ts';

const request = new Request('https://example.invalid/api/v1/rolling-papers/me');
const httpError = (status) => new HTTPError(new Response(null, { status }), request, {});

test('일시적인 통신 오류만 한 번 더 조회한다', () => {
	for (const error of [
		new TypeError('Failed to fetch'),
		new TypeError('Load failed'),
		new TypeError('NetworkError when attempting to fetch resource.'),
		new TimeoutError(request),
		...[502, 503, 504].map(httpError),
	]) {
		assert.equal(retryQuery(0, error), true);
		assert.equal(retryQuery(1, error), false);
	}
});

test('취소, 인증, 잘못된 요청과 코드 오류는 자동 재시도하지 않는다', () => {
	for (const error of [
		new DOMException('Aborted', 'AbortError'),
		new TypeError('Cannot read properties of undefined'),
		...[400, 401, 403, 404, 429, 500].map(httpError),
	]) {
		assert.equal(retryQuery(0, error), false);
	}
});

test('재조회가 끝까지 실패해도 기존 데이터가 남는다', async () => {
	const client = new QueryClient();
	const queryKey = ['rolling-paper', 'me', 'received'];
	const inbox = { rollingPapers: [{ rollingPaperId: 1 }] };
	client.setQueryData(queryKey, inbox);
	let attempts = 0;
	await assert.rejects(
		client.fetchQuery({
			queryKey,
			queryFn: async () => {
				attempts++;
				throw new TypeError('Load failed');
			},
			retry: retryQuery,
			retryDelay: 0,
		}),
		/Load failed/,
	);
	assert.equal(attempts, 2);
	assert.equal(client.getQueryData(queryKey), inbox);
	client.clear();
});
