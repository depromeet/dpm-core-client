import { expect, screen, spyOn, waitFor, within } from 'storybook/test';
import { member } from '@dpm-core/api';
import { Toaster } from '@dpm-core/shared';

import preview from '../../../../.storybook/preview';
import { SocialBadgeEditor } from '../social-badges/_components/social-badge-editor';
import {
	makeSocialBadgesResponse,
	MOCK_SOCIAL_BADGES,
	SocialBadgeCase,
} from './social-badge-preview';

const meta = preview.meta({
	title: 'Cases/마이페이지/소셜 배지 편집',
	component: SocialBadgeCase,
	args: { badges: MOCK_SOCIAL_BADGES.slice(0, 2), children: null },
	parameters: { nextjs: { navigation: { pathname: '/my-page/social-badges' } } },
	beforeEach: () => {
		// 스토리 화면에서 실제로 뒤로 가지 않게 막아요.
		const spies = [
			spyOn(window.history, 'go').mockImplementation(() => {}),
			spyOn(window.history, 'pushState').mockImplementation(() => {}),
		];
		Object.defineProperty(window, 'navigation', {
			value: { canGoBack: true },
			configurable: true,
		});
		return () => {
			spies.forEach((spy) => spy.mockRestore());
			Reflect.deleteProperty(window, 'navigation');
		};
	},
	render: ({ badges }, { id }) => (
		<SocialBadgeCase key={id} badges={badges}>
			<SocialBadgeEditor />
			<Toaster position="top-center" visibleToasts={1} />
		</SocialBadgeCase>
	),
});

type UserEvent = {
	click: (element: Element) => Promise<void>;
	paste: (text: string) => Promise<void>;
};

const pasteLink = async (userEvent: UserEvent, canvasElement: HTMLElement, url: string) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: /^링크 추가/ }));
	const input = await screen.findByRole('textbox', { name: '링크 주소' });
	await userEvent.click(input);
	await userEvent.paste(url);
	return within(await screen.findByRole('dialog', { name: '링크 추가' }));
};

export const Filled = meta.story({
	name: '목록',
	parameters: {
		caseConditions: [
			'추가하거나 지운 내용은 저장해야 반영돼요. 바뀐 내용이 없으면 저장할 수 없어요.',
			'전용 로고가 없는 주소는 파비콘과 도메인을 보여줘요.',
		],
	},
});

export const Empty = meta.story({ name: '빈 상태', args: { badges: [] } });

export const Full = meta.story({
	name: '최대 5개',
	args: { badges: MOCK_SOCIAL_BADGES },
	parameters: { caseConditions: ['5개를 채우면 링크 추가 버튼을 숨겨요.'] },
});

export const LoadFailed = meta.story({
	name: '조회 실패',
	args: { badges: undefined },
	beforeEach: () => {
		const spy = spyOn(member, 'getMySocialBadges')
			.mockRejectedValueOnce(new Error('조회 실패'))
			.mockResolvedValue(makeSocialBadgesResponse(MOCK_SOCIAL_BADGES));
		return () => spy.mockRestore();
	},
});

Empty.test(
	'주소를 붙여 넣으면 서비스를 알아보고 추가해요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('button', { name: '저장' })).toBeDisabled();

		const sheet = await pasteLink(userEvent, canvasElement, 'https://www.behance.net/gildong');
		const linkPreview = within(sheet.getByRole('region', { name: '링크 미리보기' }));
		await expect(linkPreview.getByText('Behance')).toBeInTheDocument();
		await expect(linkPreview.getByText('behance.net/gildong')).toBeInTheDocument();

		await userEvent.click(sheet.getByRole('button', { name: '추가' }));
		await expect(await canvas.findByText('behance.net/gildong')).toBeInTheDocument();
		await expect(canvas.getByText('1/5')).toBeInTheDocument();
		await expect(canvas.getByText('저장')).toBeEnabled();
	},
);

Empty.test('모르는 주소는 일반 링크로 추가할 수 있어요', async ({ canvasElement, userEvent }) => {
	const sheet = await pasteLink(userEvent, canvasElement, 'https://gildong.invalid/work');
	await expect(sheet.getByText('gildong.invalid')).toBeInTheDocument();
	await expect(sheet.getByText('일반 링크')).toBeInTheDocument();
	await expect(sheet.getByRole('button', { name: '추가' })).toBeEnabled();
	await expect(
		await sheet.findByTestId('link-fallback-logo', {}, { timeout: 4000 }),
	).toBeInTheDocument();
});

const INPUT_ERRORS = [
	['http://gildong.dev', 'https로 시작하는 주소만 넣을 수 있어요'],
	['gildong.dev', 'https로 시작하는 주소만 넣을 수 있어요'],
	['gildong 포트폴리오', '주소 형식을 다시 확인해주세요'],
	['https://github.com/gildong/', '이미 추가한 링크예요'],
	['https://github.com/depromeet', 'GitHub 링크는 하나만 넣을 수 있어요'],
] as const;

Filled.test('추가할 수 없는 주소는 이유를 알려줘요', async ({ canvasElement, userEvent }) => {
	const sheet = await pasteLink(userEvent, canvasElement, 'https://');
	const input = sheet.getByRole('textbox', { name: '링크 주소' });
	for (const [url, message] of INPUT_ERRORS) {
		await userEvent.clear(input);
		await userEvent.paste(url);
		await expect(sheet.getByText(message)).toBeInTheDocument();
		await expect(sheet.queryByRole('region', { name: '링크 미리보기' })).toBeNull();
		await expect(sheet.getByRole('button', { name: '추가' })).toBeDisabled();
	}
});

Full.test('5개를 채우면 더 추가할 수 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getAllByRole('listitem')).toHaveLength(5);
	await expect(canvas.queryByRole('button', { name: /^링크 추가/ })).toBeNull();
});

Filled.test('지우고 저장하면 남은 배지만 보내요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const saveSpy = spyOn(member, 'replaceMySocialBadges').mockImplementation(async (badges) =>
		makeSocialBadgesResponse(badges),
	);
	await userEvent.click(canvas.getByRole('button', { name: 'GitHub 삭제' }));
	await userEvent.click(canvas.getByRole('button', { name: '저장' }));
	await expect(saveSpy).toHaveBeenCalledWith([
		{ type: 'LINKEDIN', url: 'https://www.linkedin.com/in/gildong' },
	]);
	await expect(await screen.findByText('소셜 배지를 저장했어요')).toBeInTheDocument();
	await expect(window.history.go).toHaveBeenCalled();
	saveSpy.mockRestore();
});

Filled.test(
	'저장에 실패하면 목록을 두고 다시 저장할 수 있어요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const saveSpy = spyOn(member, 'replaceMySocialBadges').mockRejectedValue(
			new Error('저장 실패'),
		);
		await userEvent.click(canvas.getByRole('button', { name: 'GitHub 삭제' }));
		await userEvent.click(canvas.getByRole('button', { name: '저장' }));
		await expect(
			await screen.findByText('저장하지 못했어요. 다시 시도해 주세요.'),
		).toBeInTheDocument();
		await expect(canvas.getByText('LinkedIn')).toBeInTheDocument();
		await waitFor(() => expect(canvas.getByRole('button', { name: '저장' })).toBeEnabled());
		saveSpy.mockRestore();
	},
);

Filled.test('바뀐 내용이 있으면 나가기 전에 확인해요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'GitHub 삭제' }));
	await userEvent.click(canvas.getByRole('button', { name: '뒤로 가기' }));
	const dialog = within(await screen.findByRole('dialog', { name: '저장하지 않고 나갈까요?' }));
	await expect(window.history.go).not.toHaveBeenCalled();
	await userEvent.click(dialog.getByRole('button', { name: '계속 편집' }));
	await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	await expect(canvas.getByText('LinkedIn')).toBeInTheDocument();
});

Filled.test('기기의 뒤로 가기도 나가기 전에 확인해요', async ({ canvasElement, userEvent }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'GitHub 삭제' }));
	window.dispatchEvent(new PopStateEvent('popstate'));
	await expect(
		await screen.findByRole('dialog', { name: '저장하지 않고 나갈까요?' }),
	).toBeInTheDocument();
});

Filled.test('바뀐 내용이 없으면 바로 나가요', async ({ canvasElement, userEvent }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: '뒤로 가기' }));
	await expect(window.history.go).toHaveBeenCalledWith(-1);
	await expect(screen.queryByRole('dialog')).toBeNull();
});

LoadFailed.test('조회에 실패하면 다시 시도할 수 있어요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	await userEvent.click(await canvas.findByRole('button', { name: '다시 시도' }));
	await expect(await canvas.findByText('github.com/gildong')).toBeInTheDocument();
});
