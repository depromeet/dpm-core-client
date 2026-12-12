import type { ReceivedRollingPaper, SentRollingPaper } from '@/shared/api/rolling-paper';
import type { LetterPaper } from '@/shared/rolling-paper';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
	timeZone: 'Asia/Seoul',
	month: '2-digit',
	day: '2-digit',
});

const letterPapers = {
	HOLLY: 'holly',
	BELL: 'bells',
	TREE: 'tree',
	SNOWMAN: 'snowman',
} satisfies Record<ReceivedRollingPaper['stationery'], LetterPaper>;

export interface InboxLetter {
	id: number;
	counterpartName: string;
	authorMemberId: number | null;
	paper: LetterPaper;
	message: string;
	isSecret: boolean;
	isNew: boolean;
	isReply: boolean;
	canReply: boolean;
	sentAt: string;
}

export function formatLetterDate(sentAt: string) {
	return dateFormatter.format(new Date(sentAt)).replace('/', '.');
}

export function toInboxLetter(letter: ReceivedRollingPaper | SentRollingPaper): InboxLetter {
	const isReceived = 'sender' in letter;
	const counterpart = isReceived ? letter.sender : letter.receiver;
	const { memberId } = counterpart;
	const canLinkAuthor =
		isReceived &&
		counterpart.isDeeper &&
		!counterpart.unknown &&
		Boolean(counterpart.name) &&
		typeof memberId === 'number' &&
		Number.isSafeInteger(memberId) &&
		memberId > 0;

	return {
		id: letter.rollingPaperId,
		counterpartName: counterpart.name ?? '알 수 없는 사용자',
		authorMemberId: canLinkAuthor ? memberId : null,
		paper: letterPapers[letter.stationery],
		message: letter.content,
		isSecret: letter.visibility === 'PRIVATE',
		isNew: isReceived && letter.isNew,
		isReply: isReceived && letter.isReply === true,
		canReply: isReceived && letter.canReply,
		sentAt: letter.createdAt,
	};
}
