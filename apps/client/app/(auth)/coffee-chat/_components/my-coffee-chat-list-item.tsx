import Link from 'next/link';
import { cn } from '@dpm-core/utils/cn';

import { Badge } from '@/components/coffee-chat/badge';
import { ChevronRightSmallIcon } from '@/components/coffee-chat/icons';
import { PartSymbol } from '@/components/coffee-chat/part-symbol';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { formatPartLabel } from '../_lib/format';
import {
	DIMMED_ROW_STATES,
	formatMyCoffeeChatSchedule,
	getMyCoffeeChatRowLink,
	getMyCoffeeChatRowState,
	MY_COFFEE_CHAT_ROW_TRAILINGS,
	type MyCoffeeChat,
	type MyCoffeeChatRowState,
} from '../_lib/my-coffee-chat';

interface MyCoffeeChatListItemProps {
	coffeeChat: MyCoffeeChat;
	/** 확정 · 당일 줄을 누르면 위쪽 예정된 커피챗 카드로 옮겨요. */
	onSelectUpcoming?: (coffeeChatId: number) => void;
}

/**
 * 내 커피챗 목록 한 줄 · 상태별 오른쪽 버튼 · 문구는 `MY_COFFEE_CHAT_ROW_TRAILINGS`에서 정해요.
 * 줄 전체를 누르는 동작은 `getMyCoffeeChatRowLink`에서 정하고, 오른쪽 버튼은 그 위에 따로 눌려요.
 */
export const MyCoffeeChatListItem = ({
	coffeeChat,
	onSelectUpcoming,
}: MyCoffeeChatListItemProps) => {
	const state = getMyCoffeeChatRowState(coffeeChat);
	const isDimmed = DIMMED_ROW_STATES.has(state);
	const rowLink = getMyCoffeeChatRowLink(coffeeChat, state);
	const { name } = coffeeChat.partner;

	return (
		<li
			data-state={state}
			className="relative flex items-center gap-3 rounded-xl bg-gray-50 py-3 pr-3 pl-4"
		>
			{rowLink?.kind === 'detail' ? (
				<Link
					href={rowLink.href}
					aria-label={`${name} 커피챗 상세 보기`}
					className="absolute inset-0 rounded-xl"
				/>
			) : null}
			{rowLink?.kind === 'upcoming' && onSelectUpcoming ? (
				<button
					type="button"
					aria-label={`${name} 예정된 커피챗 카드 보기`}
					onClick={() => onSelectUpcoming(coffeeChat.coffeeChatId)}
					className="absolute inset-0 cursor-pointer rounded-xl"
				/>
			) : null}
			<span className={cn('relative shrink-0', isDimmed && 'opacity-40')}>
				<PartSymbol part={coffeeChat.partner.part} size={44} />
				{coffeeChat.isUnread ? (
					<>
						<span
							aria-hidden="true"
							className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-red-500"
						/>
						<span className="sr-only">새 소식</span>
					</>
				) : null}
			</span>
			<span className="flex min-w-0 flex-1 flex-col gap-0.5">
				<span className="flex items-center gap-1.5">
					<span
						className={cn(
							'truncate text-body1 font-bold',
							isDimmed ? 'text-gray-400' : 'text-gray-900',
						)}
					>
						{coffeeChat.partner.name}
					</span>
					<Badge shape="round" className="bg-white">
						{formatPartLabel(coffeeChat.partner.part)}
					</Badge>
					<Badge shape="round" tone={coffeeChat.direction === 'RECEIVED' ? 'info' : 'neutral'}>
						{coffeeChat.direction === 'RECEIVED' ? '받음' : '보냄'}
					</Badge>
				</span>
				<span
					className={cn(
						'truncate text-body2 font-medium',
						isDimmed ? 'text-gray-400' : 'text-gray-600',
					)}
				>
					{getSubtitle(coffeeChat, state)}
				</span>
			</span>
			<RowTrailing coffeeChat={coffeeChat} state={state} />
		</li>
	);
};

const getSubtitle = (coffeeChat: MyCoffeeChat, state: MyCoffeeChatRowState) => {
	if (state === 'RESPONSE_DUE_SOON') return coffeeChat.responseDueLabel;
	if (state === 'COUNTER_RECEIVED') return '새 시간 제안이 왔어요';
	return formatMyCoffeeChatSchedule(coffeeChat);
};

const RowTrailing = ({
	coffeeChat,
	state,
}: {
	coffeeChat: MyCoffeeChat;
	state: MyCoffeeChatRowState;
}) => {
	const trailing = MY_COFFEE_CHAT_ROW_TRAILINGS[state];

	if (trailing.kind === 'action') {
		const href =
			trailing.action === 'writeReview'
				? COFFEE_CHAT_ROUTES.review(coffeeChat.coffeeChatId)
				: COFFEE_CHAT_ROUTES.request(coffeeChat.coffeeChatId);
		return (
			<Link
				href={href}
				aria-label={`${coffeeChat.partner.name} 커피챗 ${trailing.label}`}
				className="relative z-10 shrink-0 rounded-full bg-gray-900 px-3 py-1.5 text-body2 font-semibold text-white"
			>
				{trailing.label}
			</Link>
		);
	}

	const label = state === 'CONFIRMED' ? `D-${coffeeChat.dDay}` : trailing.label;
	return (
		<span
			className={cn(
				'flex shrink-0 items-center gap-0.5 text-body2',
				trailing.tone === 'accent' ? 'font-bold text-[#5E83FE]' : 'font-medium text-gray-500',
			)}
		>
			{label}
			{'hasChevron' in trailing && trailing.hasChevron ? (
				<ChevronRightSmallIcon className="text-gray-400" />
			) : null}
		</span>
	);
};
