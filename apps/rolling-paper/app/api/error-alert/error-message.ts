import { errorScreens } from '@/shared/error-route';

import type { ClientException, QueryDiagnostics } from './sentry-event';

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

const queryNames = {
	event: '이벤트 상태',
	myInfo: '내 정보 조회',
	received: '받은 롤페',
	sent: '보낸 롤페',
	recipients: '디퍼 목록',
	memberRollingPapers: '친구 롤링페이퍼',
	inviteRollingPapers: '초대받은 롤링페이퍼',
	invitationPreview: '초대장 조회',
};

function formatDiagnostics(tags: QueryDiagnostics) {
	const browser = {
		'dpm-app': '디프만 앱',
		kakaotalk: '카카오톡 웹뷰',
		chrome: 'Chrome',
		safari: 'Safari',
		other: '기타 브라우저',
	}[tags.query_browser];
	const os = { ios: 'iOS', android: 'Android', other: '기타 OS' }[tags.query_os];
	const connection = tags.query_online === 'true' ? '온라인' : '오프라인';
	const visibility = tags.query_visibility === 'visible' ? '화면 표시 중' : '화면 숨김';
	const cache = tags.query_cached === 'true' ? '캐시 있음' : '캐시 없음';
	return [
		`📱 **실행 환경**　${browser} / ${os} · ${connection} · ${visibility}`,
		`🌐 **실패 요청**　${tags.query_method} · ${queryNames[tags.query_api]} · ${tags.query_failure}`,
		`⏱ **소요 시간**　${tags.query_duration_ms}ms · 재시도 ${tags.query_retries}회 · ${cache}`,
	];
}

export function formatClientError(
	error: ClientException,
	route?: string,
	diagnostics?: QueryDiagnostics,
) {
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
	return [
		`📍 **발생 위치**　${location}`,
		...(diagnostics ? formatDiagnostics(diagnostics) : []),
		'',
		'```js',
		stack,
		'```',
	].join('\n');
}
