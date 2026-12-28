import Link from 'next/link';

import { Badge } from '@/components/coffee-chat/badge';
import { PartSymbol } from '@/components/coffee-chat/part-symbol';

import { COFFEE_CHAT_ROUTES, type CoffeeChatDipper } from '../_lib/coffee-chat-home';
import { formatPartLabel } from '../_lib/format';

/** 열어둔 디퍼 한 줄 · 누르면 디퍼 명함으로 가요. */
export const CoffeeChatDipperListItem = ({
	dipper,
	onNavigate,
}: {
	dipper: CoffeeChatDipper;
	onNavigate: () => void;
}) => (
	<Link
		href={COFFEE_CHAT_ROUTES.dipperCard(dipper.memberId)}
		onClick={(event) => {
			// 새 탭이나 새 창으로 열면 현재 목록을 떠나지 않아요.
			if (
				event.defaultPrevented ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				event.altKey ||
				event.button !== 0
			)
				return;
			onNavigate();
		}}
		className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3"
	>
		<PartSymbol part={dipper.part} size={44} />
		<span className="flex min-w-0 flex-1 flex-col gap-0.5">
			<span className="flex items-center gap-1.5">
				<span className="truncate text-body1 font-bold text-gray-900">{dipper.name}</span>
				<span className="shrink-0 text-caption1 font-medium text-gray-400">
					{dipper.teamNumber}팀
				</span>
			</span>
			{dipper.company ? (
				<span className="truncate text-body2 font-medium tracking-[-0.02em] text-gray-600">
					{dipper.company}
				</span>
			) : null}
		</span>
		<Badge shape="round" className="bg-white">
			{formatPartLabel(dipper.part)}
		</Badge>
	</Link>
);
