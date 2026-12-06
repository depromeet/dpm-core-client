'use client';

import { memo, useCallback, useRef, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@depromeet/dpm-system';

import { Button } from '@/shared/components/ui';
import { InvitationShareBottomSheet } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';

import type { InboxLetter } from '../../_data/letters';
import { receivedLetters, sentLetters } from '../../_data/letters';
import { LetterDetail, type LetterSelection } from '../letter-detail';
import { InboxEmptyState } from './inbox-empty-state';
import { InboxHeader } from './inbox-header';
import { InboxLetterList } from './inbox-letter-list';

const hasReceivedLetters = true;
const hasSentLetters = true;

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
	const [activeTab, setActiveTab] = useState('received');

	const tabs = [
		{ id: 'received', label: '받은 롤페', letters: hasReceivedLetters ? receivedLetters : [] },
		{ id: 'sent', label: '보낸 롤페', letters: hasSentLetters ? sentLetters : [] },
	];
	const hasActiveLetters = activeTab === 'received' ? hasReceivedLetters : hasSentLetters;

	return (
		<div className="relative z-10 flex w-full flex-1 flex-col supports-[-webkit-touch-callout:none]:min-h-0">
			<Tabs
				value={activeTab}
				onValueChange={setActiveTab}
				className="grow supports-[-webkit-touch-callout:none]:flex supports-[-webkit-touch-callout:none]:min-h-0 supports-[-webkit-touch-callout:none]:flex-col"
			>
				<InboxHeader>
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
				</InboxHeader>
				{tabs.map(({ id, letters }) => (
					<TabsContent
						key={id}
						value={id}
						className="min-h-0 flex-col data-[state=active]:flex supports-[-webkit-touch-callout:none]:overflow-y-auto supports-[-webkit-touch-callout:none]:overscroll-y-contain"
					>
						{letters.length ? (
							<InboxLetterList
								letters={letters}
								isReceived={id === 'received'}
								onSelectLetter={onSelectLetter}
							/>
						) : (
							<InboxEmptyState isReceived={id === 'received'} />
						)}
					</TabsContent>
				))}
			</Tabs>
			{hasActiveLetters ? (
				<AppLayout.Footer className="pt-5 [--rp-wide-background-image:var(--background-image-rp-footer-night)]">
					<InvitationShareBottomSheet>
						<Button type="button" variant="gradient">
							나도 초대장 보내기
						</Button>
					</InvitationShareBottomSheet>
				</AppLayout.Footer>
			) : null}
		</div>
	);
});
