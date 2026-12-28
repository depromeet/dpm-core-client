import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { DipperCardScreen } from '../_components/dipper-card-screen';
import type { CoffeeChatApplyAvailability } from '../_lib/dipper-card';
import { MOCK_APPLY_AVAILABILITIES, MOCK_DIPPER_CARD } from '../_lib/mock-dipper-card';

const withApply = (apply: CoffeeChatApplyAvailability) => ({
	card: { ...MOCK_DIPPER_CARD, apply },
});

const meta = preview.meta({
	title: 'Cases/커피챗/디퍼 명함 하단 CTA',
	component: DipperCardScreen,
	args: { card: MOCK_DIPPER_CARD, source: 'coffee-chat' as const },
	parameters: {
		nextjs: { navigation: { pathname: `/coffee-chat/dippers/${MOCK_DIPPER_CARD.memberId}` } },
	},
	render: (args, { id }) => <DipperCardScreen key={id} {...args} />,
});

export const FromCoffeeChat = meta.story({
	name: 'Case 1 · 커피챗 탭에서 들어옴',
	parameters: {
		caseConditions: [
			'열어둔 디퍼 목록에서 들어오면(source=coffee-chat) [커피챗 신청하기] 하나만 보여줘요.',
			'버튼은 화면 아래에 고정하고, 누르면 커피챗 신청 1/2로 가요.',
		],
	},
});

export const FromRollingPaper = meta.story({
	name: 'Case 2 · 다른 곳에서 들어옴',
	args: { source: 'rolling-paper' as const },
	parameters: {
		caseConditions: [
			'롤링페이퍼 등 다른 곳에서 들어오면 [롤링페이퍼 쓰기]와 [커피챗 신청하기]를 함께 보여줘요.',
			'source가 없거나 모르는 값이면 다른 곳에서 들어온 것으로 봐요.',
		],
	},
});

export const SentLimit = meta.story({
	name: '보낸 신청 3건 대기 중',
	args: withApply(MOCK_APPLY_AVAILABILITIES.sentLimit),
	parameters: {
		caseConditions: [
			'신청할 수 없으면 버튼을 비활성으로 두고, 서버가 내려준 사유를 버튼 위에 보여줘요.',
		],
	},
});

export const WaitingResponse = meta.story({
	name: '이 상대에게 응답 대기 중',
	args: withApply(MOCK_APPLY_AVAILABILITIES.waitingResponse),
	parameters: {
		caseConditions: ['이 상대에게 보낸 신청이 대기 중이면 버튼 라벨이 ‘응답 기다리는 중’이에요.'],
	},
});

export const ReapplyLocked = meta.story({
	name: '거절 · 만료 7일 이내',
	args: withApply(MOCK_APPLY_AVAILABILITIES.reapplyLocked),
	parameters: {
		caseConditions: ['거절 · 만료 7일 안이면 다시 신청할 수 있는 날짜를 함께 보여줘요.'],
	},
});

export const ClosedFromRollingPaper = meta.story({
	name: '상대가 커피챗을 닫음',
	args: { ...withApply(MOCK_APPLY_AVAILABILITIES.closed), source: 'rolling-paper' as const },
	parameters: {
		caseConditions: [
			'상대가 열어두기를 끄면 신청 버튼을 숨겨요.',
			'커피챗 탭에서 들어왔으면 보여줄 버튼이 없어서 CTA 영역도 숨겨요.',
		],
	},
});

export const Mine = meta.story({
	name: '내 명함',
	args: { ...withApply(MOCK_APPLY_AVAILABILITIES.mine), source: 'rolling-paper' as const },
	parameters: { caseConditions: ['내 명함이면 하단 CTA를 모두 숨겨요.'] },
});

FromCoffeeChat.test('신청 버튼을 누르면 커피챗 신청으로 가요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('link', { name: '커피챗 신청하기' })).toHaveAttribute(
		'href',
		`/coffee-chat/dippers/${MOCK_DIPPER_CARD.memberId}/apply`,
	);
	await expect(canvas.queryByRole('button', { name: '롤링페이퍼 쓰기' })).toBeNull();
});

FromRollingPaper.test(
	'다른 곳에서 들어오면 롤링페이퍼 쓰기도 보여줘요',
	async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('button', { name: '롤링페이퍼 쓰기' })).toBeVisible();
		await expect(canvas.getByRole('link', { name: '커피챗 신청하기' })).toBeVisible();
	},
);

SentLimit.test('신청할 수 없으면 버튼이 비활성이고 사유를 알려줘요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const button = canvas.getByRole('button', { name: '커피챗 신청하기' });
	await expect(button).toBeDisabled();
	await expect(button).toHaveAccessibleDescription('신청은 3건까지 보낼 수 있어요');
});

WaitingResponse.test('응답 대기 중이면 버튼 라벨이 바뀌어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('button', { name: '응답 기다리는 중' })).toBeDisabled();
});

ClosedFromRollingPaper.test('커피챗을 닫았으면 신청 버튼을 숨겨요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.queryByText('커피챗 신청하기')).toBeNull();
	await expect(canvas.getByRole('button', { name: '롤링페이퍼 쓰기' })).toBeVisible();
});

Mine.test('내 명함이면 하단 버튼이 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.queryByText('커피챗 신청하기')).toBeNull();
	await expect(canvas.queryByRole('button', { name: '롤링페이퍼 쓰기' })).toBeNull();
});

ReapplyLocked.test(
	'재신청 가능한 날짜를 비활성 버튼과 함께 안내해요',
	async ({ canvasElement }) => {
		const button = within(canvasElement).getByRole('button', { name: '커피챗 신청하기' });
		await expect(button).toBeDisabled();
		await expect(button).toHaveAccessibleDescription(
			MOCK_APPLY_AVAILABILITIES.reapplyLocked.message,
		);
	},
);

export const ClosedFromCoffeeChat = meta.story({
	name: '커피챗에서 진입 · 상대가 커피챗을 닫음',
	args: withApply(MOCK_APPLY_AVAILABILITIES.closed),
});

ClosedFromCoffeeChat.test('신청과 롤링페이퍼 버튼이 모두 숨겨져요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.queryByText('커피챗 신청하기')).not.toBeInTheDocument();
	await expect(canvas.queryByText('롤링페이퍼 쓰기')).not.toBeInTheDocument();
});
