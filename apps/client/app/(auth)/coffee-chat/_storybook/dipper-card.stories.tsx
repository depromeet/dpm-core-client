import { expect, fn, spyOn, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { DipperCardError, DipperCardSkeleton } from '../_components/dipper-card-container';
import { DipperCardScreen } from '../_components/dipper-card-screen';
import {
	MOCK_DIPPER_CARD,
	MOCK_DIPPER_CARD_MINIMAL,
	MOCK_DIPPER_CARD_WITHOUT_HISTORY,
	MOCK_DIPPER_HISTORY,
} from '../_lib/mock-dipper-card';

const meta = preview.meta({
	title: 'Cases/커피챗/디퍼 명함',
	component: DipperCardScreen,
	args: { card: MOCK_DIPPER_CARD, source: 'coffee-chat' as const },
	parameters: {
		nextjs: { navigation: { pathname: `/coffee-chat/dippers/${MOCK_DIPPER_CARD.memberId}` } },
	},
	render: (args, { id }) => <DipperCardScreen key={id} {...args} />,
});

export const WithHistory = meta.story({
	name: 'Case 1 · 커피챗 한 적 있음',
	parameters: {
		caseConditions: [
			'또 만나고 싶어요 · 매칭률 지표, 한 줄 후기 요약, 받은 키워드를 모두 보여줘요.',
			'키워드는 고른 비율이 높은 순서로 막대를 그리고, 1위 줄만 강조해요.',
			'GitHub · LinkedIn · Behance · velog 링크는 로고, 그 밖의 링크는 사이트 파비콘으로 보여주고 외부 브라우저로 열어요.',
			'파비콘을 불러오지 못하면 링크 아이콘으로 바꿔요.',
		],
	},
});

export const WithoutHistory = meta.story({
	name: 'Case 2 · 커피챗 한 적 없음',
	args: { card: MOCK_DIPPER_CARD_WITHOUT_HISTORY },
	parameters: {
		caseConditions: ['지표 · 요약 · 키워드 대신 ‘아직 커피챗을 한 적이 없어요’ 안내를 보여줘요.'],
	},
});

export const Minimal = meta.story({
	name: '회사 인증 · 링크 · 소개 없음',
	args: { card: MOCK_DIPPER_CARD_MINIMAL },
	parameters: {
		caseConditions: [
			'회사 인증이 없으면 기수 · 팀만 보여줘요.',
			'연결한 링크가 없으면 링크 배지 줄을 숨기고, 한 줄 소개 · 관심사가 없으면 그 영역을 숨겨요.',
		],
	},
});

export const WithoutReviewSummary = meta.story({
	name: '후기 요약 없음',
	args: {
		card: {
			...MOCK_DIPPER_CARD,
			history: { ...MOCK_DIPPER_HISTORY, reviewSummary: null },
		},
	},
	parameters: {
		caseConditions: ['후기가 적어 서버가 요약을 만들지 않았으면 한 줄 후기 요약을 숨겨요.'],
	},
});

WithHistory.test('회사 · 기수 팀과 지표를 보여줘요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('heading', { level: 1, name: '김디자' })).toBeVisible();
	await expect(canvas.getByText('토스 재직 · 19기 3팀')).toBeVisible();
	await expect(canvas.getByText('12명 중 11명')).toBeVisible();
	await expect(canvas.getByText('보통 1시간 안에 답해요')).toBeVisible();
});

WithHistory.test('키워드는 비율이 높은 순서로 보여줘요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const items = within(canvas.getByRole('list', { name: '받은 키워드' })).getAllByRole('listitem');
	await expect(items.map((item) => item.textContent)).toEqual([
		'설명을 잘해줘요92%',
		'시간 약속을 잘 지켜요83%',
		'다시 만나고 싶어요75%',
		'질문을 잘 들어줘요50%',
		'현업 이야기가 유익했어요42%',
	]);
});

WithHistory.test(
	'링크 배지를 누르면 외부 브라우저로 열어요',
	async ({ canvasElement, userEvent }) => {
		const openSpy = spyOn(window, 'open').mockImplementation(() => null);
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'LinkedIn 열기' }));
		await expect(openSpy).toHaveBeenCalledWith(
			'https://www.linkedin.com/company/depromeet/',
			'_blank',
			'noopener,noreferrer',
		);
		openSpy.mockRestore();
	},
);

WithoutHistory.test('커피챗 이력이 없으면 지표 대신 안내를 보여줘요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('아직 커피챗을 한 적이 없어요')).toBeVisible();
	await expect(canvas.queryByText('또 만나고 싶어요')).toBeNull();
	await expect(canvas.queryByRole('heading', { name: '받은 키워드' })).toBeNull();
});

Minimal.test('회사 인증이 없으면 기수 · 팀만 보여줘요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('19기 1팀')).toBeVisible();
	await expect(canvas.queryByRole('list', { name: '링크' })).toBeNull();
	await expect(canvas.queryByRole('heading', { name: '한 줄 소개' })).toBeNull();
});

export const Loading = meta.story({
	name: '불러오는 중',
	render: () => <DipperCardSkeleton />,
	parameters: { caseConditions: ['명함을 불러오는 동안 헤더와 본문 자리를 회색으로 보여줘요.'] },
});

export const LoadFailed = meta.story({
	name: '불러오기 실패',
	render: () => <DipperCardError onRetry={fn()} />,
	parameters: { caseConditions: ['명함을 불러오지 못하면 다시 불러오기 버튼을 보여줘요.'] },
});

export const Unassigned = meta.story({
	name: '파트·팀 미배정 · 가능 시간 없음',
	args: { card: { ...MOCK_DIPPER_CARD_MINIMAL, teamNumber: null, part: null, availableTimes: [] } },
});

Unassigned.test('기수와 첫 커피챗 안내만 남고 빈 본문 구역을 숨겨요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('19기')).toBeVisible();
	await expect(canvas.queryByRole('list', { name: '링크' })).not.toBeInTheDocument();
	const main = canvas.getByRole('main');
	await expect(within(main).getByText('아직 커피챗을 한 적이 없어요')).toBeVisible();
	await expect(main.children).toHaveLength(1);
});

WithoutReviewSummary.test(
	'요약이 없어도 지표와 받은 키워드는 보여요',
	async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.queryByRole('heading', { name: '한 줄 후기 요약' }),
		).not.toBeInTheDocument();
		await expect(canvas.getByText('또 만나고 싶어요')).toBeVisible();
		await expect(canvas.getByRole('list', { name: '받은 키워드' })).toBeVisible();
	},
);

export const MyCardPreview = meta.story({
	name: '내 명함 미리보기',
	args: { card: MOCK_DIPPER_CARD, mode: 'preview' },
	parameters: {
		nextjs: { navigation: { pathname: '/coffee-chat/settings/preview' } },
		caseConditions: [
			'커피챗 설정의 [내 명함 미리보기]로 들어와요. 다른 디퍼에게 보이는 명함과 같은 화면이에요.',
			'앱바 제목은 ‘명함 미리보기’이고, 신청 · 롤링페이퍼 버튼은 보여주지 않아요.',
		],
	},
});

MyCardPreview.test('앱바 제목이 보이고 하단 버튼이 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('명함 미리보기')).toBeVisible();
	await expect(canvas.queryByRole('button', { name: '커피챗 신청하기' })).toBeNull();
	await expect(canvas.queryByText('롤링페이퍼 쓰기')).toBeNull();
});
