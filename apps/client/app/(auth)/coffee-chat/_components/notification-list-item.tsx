import Link from 'next/link';
import { cn } from '@dpm-core/utils/cn';

import { Badge } from '@/components/coffee-chat/badge';
import { PartSymbol } from '@/components/coffee-chat/part-symbol';

import {
	type CoffeeChatNotification,
	formatNotificationTime,
	getNotificationBadge,
	getNotificationHref,
	getNotificationTrailing,
} from '../_lib/notification';

interface NotificationListItemProps {
	notification: CoffeeChatNotification;
	now: Date;
	onRead: (notificationId: number) => void;
	onSendNudge: (notificationId: number) => void;
}

/** 알림 한 줄 · 누르면 읽음으로 바꾸고 종류별 화면으로 가요. */
export const NotificationListItem = ({
	notification,
	now,
	onRead,
	onSendNudge,
}: NotificationListItemProps) => {
	const badge = getNotificationBadge(notification.kind);
	const trailing = getNotificationTrailing(notification);
	const handleRead = () => {
		if (!notification.isRead) onRead(notification.notificationId);
	};

	return (
		<li className="relative flex gap-3 px-4 py-4">
			<span className="relative shrink-0">
				<PartSymbol part={notification.partner.part} size={40} />
				{notification.isRead ? null : (
					<>
						<span
							aria-hidden="true"
							className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-red-500"
						/>
						<span className="sr-only">안 읽음</span>
					</>
				)}
			</span>
			<span className="flex min-w-0 flex-1 flex-col gap-1">
				<span className="flex items-center gap-1.5">
					<Badge shape="round" tone={badge.tone}>
						{badge.label}
					</Badge>
					<span className="text-caption1 font-medium text-gray-400">
						{formatNotificationTime(notification.createdAt, now)}
					</span>
				</span>
				<Link
					href={getNotificationHref(notification)}
					onClick={handleRead}
					className={cn(
						'text-body1 font-bold after:absolute after:inset-0',
						notification.isRead ? 'text-gray-700' : 'text-gray-900',
					)}
				>
					{notification.title}
				</Link>
				<span className="text-body2 font-medium text-gray-500">{notification.body}</span>
				{trailing?.kind === 'action' ? (
					<Link
						href={trailing.href}
						onClick={handleRead}
						className="relative z-10 mt-1.5 self-start rounded-full bg-gray-900 px-3 py-1.5 text-body2 font-semibold text-white"
					>
						{trailing.label}
					</Link>
				) : null}
				{trailing?.kind === 'nudge' ? (
					<button
						type="button"
						disabled={trailing.isSent}
						onClick={() => {
							handleRead();
							onSendNudge(notification.notificationId);
						}}
						className="relative z-10 mt-1.5 cursor-pointer self-start rounded-full bg-gray-900 px-3 py-1.5 text-body2 font-semibold text-white disabled:cursor-default disabled:bg-gray-100 disabled:text-gray-400"
					>
						{trailing.isSent ? '콕 찔렀어요' : '콕 찌르기'}
					</button>
				) : null}
				{trailing?.kind === 'text' ? (
					<span className="mt-1 text-body2 font-semibold text-gray-400">{trailing.label}</span>
				) : null}
			</span>
		</li>
	);
};
