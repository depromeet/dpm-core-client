import type { Metadata } from 'next';

import { DipperCardScreen } from '../../_components/dipper-card-screen';
import { MOCK_DIPPER_CARD } from '../../_lib/mock-dipper-card';

export const metadata: Metadata = {
	title: '내 명함 미리보기 - Depromeet',
};

/** 다른 디퍼에게 보이는 내 명함 · 내 명함이라 하단 버튼은 숨겨요. 서버 API가 나오기 전까지 목 데이터로 그려요. */
export default function MyDipperCardPreviewPage() {
	return (
		<DipperCardScreen
			card={{ ...MOCK_DIPPER_CARD, apply: { status: 'HIDDEN', reason: 'MINE' } }}
			source="coffee-chat"
		/>
	);
}
