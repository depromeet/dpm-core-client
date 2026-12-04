import type { LetterPaper } from '@/shared/rolling-paper';

interface LetterPreviewBase {
	id: number | string;
	paper: LetterPaper;
	writtenByMe: boolean;
}

type LetterPreview = LetterPreviewBase &
	({ isSecret: true } | { isSecret: false; sender: string; message: string; date: string });

export type TiltedLetterPreview = LetterPreview & { angle: number };

export const mockLetters: LetterPreview[] = [
	{ id: 1, paper: 'holly', writtenByMe: false, isSecret: true },
	{ id: 2, paper: 'tree', writtenByMe: true, isSecret: true },
	{
		id: 3,
		paper: 'bells',
		writtenByMe: false,
		isSecret: false,
		sender: '홍길동',
		message:
			'이번 기수 동안 함께 프로젝트를 하면서 많이 배웠어요. 늦게까지 같이 고민해 준 날들이 기억에 남아요. 따뜻한 연말 보내세요!',
		date: '12.01',
	},
	{
		id: 4,
		paper: 'snowman',
		writtenByMe: false,
		isSecret: false,
		sender: '홍길동',
		message:
			'덕분에 낯설었던 첫 모임이 편해졌어요. 한 번 더 같이 작업할 기회가 생기면 좋겠어요. 내년에도 좋은 일만 가득하길 바라요!',
		date: '12.01',
	},
	{
		id: 5,
		paper: 'tree',
		writtenByMe: false,
		isSecret: false,
		sender: '홍길동',
		message: '이번 기수 동안 함께할 수 있어서 즐거웠어요. 따뜻하고 행복한 연말 보내세요!',
		date: '12.01',
	},
	{
		id: 6,
		paper: 'holly',
		writtenByMe: true,
		isSecret: false,
		sender: '김디퍼',
		message: '덕분에 이번 프로젝트를 즐겁게 마무리했어요. 내년에도 응원할게요!',
		date: '12.01',
	},
];
