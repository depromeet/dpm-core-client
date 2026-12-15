import Image from 'next/image';
import Link from 'next/link';
import { memo, useState } from 'react';
import { Txt } from '@depromeet/dpm-system';

import type { RollingPaperPageItem } from '@/shared/api/rolling-paper';
import { Lock } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui';
import { cn } from '@/shared/utils';

import { LetterDetail } from '../letter-detail';
import { type LetterPaper, letterCardImages, letterCardSizes } from '../letter-images';
import { useRecipientWriteHref } from './recipient-write-href';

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
	const [detail, setDetail] = useState<{ trigger: HTMLButtonElement; open: boolean } | null>(null);
	const writeHref = useRecipientWriteHref();
	const isPrivate = letter.visibility === 'PRIVATE';

	return (
		<>
			<button
				type="button"
				aria-haspopup="dialog"
				aria-expanded={detail?.open ?? false}
				onClick={(event) => setDetail({ trigger: event.currentTarget, open: true })}
				aria-label={`${sender}님이 쓴 ${isPrivate ? '비밀 ' : ''}롤링페이퍼 상세 보기`}
				className="focus-visible:outline-rp-sora absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2"
			/>
			{detail ? (
				<LetterDetail
					title={`${recipient}님의 롤링페이퍼`}
					dialogTitle={`${sender}님이 쓴 롤링페이퍼`}
					trigger={detail.trigger}
					open={detail.open}
					onOpenChange={(open) => setDetail({ ...detail, open })}
					onCloseComplete={() => setDetail(null)}
					content={letter.content}
					createdAt={letter.createdAt}
					isPrivate={isPrivate}
					paper={letterPapers[letter.stationery]}
					sender={sender}
					recipient={recipient}
				>
					<Button asChild variant="gradient">
						<Link
							className="pointer-events-auto group-data-[state=closed]:pointer-events-none motion-safe:transition-opacity motion-safe:duration-60 motion-safe:group-data-[state=closed]:opacity-0"
							href={writeHref}
						>
							{recipient}님에게 롤링페이퍼 쓰기
						</Link>
					</Button>
				</LetterDetail>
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
