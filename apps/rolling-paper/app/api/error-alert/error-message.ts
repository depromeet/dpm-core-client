import { errorScreens } from '@/shared/error-route';

import type { ClientException } from './sentry-event';

// 오류 원문에는 사용자 입력이나 요청 주소가 포함될 수 있어 알려진 패턴만 설명한다.
function summarize(error: ClientException) {
	const type = error.type ?? 'Error';
	const message = error.value ?? '';
	const name =
		/^(?:Type|Reference|Syntax|Range|URI|ChunkLoad|Network|HTTP|Timeout|Aggregate)?Error$/.test(
			type,
		)
			? type
			: 'Error';
	const isPropertyError =
		/^Cannot read properties of (undefined|null) \(reading '[a-zA-Z_$][\w$]{0,39}'\)$/.test(
			message,
		);
	if (
		isPropertyError ||
		message === 'Failed to fetch' ||
		message === 'Load failed' ||
		/^(GET|POST|PUT|DELETE|PATCH) (\d{3}|timeout)$/.test(message)
	) {
		return `${name}: ${message}`;
	}
	if (message.endsWith(' is not a function')) {
		return `${name}: value is not a function`;
	}
	return name;
}

export function formatClientError(error: ClientException, route?: string) {
	const frames = error.stacktrace?.frames ?? [];
	const trace: string[] = [];
	for (const frame of frames.toReversed()) {
		const file = frame.filename?.split(/[?#]/)[0]?.split('/').at(-1);
		if (frame.inApp === false || !file || !/^[\w.-]{1,80}\.[cm]?[jt]sx?$/.test(file)) {
			continue;
		}
		const fn = frame.function;
		const label = fn && /^[\w$.]{1,60}$/.test(fn) ? fn : '<anonymous>';
		const position = [file, frame.lineNo, frame.colNo].filter((part) => part != null).join(':');
		trace.push(`    at ${label} (${position})`);
		if (trace.length === 5) {
			break;
		}
	}

	const screen = route && errorScreens.get(route);
	const location = screen ? `${screen} (\`${route}\`)` : '알 수 없는 화면';
	const stack = [summarize(error), trace.join('\n')].filter(Boolean).join('\n\n');
	return [`📍 **발생 위치**　${location}`, '', '```js', stack, '```'].join('\n');
}
