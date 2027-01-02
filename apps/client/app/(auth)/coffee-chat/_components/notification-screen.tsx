'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChevronLeft, toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { Chip } from '@/components/coffee-chat/chip';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import {
	MOCK_NOTIFICATION_NOW,
	MOCK_NOTIFICATIONS,
	mockSendNudge,
} from '../_lib/mock-notification';
import {
	type CoffeeChatNotification,
	filterNotifications,
	groupNotificationsByDay,
	NOTIFICATION_FILTER_LABELS,
	NOTIFICATION_FILTERS,
	type NotificationFilter,
} from '../_lib/notification';
import { NotificationListItem } from './notification-list-item';

/** 알림 페이지 컨테이너 · 서버 API가 나오기 전까지 목 데이터 · 고정 시각 · 목 콕 찌르기로 그려요. */
export const NotificationPageContent = () => (
	<NotificationScreen
		notifications={MOCK_NOTIFICATIONS}
		now={MOCK_NOTIFICATION_NOW}
		onSendNudge={mockSendNudge}
	/>
);

interface NotificationScreenProps {
	notifications: CoffeeChatNotification[];
	/** 상대 시간을 계산하는 기준 시각 (ISO 8601). Storybook에서 고정하려고 받아요. */
	now: string;
	/** 알림을 눌렀을 때 읽음 처리 · API가 나오면 mutation으로 바꿔요. */
	onRead?: (notificationId: number) => void;
	/** [콕 찌르기] · 실패하면 버튼을 되돌려요. API가 나오면 mutation으로 바꿔요. */
	onSendNudge?: (notificationId: number) => Promise<void>;
}

export const NotificationScreen = ({
	notifications,
	now,
	onRead,
	onSendNudge,
}: NotificationScreenProps) => {
	const [items, setItems] = useState(notifications);
	const [filter, setFilter] = useState<NotificationFilter>('all');
	const nowDate = new Date(now);
	const filtered = filterNotifications(items, filter);
	const groups = groupNotificationsByDay(filtered, nowDate);

	const handleRead = (notificationId: number) => {
		setItems((current) =>
			current.map((item) =>
				item.notificationId === notificationId ? { ...item, isRead: true } : item,
			),
		);
		onRead?.(notificationId);
	};

	const setNudgeStatus = (notificationId: number, nudgeStatus: 'AVAILABLE' | 'SENT') => {
		setItems((current) =>
			current.map((item) =>
				item.notificationId === notificationId ? { ...item, nudgeStatus } : item,
			),
		);
	};

	// 누르면 바로 '콕 찔렀어요'로 바꾸고, 보내지 못하면 되돌려요.
	const handleSendNudge = async (notificationId: number) => {
		setNudgeStatus(notificationId, 'SENT');
		try {
			await onSendNudge?.(notificationId);
		} catch {
			setNudgeStatus(notificationId, 'AVAILABLE');
			toast.error('콕 찌르지 못했어요. 잠시 후 다시 시도해 주세요.');
		}
	};

	return (
		<div className="flex min-h-dvh flex-col bg-white">
			<NotificationAppBar />
			<NotificationTabs />
			<fieldset className="flex gap-2 px-4 pt-4">
				<legend className="sr-only">알림 종류</legend>
				{NOTIFICATION_FILTERS.map((item) => (
					<Chip key={item} selected={item === filter} onClick={() => setFilter(item)}>
						{NOTIFICATION_FILTER_LABELS[item]}
					</Chip>
				))}
			</fieldset>
			<main className="flex flex-1 flex-col pb-10">
				{filtered.length === 0 ? (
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
							onSendNudge={handleSendNudge}
						/>
						{groups.today.length > 0 && groups.earlier.length > 0 ? (
							<div aria-hidden="true" className="h-2 bg-gray-50" />
						) : null}
						<NotificationGroup
							label="이전"
							items={groups.earlier}
							now={nowDate}
							onRead={handleRead}
							onSendNudge={handleSendNudge}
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
	onSendNudge,
}: {
	label: string;
	items: CoffeeChatNotification[];
	now: Date;
	onRead: (notificationId: number) => void;
	onSendNudge: (notificationId: number) => void;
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
						onSendNudge={onSendNudge}
					/>
				))}
			</ul>
		</section>
	);
};

/** 커피챗 · 모임 탭 · 모임 알림은 기획이 확정될 때까지 준비 중이에요. */
const NotificationTabs = () => (
	<nav aria-label="알림 구분" className="flex border-b border-gray-100 px-4">
		<span
			aria-current="page"
			className="flex-1 border-b-2 border-gray-900 py-3 text-center text-body1 font-bold text-gray-900"
		>
			커피챗
		</span>
		<button
			type="button"
			onClick={() => toast.info('모임 알림은 준비 중이에요.')}
			className={cn('flex-1 cursor-pointer py-3 text-body1 font-medium text-gray-400')}
		>
			모임
		</button>
	</nav>
);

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
