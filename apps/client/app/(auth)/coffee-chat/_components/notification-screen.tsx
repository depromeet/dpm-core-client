'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChevronLeft } from '@dpm-core/shared';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { type CoffeeChatNotification, groupNotificationsByDay } from '../_lib/notification';
import { NotificationListItem } from './notification-list-item';

interface NotificationScreenProps {
	notifications: CoffeeChatNotification[];
	/** 상대 시간을 계산하는 기준 시각 (ISO 8601). Storybook에서 고정하려고 받아요. */
	now: string;
	/** 알림을 눌렀을 때 읽음 처리 · API가 나오면 mutation으로 바꿔요. */
	onRead?: (notificationId: number) => void;
}

export const NotificationScreen = ({ notifications, now, onRead }: NotificationScreenProps) => {
	const [items, setItems] = useState(notifications);
	const nowDate = new Date(now);
	const groups = groupNotificationsByDay(items, nowDate);

	const handleRead = (notificationId: number) => {
		setItems((current) =>
			current.map((item) =>
				item.notificationId === notificationId ? { ...item, isRead: true } : item,
			),
		);
		onRead?.(notificationId);
	};

	return (
		<div className="flex min-h-dvh flex-col bg-white">
			<NotificationAppBar />
			<main className="flex flex-1 flex-col pb-10">
				{items.length === 0 ? (
					<p className="flex flex-1 items-center justify-center text-body2 font-medium text-gray-400">
						아직 알림이 없어요
					</p>
				) : (
					<>
						<NotificationGroup
							label="오늘"
							items={groups.today}
							now={nowDate}
							onRead={handleRead}
						/>
						{groups.today.length > 0 && groups.earlier.length > 0 ? (
							<div aria-hidden="true" className="h-2 bg-gray-50" />
						) : null}
						<NotificationGroup
							label="이전"
							items={groups.earlier}
							now={nowDate}
							onRead={handleRead}
						/>
					</>
				)}
			</main>
		</div>
	);
};

const NotificationGroup = ({
	label,
	items,
	now,
	onRead,
}: {
	label: string;
	items: CoffeeChatNotification[];
	now: Date;
	onRead: (notificationId: number) => void;
}) => {
	if (items.length === 0) return null;

	return (
		<section aria-label={label} className="pt-4">
			<h2 className="px-4 text-body2 font-semibold text-gray-500">{label}</h2>
			<ul>
				{items.map((notification) => (
					<NotificationListItem
						key={notification.notificationId}
						notification={notification}
						now={now}
						onRead={onRead}
					/>
				))}
			</ul>
		</section>
	);
};

const NotificationAppBar = () => {
	const router = useRouter();

	const handleBackClick = () => {
		if (window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(COFFEE_CHAT_ROUTES.home);
	};

	return (
		<header className="relative flex h-12 shrink-0 items-center px-3">
			<button
				type="button"
				aria-label="뒤로 가기"
				onClick={handleBackClick}
				className="flex size-8 cursor-pointer items-center justify-center"
			>
				<ChevronLeft className="[&_path]:fill-gray-900" />
			</button>
			<h1 className="absolute left-1/2 -translate-x-1/2 text-body1 font-bold text-gray-900">
				알림
			</h1>
		</header>
	);
};
