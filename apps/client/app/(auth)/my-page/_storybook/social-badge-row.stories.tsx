import { expect, spyOn, waitFor, within } from 'storybook/test';
import { member } from '@dpm-core/api';

import preview from '../../../../.storybook/preview';
import { MyPageBox } from '../_components/my-page-box';
import { SocialBadgeRow } from '../_components/social-badge-row';
import { MOCK_SOCIAL_BADGES, SocialBadgeCase } from './social-badge-preview';

const meta = preview.meta({
	title: 'Cases/마이페이지/소셜 배지 줄',
	component: SocialBadgeCase,
	args: { badges: MOCK_SOCIAL_BADGES.slice(0, 4), children: null },
	parameters: { nextjs: { navigation: { pathname: '/my-page' } } },
	render: ({ badges }, { id }) => (
		<SocialBadgeCase key={id} badges={badges}>
			<div className="min-h-dvh bg-background-subtle px-4 py-5">
				<MyPageBox className="flex flex-col gap-y-3">
					<p className="text-body1 font-semibold text-label-normal">홍길동</p>
					<SocialBadgeRow />
				</MyPageBox>
			</div>
		</SocialBadgeCase>
	),
});

export const Registered = meta.story({
	name: '배지 있음',
	parameters: {
		caseConditions: [
			'저장한 순서대로 로고만 보여주고, 누르면 외부 브라우저로 열어요.',
			'5개보다 적으면 추가 자리를 함께 보여줘요.',
			'검토 중이거나 반려된 회원에게는 배지 줄을 보여주지 않아요.',
		],
	},
});

export const Empty = meta.story({ name: '배지 없음', args: { badges: [] } });

export const Full = meta.story({ name: '배지 5개', args: { badges: MOCK_SOCIAL_BADGES } });

export const Loading = meta.story({
	name: '불러오는 중',
	args: { badges: undefined },
	beforeEach: () => {
		const spy = spyOn(member, 'getMySocialBadges').mockReturnValue(new Promise(() => {}));
		return () => spy.mockRestore();
	},
});

export const LoadFailed = meta.story({
	name: '조회 실패',
	args: { badges: undefined },
	parameters: { caseConditions: ['조회에 실패하면 배지 줄만 숨기고 나머지 정보는 그대로 둬요.'] },
	beforeEach: () => {
		const spy = spyOn(member, 'getMySocialBadges').mockRejectedValue(new Error('조회 실패'));
		return () => spy.mockRestore();
	},
});

Registered.test('로고를 누르면 외부 브라우저로 열어요', async ({ canvasElement, userEvent }) => {
	const openSpy = spyOn(window, 'open').mockImplementation(() => null);
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'GitHub 열기' }));
	await expect(openSpy).toHaveBeenCalledWith(
		'https://github.com/gildong',
		'_blank',
		'noopener,noreferrer',
	);
	openSpy.mockRestore();
});

Empty.test('배지가 없으면 등록 버튼을 보여줘요', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('link', { name: '소셜 배지' })).toHaveAttribute(
		'href',
		'/my-page/social-badges',
	);
});

Full.test('5개를 채우면 추가 자리를 숨겨요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getAllByRole('button')).toHaveLength(5);
	await expect(canvas.queryByRole('link', { name: '소셜 배지 추가' })).toBeNull();
	await expect(canvas.getByRole('link', { name: '소셜 배지 편집' })).toBeVisible();
});

LoadFailed.test('조회에 실패하면 배지 줄을 숨겨요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await waitFor(() => expect(canvas.queryByRole('status')).toBeNull());
	await expect(canvas.queryByRole('link')).toBeNull();
	await expect(canvas.getByText('홍길동')).toBeVisible();
});
