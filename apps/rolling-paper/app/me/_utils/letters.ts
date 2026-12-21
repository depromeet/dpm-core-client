import type {
	PendingRollingPaper,
	ReceivedRollingPaper,
	SentRollingPaper,
	SentRollingPapersResponse,
} from '@/shared/api/rolling-paper';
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

export type SentLetter = SentRollingPaper | PendingRollingPaper;

export interface InboxLetter {
	id: number;
	counterpartName: string;
	authorMemberId: number | null;
	paper: LetterPaper;
	message: string;
	isSecret: boolean;
	isPending: boolean;
	giftToken: string | null;
	isFirstGiftReply: boolean;
	isNew: boolean;
	isReply: boolean;
	canReply: boolean;
	sentAt: string;
}

export function formatLetterDate(sentAt: string) {
	return dateFormatter.format(new Date(sentAt)).replace('/', '.');
}

export function getSentLetters({ rollingPapers, pendingRollingPapers }: SentRollingPapersResponse) {
	const letters = [...rollingPapers, ...pendingRollingPapers];
	letters.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
	return letters;
}

export function toInboxLetter(letter: ReceivedRollingPaper | SentLetter): InboxLetter {
	const isReceived = 'sender' in letter;
	const isPending = 'giftId' in letter;
	const sender = isReceived ? letter.sender : null;
	const memberId = sender?.memberId;
	const counterpartName = (() => {
		if (isPending) {
			return letter.recipientName;
		}
		if (isReceived) {
			return letter.sender.name;
		}
		return letter.receiver.name;
	})();
	const canLinkAuthor =
		sender?.isDeeper &&
		!sender.unknown &&
		Boolean(sender.name) &&
		typeof memberId === 'number' &&
		Number.isSafeInteger(memberId) &&
		memberId > 0;

	return {
		id: isPending ? letter.giftId : letter.rollingPaperId,
		isPending,
		giftToken: isPending ? letter.token : null,
		isFirstGiftReply: isReceived && letter.fromGift && !letter.hasReplied,
		counterpartName: counterpartName ?? '알 수 없는 사용자',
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
