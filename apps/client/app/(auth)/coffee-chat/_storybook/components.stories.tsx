import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { BadgeShowcase, ChipShowcase, PartSymbolShowcase } from './component-showcase';

const meta = preview.meta({
	title: 'Cases/커피챗/공통 컴포넌트',
});

export const PartSymbols = meta.story({
	name: '파트 심볼',
	parameters: {
		caseConditions: [
			'디자인 · 웹 · 서버 · iOS · Android · DPM 6종을 52 박스 안 36 심볼로 그려요.',
			'목록은 44, 명함 헤더는 56으로 크기만 줄이거나 키워요. 상단 카드 상대 정보는 20 원형 아바타예요.',
			'파트가 없는 회원(ETC)은 DPM 심볼로 보여줘요.',
		],
	},
	render: (_, { id }) => <PartSymbolShowcase key={id} />,
});

export const Chips = meta.story({
	name: '칩',
	parameters: {
		caseConditions: [
			'Text는 파트 필터처럼 하나만 고를 때, Keyword는 후기 키워드처럼 여러 개를 고를 때 써요.',
			'Time은 30분 단위 시간 슬롯이고, 이미 확정된 시간은 비활성으로 보여줘요.',
			'Tag는 직접 적어 넣은 관심사이고 × 로 지워요.',
		],
	},
	render: (_, { id }) => <ChipShowcase key={id} />,
});

export const Badges = meta.story({
	name: '배지',
	parameters: {
		caseConditions: [
			'Box는 배경이 있는 상자형이고 neutral · info · success · warning · danger 다섯 톤이 있어요.',
			'내 커피챗의 받음 · 보냄 방향은 둥근 Box로 보여줘요.',
		],
	},
	render: (_, { id }) => <BadgeShowcase key={id} />,
});

Chips.test('파트 칩을 누르면 그 칩만 선택돼요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const all = canvas.getByRole('button', { name: '전체' });
	const design = canvas.getByRole('button', { name: '디자인' });

	await expect(all).toHaveAttribute('aria-pressed', 'true');
	await userEvent.click(design);
	await expect(design).toHaveAttribute('aria-pressed', 'true');
	await expect(all).toHaveAttribute('aria-pressed', 'false');
});

Chips.test('확정된 시간 칩은 누를 수 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('button', { name: '19:30' })).toBeDisabled();
});

Chips.test('태그의 삭제 버튼을 누르면 태그가 사라져요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: '포트폴리오 삭제' }));
	await expect(canvas.queryByText('포트폴리오')).not.toBeInTheDocument();
});
