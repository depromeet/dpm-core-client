'use client';

import { type FocusEventHandler, memo, useCallback, useRef, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@depromeet/dpm-system';

import type { InboxLetter } from '../../_data/letters';
import { receivedLetters, sentLetters } from '../../_data/letters';
import { LetterDetail, type LetterSelection } from '../letter-detail';
import { InboxHeader } from './inbox-header';
import { InboxLetterList } from './inbox-letter-list';

const tabs = [
	{ id: 'received', label: '받은 롤페', letters: receivedLetters },
	{ id: 'sent', label: '보낸 롤페', letters: sentLetters },
] as const;

export function Inbox() {
	const [selection, setSelection] = useState<LetterSelection | null>(null);

	const triggerRef = useRef<HTMLButtonElement>(null);

	const handleSelectLetter = useCallback(
		(letter: InboxLetter, isReceived: boolean, trigger: HTMLButtonElement) => {
			triggerRef.current = trigger;
			setSelection({ letter, isReceived });
		},
		[],
	);

	const handleCloseLetter = () => {
		setSelection(null);
	};

	const handleRestoreFocus = () => {
		triggerRef.current?.focus({ preventScroll: true });
	};

	return (
		<>
			<InboxTabs onSelectLetter={handleSelectLetter} />
			<LetterDetail
				selection={selection}
				onClose={handleCloseLetter}
				onRestoreFocus={handleRestoreFocus}
			/>
		</>
	);
}

interface InboxTabsProps {
	onSelectLetter: (letter: InboxLetter, isReceived: boolean, trigger: HTMLButtonElement) => void;
}

const InboxTabs = memo(function InboxTabs({ onSelectLetter }: InboxTabsProps) {
	const headerRef = useRef<HTMLDivElement>(null);

	const handleCardFocus: FocusEventHandler<HTMLButtonElement> = ({ currentTarget: card }) => {
		if (!card.matches(':focus-visible')) {
			return;
		}

		requestAnimationFrame(() => {
			if (document.activeElement !== card) {
				return;
			}

			const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
			const cardTop = card.getBoundingClientRect().top;
			if (cardTop >= headerBottom) {
				return;
			}

			const panel = card.closest<HTMLElement>('[role="tabpanel"]');
			const scrollTarget = panel && panel.scrollHeight > panel.clientHeight ? panel : window;
			scrollTarget.scrollBy({ top: cardTop - headerBottom - 4, behavior: 'instant' });
		});
	};

	return (
		<div className="relative z-10 flex w-full flex-1 flex-col supports-[-webkit-touch-callout:none]:min-h-0">
			<Tabs
				defaultValue="received"
				className="grow supports-[-webkit-touch-callout:none]:flex supports-[-webkit-touch-callout:none]:min-h-0 supports-[-webkit-touch-callout:none]:flex-col"
			>
				<div
					ref={headerRef}
					className="bg-rp-night-950 pt-safe-area-top sticky top-0 z-10 shrink-0 supports-[-webkit-touch-callout:none]:pt-[calc(3rem+var(--spacing-safe-area-top))]"
				>
					<InboxHeader />
					<div className="px-4 py-2">
						<TabsList
							aria-label="내 롤링페이퍼"
							className="bg-rp-background-night-raised h-12 rounded-xl p-1"
						>
							{tabs.map(({ id, label, letters }) => (
								<TabsTrigger
									key={id}
									value={id}
									className="text-rp-label-night-accent data-[state=active]:bg-rp-sora data-[state=active]:text-rp-label-on-sora min-h-0 min-w-0 gap-0.5 rounded-lg border-b-0 font-normal data-[state=active]:font-bold forced-colors:data-[state=active]:outline"
								>
									{label}
									<span className="font-semibold">{letters.length}</span>
								</TabsTrigger>
							))}
						</TabsList>
					</div>
				</div>
				{tabs.map(({ id, letters }) => (
					<TabsContent
						key={id}
						value={id}
						className="supports-[-webkit-touch-callout:none]:min-h-0 supports-[-webkit-touch-callout:none]:flex-1 supports-[-webkit-touch-callout:none]:overflow-y-auto supports-[-webkit-touch-callout:none]:overscroll-y-contain"
					>
						<InboxLetterList
							letters={letters}
							isReceived={id === 'received'}
							onSelectLetter={onSelectLetter}
							onCardFocus={handleCardFocus}
						/>
					</TabsContent>
				))}
			</Tabs>
		</div>
	);
});
