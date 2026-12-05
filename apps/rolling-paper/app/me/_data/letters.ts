import type { LetterPaper } from '@/shared/rolling-paper';

export const myName = '김디퍼';

const sampleSentAt = '2026-12-01T12:00:00+09:00';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
	timeZone: 'Asia/Seoul',
	month: '2-digit',
	day: '2-digit',
});

export function formatLetterDate(sentAt: string) {
	return dateFormatter.format(new Date(sentAt)).replace('/', '.');
}

export interface InboxLetter {
	id: string;
	counterpart: { id: number; name: string };
	paper: LetterPaper;
	message: string;
	isSecret: boolean;
	isNew?: boolean;
	sentAt: string;
	angle: number;
}

export const receivedLetters: InboxLetter[] = [
	{
		id: 'received-1',
		counterpart: { id: 1, name: '김나래' },
		paper: 'holly',
		message:
			'함께했던 올 한 해가 오래 기억에 남을 것 같아요. 추운 연말 따뜻하게 보내시고 내년에도 즐거운 일만 가득하세요!',
		isSecret: false,
		isNew: true,
		sentAt: sampleSentAt,
		angle: 2,
	},
	{
		id: 'received-2',
		counterpart: { id: 2, name: '박다온' },
		paper: 'tree',
		message:
			'항상 밝게 맞아줘서 고마웠어요. 덕분에 팀에서 저도 더 편하게 이야기를 꺼낼 수 있었어요.',
		isSecret: true,
		isNew: true,
		sentAt: sampleSentAt,
		angle: -3,
	},
	{
		id: 'received-3',
		counterpart: { id: 3, name: '이루리' },
		paper: 'bells',
		message: '같이 고민하고 해결책을 찾아가던 날들이 좋았어요. 앞으로도 서로 응원해요!',
		isSecret: false,
		sentAt: sampleSentAt,
		angle: 3,
	},
	{
		id: 'received-4',
		counterpart: { id: 4, name: '정여름' },
		paper: 'snowman',
		message: '아낌없이 의견을 나눠줘서 고마웠어요. 다음에도 함께 작업할 기회가 있으면 좋겠어요.',
		isSecret: false,
		sentAt: sampleSentAt,
		angle: -2,
	},
	{
		id: 'received-5',
		counterpart: { id: 5, name: '김하늘' },
		paper: 'tree',
		message: '프로젝트를 같이 마무리해서 기뻤어요. 그동안 정말 수고 많으셨고 행복한 연말 보내세요!',
		isSecret: false,
		sentAt: sampleSentAt,
		angle: -3,
	},
	{
		id: 'received-6',
		counterpart: { id: 6, name: '문지우' },
		paper: 'holly',
		message: '작은 일에도 먼저 도와줘서 든든했어요. 덕분에 한 해를 잘 마무리할 수 있었어요.',
		isSecret: false,
		sentAt: sampleSentAt,
		angle: 2,
	},
];

export const sentLetters: InboxLetter[] = [
	{
		id: 'sent-1',
		counterpart: { id: 2, name: '박다온' },
		paper: 'snowman',
		message: '같이 밤늦게까지 이야기하면서 많이 배웠어요. 즐거운 연말 보내세요!',
		isSecret: true,
		sentAt: sampleSentAt,
		angle: -2,
	},
	{
		id: 'sent-2',
		counterpart: { id: 3, name: '이루리' },
		paper: 'tree',
		message:
			'이번 프로젝트에서 새로운 관점을 많이 배웠어요. 바쁜 와중에도 늘 답변해줘서 고마웠어요.',
		isSecret: false,
		sentAt: sampleSentAt,
		angle: -3,
	},
	{
		id: 'sent-3',
		counterpart: { id: 5, name: '김하늘' },
		paper: 'bells',
		message: '가끔씩 같이 웃던 순간들이 오래 남을 것 같아요. 내년에도 재미있는 일 많이 만들어요!',
		isSecret: false,
		sentAt: sampleSentAt,
		angle: 3,
	},
];
