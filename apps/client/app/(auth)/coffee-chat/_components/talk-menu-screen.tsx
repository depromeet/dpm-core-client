'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import {
	ChevronLeft,
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerTitle,
	toast,
} from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { mockApplyTalkMenuEvent, mockToggleTalkMenu } from '../_lib/mock-talk-menu';
import {
	type ApplyTalkMenuEvent,
	type CoffeeChatTalkMenu,
	formatTalkedCount,
	type ToggleTalkMenu,
} from '../_lib/talk-menu';
import { TalkMenuDrinkIllustration } from './talk-menu-drink';

interface TalkMenuScreenProps {
	talkMenu: CoffeeChatTalkMenu;
	onToggle?: ToggleTalkMenu;
	onApplyEvent?: ApplyTalkMenuEvent;
}

/**
 * 오늘의 토크 메뉴 (SEC-03-F08) · 자판기 버튼을 누르면 이야기 나눈 메뉴로 표시해요.
 * 음료가 떨어지는 모션은 디자이너 작업이라 정적인 화면만 그려요.
 */
export const TalkMenuScreen = ({
	talkMenu,
	onToggle = mockToggleTalkMenu,
	onApplyEvent = mockApplyTalkMenuEvent,
}: TalkMenuScreenProps) => {
	const [talkedMenuIds, setTalkedMenuIds] = useState(talkMenu.talkedMenuIds);
	const [isSecretSheetOpen, setIsSecretSheetOpen] = useState(false);
	const [hasAppliedEvent, setHasAppliedEvent] = useState(talkMenu.hasAppliedEvent);
	const total = talkMenu.menus.length;
	const talkedMenus = talkMenu.menus.filter((menu) => talkedMenuIds.includes(menu.menuId));

	const handleToggle = async (menuId: number) => {
		const talked = !talkedMenuIds.includes(menuId);
		const nextTalkedMenuIds = talked
			? [...talkedMenuIds, menuId]
			: talkedMenuIds.filter((id) => id !== menuId);
		// 누르면 화면을 먼저 바꾸고, 저장에 실패하면 되돌려요.
		setTalkedMenuIds(nextTalkedMenuIds);
		if (talked && nextTalkedMenuIds.length === total && !hasAppliedEvent) {
			setIsSecretSheetOpen(true);
		}
		try {
			await onToggle({ coffeeChatId: talkMenu.coffeeChatId, menuId, talked });
		} catch {
			setTalkedMenuIds((current) =>
				talked ? current.filter((id) => id !== menuId) : [...current, menuId],
			);
			toast.error('저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
		}
	};

	return (
		<div className="flex min-h-dvh flex-col bg-[#0F1942] text-white">
			<TalkMenuAppBar />
			<main className="flex flex-1 flex-col items-center px-5 pb-10">
				<h1 className="pt-4 text-center text-[22px] leading-[30px] font-bold">
					오늘의 <mark className="bg-[#FFE34F] px-0.5 text-gray-900">토크 메뉴</mark>,
					<br />
					뭐부터 뽑아볼까요?
				</h1>
				<p className="pt-2 text-body2 font-medium text-white/60">
					이야기 나눈 메뉴의 버튼을 눌러요.
				</p>

				<section
					aria-label="토크 메뉴 자판기"
					className="mt-6 flex w-full flex-col gap-3 rounded-[28px] border border-white/10 bg-white/5 p-4"
				>
					<ul className="grid grid-cols-3 gap-y-4 rounded-2xl border border-white/10 bg-white/5 px-2 py-4">
						{talkMenu.menus.map((menu) => {
							const isTalked = talkedMenuIds.includes(menu.menuId);
							return (
								<li
									key={menu.menuId}
									className="flex flex-col items-center gap-2 border-b border-white/10 pb-3"
								>
									<span className="relative">
										<TalkMenuDrinkIllustration drink={menu.drink} />
										{isTalked ? (
											<span
												aria-hidden="true"
												className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[20deg] rounded-sm bg-[#F04452] px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white"
											>
												TALKED
											</span>
										) : null}
									</span>
									<button
										type="button"
										aria-pressed={isTalked}
										onClick={() => handleToggle(menu.menuId)}
										className={cn(
											'cursor-pointer rounded-full px-2 py-1 text-caption1 font-semibold whitespace-nowrap transition-colors',
											isTalked ? 'bg-white/10 text-white/60' : 'bg-white text-gray-900',
										)}
									>
										{menu.label}
									</button>
								</li>
							);
						})}
					</ul>

					<div className="flex items-center gap-3">
						<output
							aria-label="이야기 나눈 메뉴 수"
							className="flex flex-col rounded-xl bg-black/40 px-3 py-2"
						>
							<span className="text-[10px] font-semibold text-white/50">TALKED</span>
							<span className="font-mono text-title2 font-bold">
								{formatTalkedCount(talkedMenus.length, total)}
							</span>
						</output>
						<span aria-hidden="true" className="flex flex-1 gap-2">
							<span className="size-4 rounded-full bg-[#F7A1B5]" />
							<span className="size-4 rounded-full bg-[#F8CF8A]" />
							<span className="size-4 rounded-full bg-[#9DDBAE]" />
						</span>
						<span
							aria-hidden="true"
							className="flex h-12 w-10 items-center justify-center rounded-xl border border-white/20"
						>
							<span className="h-6 w-1 rounded-full bg-white/80" />
						</span>
					</div>

					<section
						aria-label="꺼내는 곳"
						className="rounded-2xl border border-white/10 bg-black/30 px-3 pt-2 pb-3"
					>
						<h2 className="text-[10px] font-semibold text-white/50">꺼내는 곳</h2>
						<ul className="flex min-h-12 items-end justify-center gap-1 pt-2">
							{talkedMenus.map((menu) => (
								<li key={menu.menuId} className="rounded-lg bg-white/90 p-0.5">
									<TalkMenuDrinkIllustration drink={menu.drink} size={36} />
									<span className="sr-only">{menu.label}</span>
								</li>
							))}
						</ul>
					</section>
				</section>
			</main>

			<SecretMenuSheet
				open={isSecretSheetOpen}
				onOpenChange={setIsSecretSheetOpen}
				hasApplied={hasAppliedEvent}
				onApply={async () => {
					await onApplyEvent(talkMenu.coffeeChatId);
					setHasAppliedEvent(true);
				}}
			/>
		</div>
	);
};

const SecretMenuSheet = ({
	open,
	onOpenChange,
	hasApplied,
	onApply,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	hasApplied: boolean;
	onApply: () => Promise<void>;
}) => {
	const [isApplying, setIsApplying] = useState(false);
	const isApplyingRef = useRef(false);

	const handleApply = async () => {
		if (hasApplied || isApplyingRef.current) return;
		isApplyingRef.current = true;
		setIsApplying(true);
		try {
			await onApply();
			toast.success('기프티콘 이벤트에 응모했어요.');
			onOpenChange(false);
		} catch {
			toast.error('응모하지 못했어요. 잠시 후 다시 시도해 주세요.');
		} finally {
			isApplyingRef.current = false;
			setIsApplying(false);
		}
	};

	return (
		<Drawer open={open} onOpenChange={onOpenChange}>
			<DrawerContent className="inset-x-4 bottom-4 rounded-3xl bg-white p-4 pb-[calc(16px+var(--safe-area-inset-bottom))]">
				<div className="relative flex h-40 items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#C9C6F2] to-[#A7A3E0]">
					<span className="absolute top-3 left-3 rounded-full bg-white/30 px-2 py-0.5 text-[10px] font-bold text-white">
						TODAY EVENT
					</span>
					<TalkMenuDrinkIllustration drink="iced-coffee" size={120} />
				</div>
				<DrawerTitle className="pt-5 text-center text-title2 font-bold text-gray-900">
					커피 기프티콘 발견!
				</DrawerTitle>
				<DrawerDescription className="pt-1 text-center text-body2 font-medium text-gray-500">
					토크 메뉴 9개를 모두 이야기 나눴어요. 응모하면 추첨으로 기프티콘을 드려요.
				</DrawerDescription>
				<div className="flex flex-col gap-2 pt-5">
					<button
						type="button"
						disabled={hasApplied || isApplying}
						onClick={handleApply}
						className="h-12 cursor-pointer rounded-xl bg-gray-900 text-body1 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
					>
						{hasApplied ? '응모했어요' : '응모하기'}
					</button>
					<button
						type="button"
						onClick={() => onOpenChange(false)}
						className="h-10 cursor-pointer text-body2 font-medium text-gray-500"
					>
						닫기
					</button>
				</div>
			</DrawerContent>
		</Drawer>
	);
};

const TalkMenuAppBar = () => {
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
				<ChevronLeft className="[&_path]:fill-white" />
			</button>
			<span className="absolute left-1/2 -translate-x-1/2 text-body1 font-semibold">
				커피챗 가이드
			</span>
		</header>
	);
};
