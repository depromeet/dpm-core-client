import { expect, within } from 'storybook/test';
import { coffeeChatNotificationKinds, getNotificationDestination } from '@dpm-core/webview';

import preview from '../../../../.storybook/preview';

/** 푸시 데이터 예시 · 서버 명세가 나오기 전까지 `COFFEE_CHAT_` + 알림 종류로 가정해요. */
const SAMPLE_COFFEE_CHAT_ID = 31;

const toPushData = (kind: string) => ({
	type: `COFFEE_CHAT_${kind}`,
	coffeeChatId: String(SAMPLE_COFFEE_CHAT_ID),
});

const describeDestination = (data: Record<string, unknown>) => {
	const destination = getNotificationDestination(data);
	return destination?.kind === 'web' ? destination.href : '열지 않음';
};

/** 푸시를 눌렀을 때 열리는 화면을 표로 보여줘요. 알림 목록도 같은 표를 써요. */
const PushRouteTable = () => (
	<main className="p-4">
		<h1 className="pb-3 text-title2 font-bold text-gray-900">커피챗 푸시 이동 경로</h1>
		<table aria-label="커피챗 푸시 이동 경로" className="w-full text-left text-caption1">
			<thead>
				<tr className="border-b border-gray-200 text-gray-500">
					<th className="py-2 font-semibold">푸시 타입</th>
					<th className="py-2 font-semibold">여는 화면</th>
				</tr>
			</thead>
			<tbody>
				{coffeeChatNotificationKinds.map((kind) => {
					const data = toPushData(kind);
					return (
						<tr key={kind} className="border-b border-gray-100">
							<th scope="row" className="py-2 pr-2 font-medium text-gray-900">
								{data.type}
							</th>
							<td className="py-2 font-medium text-gray-600">{describeDestination(data)}</td>
						</tr>
					);
				})}
			</tbody>
		</table>
	</main>
);

const meta = preview.meta({
	title: 'Cases/커피챗/푸시 이동 경로',
	render: () => <PushRouteTable />,
});

export const PushRoutes = meta.story({
	name: '푸시 타입별 화면',
	parameters: {
		caseConditions: [
			'신청 도착 · 응답 기한 임박 · 콕 찌르기 · 응답 리마인드 · 다른 시간 제안은 받은 신청으로 가요.',
			'신청 완료 · 열람 · 응답 없음 · 확정은 내 커피챗, 거절 · 기한 만료는 커피챗 홈, 취소는 지난 탭으로 가요.',
			'하루 전 · 당일 리마인드는 오늘의 토크 메뉴, 후기 요청 · 후기 리마인드는 후기 작성으로 가요.',
			'모르는 종류거나 커피챗 번호가 없으면 화면을 열지 않아요.',
		],
	},
});

PushRoutes.test('종류마다 정해진 화면으로 가요', async ({ canvasElement }) => {
	const table = within(within(canvasElement).getByRole('table', { name: '커피챗 푸시 이동 경로' }));
	const hrefOf = (kind: string) =>
		table.getByRole('rowheader', { name: `COFFEE_CHAT_${kind}` }).nextElementSibling?.textContent;

	await expect(hrefOf('REQUEST_RECEIVED')).toBe('/coffee-chat/requests/31');
	await expect(hrefOf('RESPONSE_DUE_SOON')).toBe('/coffee-chat/requests/31');
	await expect(hrefOf('COUNTER_PROPOSED')).toBe('/coffee-chat/requests/31');
	await expect(hrefOf('CONFIRMED')).toBe('/coffee-chat/my');
	await expect(hrefOf('REJECTED')).toBe('/coffee-chat');
	await expect(hrefOf('CANCELED')).toBe('/coffee-chat/my?tab=history');
	await expect(hrefOf('MEETING_TODAY')).toBe('/coffee-chat/31/talk-menu');
	await expect(hrefOf('REVIEW_REQUEST')).toBe('/coffee-chat/31/review');
});

PushRoutes.test('모르는 종류나 번호가 없는 푸시는 열지 않아요', async () => {
	await expect(
		getNotificationDestination({ type: 'COFFEE_CHAT_UNKNOWN', coffeeChatId: '31' }),
	).toBeNull();
	await expect(getNotificationDestination({ type: 'COFFEE_CHAT_REQUEST_RECEIVED' })).toBeNull();
	await expect(
		getNotificationDestination({ type: 'COFFEE_CHAT_REQUEST_RECEIVED', coffeeChatId: '0' }),
	).toBeNull();
});
