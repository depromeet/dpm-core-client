import Image from 'next/image';
import { memo, useRef, useState } from 'react';
import { Txt } from '@depromeet/dpm-system';

import type { RollingPaperPageItem } from '@/shared/api/rolling-paper';
import { Lock } from '@/shared/components/icons';
import { cn } from '@/shared/utils';

import { type LetterPaper, letterCardImages, letterCardSizes } from '../letter-images';
import { RecipientLetterDetail } from './recipient-letter-detail';

const sentDateFormat = new Intl.DateTimeFormat('en-US', {
	month: '2-digit',
	day: '2-digit',
	timeZone: 'Asia/Seoul',
});

export const letterPapers = {
	HOLLY: 'holly',
	BELL: 'bells',
	TREE: 'tree',
	SNOWMAN: 'snowman',
} satisfies Record<RollingPaperPageItem['stationery'], LetterPaper>;

const cardBackgrounds = {
	holly: 'bg-rp-paper-a',
	bells: 'bg-rp-paper-b-sm',
	tree: 'bg-rp-paper-c',
	snowman: 'bg-rp-paper-d-sm',
} satisfies Record<LetterPaper, string>;

interface RecipientLetterCardProps {
	letter: RollingPaperPageItem;
	recipient: string;
}

interface RecipientLetterTriggerProps extends RecipientLetterCardProps {
	sender: string;
}

function RecipientLetterTrigger({ letter, recipient, sender }: RecipientLetterTriggerProps) {
	const [detailState, setDetailState] = useState<'closed' | 'open' | 'closing'>('closed');

	const triggerRef = useRef<HTMLButtonElement>(null);

	const isOpen = detailState === 'open';
	const isPrivate = letter.visibility === 'PRIVATE';

	return (
		<>
			<button
				type="button"
				aria-haspopup="dialog"
				aria-expanded={isOpen}
				ref={triggerRef}
				onClick={() => setDetailState('open')}
				aria-label={`${sender}님이 쓴 ${isPrivate ? '비밀 ' : ''}롤링페이퍼 상세 보기`}
				className="focus-visible:outline-rp-sora absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2"
			/>
			{detailState !== 'closed' ? (
				<RecipientLetterDetail
					triggerRef={triggerRef}
					open={isOpen}
					onOpenChange={(open) => setDetailState(open ? 'open' : 'closing')}
					onCloseComplete={() => setDetailState('closed')}
					letter={letter}
					paper={letterPapers[letter.stationery]}
					sender={sender}
					recipient={recipient}
				/>
			) : null}
		</>
	);
}

export const RecipientLetterCard = memo(function RecipientLetterCard({
	letter,
	recipient,
}: RecipientLetterCardProps) {
	const { isSecret, rollingPaperId, stationery, createdAt, content } = letter;
	const isPrivate = letter.visibility === 'PRIVATE';
	const paper = letterPapers[stationery];
	const sender = letter.sender?.name ?? '알 수 없는 사용자';
	const angle = (rollingPaperId % 7) - 3;

	return (
		<li
			className={cn(
				'relative isolate flex aspect-square min-w-0 overflow-hidden rounded-[20px]',
				cardBackgrounds[paper],
			)}
			style={{ rotate: `${angle}deg` }}
		>
			<Image
				src={letterCardImages[paper]}
				alt=""
				fill
				sizes={letterCardSizes}
				loading="eager"
				decoding="sync"
				className="-z-10 object-cover"
			/>
			{isSecret ? (
				<div className="bg-rp-letter-secret-dim shadow-rp-inset-highlight *:drop-shadow-rp-letter flex flex-1 flex-col items-center justify-center gap-1.5">
					<Lock className="text-[#e8e6ef]" />
					<Txt variant="body1" weight="medium">
						비밀 메시지
					</Txt>
				</div>
			) : (
				<>
					<div className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-3 min-[360px]:px-5 min-[360px]:py-4.5">
						<Txt variant="body1" weight="semibold" className="shrink-0 truncate">
							From. {sender}
						</Txt>
						<Txt variant="body2" className="line-clamp-3 min-h-0 wrap-break-word">
							{content}
						</Txt>
						<div className="mt-auto flex shrink-0 items-center">
							{isPrivate ? <Lock className="size-5 text-[#e8e6ef]" /> : null}
							{createdAt ? (
								<time dateTime={createdAt} className="ml-auto text-xs/4 font-medium opacity-80">
									{sentDateFormat.format(new Date(createdAt)).replace('/', '.')}
								</time>
							) : null}
						</div>
					</div>
					<RecipientLetterTrigger letter={letter} recipient={recipient} sender={sender} />
				</>
			)}
		</li>
	);
});
