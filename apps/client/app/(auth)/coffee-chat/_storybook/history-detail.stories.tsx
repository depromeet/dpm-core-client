import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CoffeeChatHistoryDetailScreen } from '../_components/coffee-chat-history-detail-screen';
import {
	createMockHistoryDetail,
	getMockHistoryDetail,
	MOCK_MY_REVIEW,
} from '../_lib/mock-coffee-chat-history';

const requireDetail = (coffeeChatId: number) => {
	const detail = getMockHistoryDetail(coffeeChatId);
	if (!detail) throw new Error(`목 커피챗 상세 ${coffeeChatId}가 없어요.`);
	return detail;
};

const meta = preview.meta({
	title: 'Cases/커피챗/커피챗 상세',
	component: CoffeeChatHistoryDetailScreen,
	args: { detail: requireDetail(41) },
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/history/41' } } },
	render: (args, { id }) => <CoffeeChatHistoryDetailScreen key={id} {...args} />,
});

export const ReceivedBeforeReview = meta.story({
	name: '받은 신청 · 내 후기 작성 전',
	parameters: {
		caseConditions: [
			'받은 신청이면 ‘{상대}님이 궁금한 점’에 상대가 신청할 때 보낸 이야기와 받은 날을 보여줘요.',
			'만남 다음 날부터 2일 동안은 점선 빈 카드와 [후기 작성]을 보여줘요.',
			'상대 후기가 아직 없으면 남기면 알림으로 알려준다고 안내해요.',
		],
	},
});

ReceivedBeforeReview.test('[후기 작성]을 누르면 후기 작성으로 가요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('heading', { name: '최웹님이 궁금한 점' })).toBeVisible();
	await expect(canvas.getByText('최웹님과의 커피챗은 어땠나요?')).toBeVisible();
	await expect(canvas.getByRole('link', { name: '후기 작성' })).toHaveAttribute(
		'href',
		'/coffee-chat/41/review',
	);
	await expect(canvas.getByText('아직 받은 후기가 없어요')).toBeVisible();
	await expect(canvas.getByText('최웹님이 후기를 남기면 알림으로 알려드릴게요')).toBeVisible();
});

export const SentBothReviewed = meta.story({
	name: '보낸 신청 · 둘 다 후기 남김',
	args: { detail: requireDetail(42) },
	parameters: {
		caseConditions: [
			'보낸 신청이면 ‘내가 궁금했던 점’으로 보여줘요.',
			'남긴 후기는 키워드와 한 줄 후기를 읽기 전용으로 보여주고, 날짜는 작성일이에요.',
			'상대가 남긴 후기는 나에게만 보여요.',
		],
	},
});

SentBothReviewed.test('두 후기의 키워드와 한 줄 후기가 보여요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('heading', { name: '내가 궁금했던 점' })).toBeVisible();
	const mine = within(canvas.getByRole('region', { name: '내가 남긴 후기' }));
	await expect(mine.getByText('설명을 잘해줘요')).toBeVisible();
	await expect(mine.getByText('12/1 (화)')).toBeVisible();
	await expect(mine.queryByRole('link', { name: '후기 작성' })).toBeNull();
	const partner = within(canvas.getByRole('region', { name: '김디자님이 남긴 후기' }));
	await expect(partner.getByText('다시 만나고 싶어요')).toBeVisible();
});

export const PartnerReviewExpired = meta.story({
	name: '상대 후기 기한 지남',
	args: { detail: requireDetail(43) },
	parameters: {
		caseConditions: ['상대가 기한 안에 후기를 남기지 않으면 알림 문구 없이 안내만 보여줘요.'],
	},
});

PartnerReviewExpired.test('상대 후기는 안내만 보여요', async ({ canvasElement }) => {
	const partner = within(
		within(canvasElement).getByRole('region', { name: '이서버님이 남긴 후기' }),
	);
	await expect(partner.getByText('후기를 남기지 않았어요')).toBeVisible();
	await expect(partner.queryByText(/알림으로 알려드릴게요/)).toBeNull();
});

export const MyReviewExpired = meta.story({
	name: '내 후기 기한 지남',
	args: {
		detail: createMockHistoryDetail(41, {
			myReview: { status: 'EXPIRED' },
			partnerReview: { status: 'EXPIRED' },
		}),
	},
	parameters: { caseConditions: ['후기 기한이 지나면 [후기 작성] 없이 안내만 보여줘요.'] },
});

MyReviewExpired.test('기한이 지나면 후기를 쓸 수 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.queryByRole('link', { name: '후기 작성' })).toBeNull();
	await expect(canvas.getAllByText('후기를 남기지 않았어요')).toHaveLength(2);
});

export const KeywordsOnly = meta.story({
	name: '한 줄 후기 없이 키워드만',
	args: {
		detail: createMockHistoryDetail(42, {
			myReview: { status: 'WRITTEN', review: { ...MOCK_MY_REVIEW, comment: null } },
		}),
	},
	parameters: { caseConditions: ['한 줄 후기는 선택이라, 없으면 키워드와 작성일만 보여줘요.'] },
});

export const NoShowReported = meta.story({
	name: '상대가 오지 않았다고 알림',
	args: { detail: createMockHistoryDetail(41, { myReview: { status: 'NO_SHOW' } }) },
	parameters: {
		caseConditions: [
			'‘상대가 오지 않았어요’로 접수했으면 [후기 작성] 없이 운영진 확인 안내를 보여줘요.',
		],
	},
});

NoShowReported.test('노쇼로 접수하면 후기 작성 버튼이 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('상대가 오지 않았다고 알렸어요')).toBeVisible();
	await expect(canvas.queryByRole('link', { name: '후기 작성' })).toBeNull();
});
