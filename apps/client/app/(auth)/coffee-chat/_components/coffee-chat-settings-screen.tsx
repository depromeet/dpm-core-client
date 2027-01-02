'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { ChevronLeft, toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { ChevronRightSmallIcon } from '@/components/coffee-chat/icons';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import {
	canSaveCoffeeChatSettings,
	type CoffeeChatSettings,
	getInterestDraftError,
	INTEREST_MAX_LENGTH,
	type SaveCoffeeChatOpen,
	type SaveCoffeeChatSettings,
} from '../_lib/coffee-chat-settings';
import { type CoffeeChatAvailableTime, formatWeekdays } from '../_lib/dipper-card';
import {
	mockSaveCoffeeChatOpen,
	mockSaveCoffeeChatSettings,
} from '../_lib/mock-coffee-chat-settings';
import { AvailableTimeSheet } from './available-time-sheet';

interface CoffeeChatSettingsScreenProps {
	initialSettings: CoffeeChatSettings;
	/** [완료] · API가 나오면 mutation으로 바꿔요. */
	onSave?: SaveCoffeeChatSettings;
	/** 열어두기 토글 · 누르는 즉시 저장하고, 실패하면 되돌려요. */
	onSaveOpen?: SaveCoffeeChatOpen;
}

export const CoffeeChatSettingsScreen = ({
	initialSettings,
	onSave = mockSaveCoffeeChatSettings,
	onSaveOpen = mockSaveCoffeeChatOpen,
}: CoffeeChatSettingsScreenProps) => {
	const router = useRouter();
	const [settings, setSettings] = useState(initialSettings);
	const [isSavingOpen, setIsSavingOpen] = useState(false);
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const isSavingRef = useRef(false);
	const canSave = canSaveCoffeeChatSettings(settings);

	const handleAddTime = (availableTime: CoffeeChatAvailableTime) => {
		setSettings((current) => ({
			...current,
			availableTimes: [...current.availableTimes, availableTime],
		}));
	};

	const handleRemoveTime = (index: number) => {
		setSettings((current) => ({
			...current,
			availableTimes: current.availableTimes.filter((_, itemIndex) => itemIndex !== index),
		}));
	};

	// 토글은 [완료]를 기다리지 않고 바로 저장해요. 실패하면 이전 값으로 되돌려요.
	const handleToggleOpen = async () => {
		if (isSavingOpen) return;
		const nextIsOpen = !settings.isOpen;
		setSettings((current) => ({ ...current, isOpen: nextIsOpen }));
		setIsSavingOpen(true);
		try {
			await onSaveOpen(nextIsOpen);
		} catch {
			setSettings((current) => ({ ...current, isOpen: !nextIsOpen }));
			toast.error('저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
		} finally {
			setIsSavingOpen(false);
		}
	};

	const handleAddInterest = (interest: string) => {
		setSettings((current) => ({ ...current, interests: [...current.interests, interest] }));
	};

	const handleRemoveInterest = (interest: string) => {
		setSettings((current) => ({
			...current,
			interests: current.interests.filter((item) => item !== interest),
		}));
	};

	const handleSave = async () => {
		if (!canSave || isSavingRef.current) return;
		isSavingRef.current = true;
		setIsSaving(true);
		try {
			await onSave({ availableTimes: settings.availableTimes, interests: settings.interests });
			toast.success('커피챗 설정을 저장했어요.');
			router.replace(COFFEE_CHAT_ROUTES.my);
		} catch {
			toast.error('저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
		} finally {
			isSavingRef.current = false;
			setIsSaving(false);
		}
	};

	return (
		<div className="flex min-h-dvh flex-col bg-[#F6F7FA]">
			<SettingsAppBar />
			<main className="flex flex-1 flex-col gap-3 px-4 pt-3 pb-28">
				<section className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4">
					<span className="flex flex-col gap-0.5">
						<span id="coffee-chat-open-label" className="text-body1 font-bold text-gray-900">
							커피챗 열어두기
						</span>
						<span className="text-caption1 font-medium text-gray-500">
							켜면 커피챗 탭 목록에 내가 보여요
						</span>
					</span>
					<button
						type="button"
						role="switch"
						aria-checked={settings.isOpen}
						aria-labelledby="coffee-chat-open-label"
						aria-busy={isSavingOpen}
						onClick={handleToggleOpen}
						className={cn(
							'relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors',
							settings.isOpen ? 'bg-[#5E83FE]' : 'bg-gray-200',
						)}
					>
						<span
							aria-hidden="true"
							className={cn(
								'absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform',
								settings.isOpen && 'translate-x-5',
							)}
						/>
					</button>
				</section>

				<section aria-labelledby="coffee-chat-times-title" className="rounded-2xl bg-white p-4">
					<div className="flex items-start justify-between gap-3">
						<span className="flex flex-col gap-0.5">
							<h2 id="coffee-chat-times-title" className="text-body1 font-bold text-gray-900">
								커피챗 가능한 시간
							</h2>
							<span className="text-caption1 font-medium text-gray-500">
								신청하는 디퍼는 이 시간 안에서만 고를 수 있어요
							</span>
						</span>
						<button
							type="button"
							onClick={() => setIsSheetOpen(true)}
							className="shrink-0 cursor-pointer text-body2 font-semibold text-[#5E83FE]"
						>
							+ 추가
						</button>
					</div>
					{settings.availableTimes.length > 0 ? (
						<ul className="mt-3 flex flex-col gap-2">
							{settings.availableTimes.map((availableTime, index) => {
								const label = formatAvailableTimeRow(availableTime);
								return (
									<li
										// 같은 시간을 두 번 넣을 수 있어서 순서를 함께 써요.
										key={`${label}-${index}`}
										className="flex items-center gap-2 rounded-xl bg-gray-50 py-3 pr-2 pl-3"
									>
										<span className="flex min-w-0 flex-1 gap-2 text-body2">
											<span className="shrink-0 font-bold text-gray-900">
												{formatWeekdays(availableTime.days)}
											</span>
											<span className="truncate font-medium text-gray-600">
												{[
													availableTime.memo,
													`${availableTime.startTime} – ${availableTime.endTime}`,
												]
													.filter(Boolean)
													.join(' ')}
											</span>
										</span>
										<button
											type="button"
											aria-label={`${label} 지우기`}
											onClick={() => handleRemoveTime(index)}
											className="flex size-7 shrink-0 cursor-pointer items-center justify-center text-gray-400"
										>
											<svg
												width="16"
												height="16"
												viewBox="0 0 16 16"
												fill="none"
												aria-hidden="true"
											>
												<path
													d="M12 4L4 12M4 4l8 8"
													stroke="currentColor"
													strokeWidth="1.6"
													strokeLinecap="round"
												/>
											</svg>
										</button>
									</li>
								);
							})}
						</ul>
					) : (
						<p className="mt-3 rounded-xl bg-gray-50 py-4 text-center text-body2 font-medium text-gray-400">
							아직 정한 시간이 없어요
						</p>
					)}
				</section>

				<InterestsSection
					interests={settings.interests}
					onAdd={handleAddInterest}
					onRemove={handleRemoveInterest}
				/>

				<Link
					href={COFFEE_CHAT_ROUTES.settingsPreview}
					className="flex items-center justify-between rounded-2xl bg-white p-4 text-body1 font-semibold text-gray-900"
				>
					내 명함 미리보기
					<ChevronRightSmallIcon className="text-gray-400" />
				</Link>
			</main>

			<div className="fixed inset-x-0 bottom-0 mx-auto flex max-w-lg flex-col gap-2 bg-white px-4 pt-3 pb-[calc(16px+var(--safe-area-inset-bottom))]">
				{canSave ? null : (
					<p role="alert" className="text-center text-caption1 font-medium text-[#F04452]">
						커피챗을 열어두려면 가능한 시간을 하나 이상 추가해 주세요.
					</p>
				)}
				<button
					type="button"
					disabled={!canSave || isSaving}
					onClick={handleSave}
					className="h-12 cursor-pointer rounded-xl bg-gray-900 text-body1 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
				>
					완료
				</button>
			</div>

			<AvailableTimeSheet
				open={isSheetOpen}
				onOpenChange={setIsSheetOpen}
				onConfirm={handleAddTime}
			/>
		</div>
	);
};

const formatAvailableTimeRow = (availableTime: CoffeeChatAvailableTime) =>
	[
		formatWeekdays(availableTime.days),
		availableTime.memo,
		`${availableTime.startTime} – ${availableTime.endTime}`,
	]
		.filter(Boolean)
		.join(' ');

const SettingsAppBar = () => {
	const router = useRouter();

	const handleBackClick = () => {
		if (window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(COFFEE_CHAT_ROUTES.my);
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
				커피챗 설정
			</h1>
		</header>
	);
};

/** 관심사 · 한 줄씩 입력해 [추가]하면 아래에 태그로 쌓이고 X로 지워요. */
const InterestsSection = ({
	interests,
	onAdd,
	onRemove,
}: {
	interests: string[];
	onAdd: (interest: string) => void;
	onRemove: (interest: string) => void;
}) => {
	const [draft, setDraft] = useState('');
	const [error, setError] = useState<string | null>(null);

	const handleAdd = () => {
		const draftError = getInterestDraftError(draft, interests);
		if (draftError) {
			setError(draftError);
			return;
		}
		onAdd(draft.trim());
		setDraft('');
		setError(null);
	};

	return (
		<section aria-labelledby="coffee-chat-interests-title" className="rounded-2xl bg-white p-4">
			<span className="flex flex-col gap-0.5">
				<h2 id="coffee-chat-interests-title" className="text-body1 font-bold text-gray-900">
					관심사
				</h2>
				<span className="text-caption1 font-medium text-gray-500">
					입력한 관심사가 내 명함에 보여요
				</span>
			</span>
			<div
				className={cn(
					'mt-3 flex h-12 items-center gap-2 rounded-xl border px-3 focus-within:border-gray-900',
					error ? 'border-red-500' : 'border-gray-200',
				)}
			>
				<input
					aria-label="관심사 입력"
					aria-invalid={error ? true : undefined}
					aria-describedby={error ? 'coffee-chat-interest-error' : undefined}
					value={draft}
					maxLength={INTEREST_MAX_LENGTH}
					placeholder="예: 포트폴리오"
					onChange={(event) => {
						setDraft(event.target.value);
						setError(null);
					}}
					onKeyDown={(event) => {
						// 한글 조합 중 Enter는 글자를 확정할 때라 추가하지 않아요.
						if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
						event.preventDefault();
						handleAdd();
					}}
					className="min-w-0 flex-1 bg-transparent text-body2 font-medium text-gray-900 outline-none placeholder:text-gray-400"
				/>
				<button
					type="button"
					onClick={handleAdd}
					className="shrink-0 cursor-pointer text-body2 font-semibold text-gray-500"
				>
					추가
				</button>
			</div>
			{error ? (
				<p
					id="coffee-chat-interest-error"
					role="alert"
					className="mt-1.5 text-caption1 font-medium text-red-500"
				>
					{error}
				</p>
			) : null}
			{interests.length > 0 ? (
				<ul aria-label="추가한 관심사" className="mt-3 flex flex-wrap gap-1.5">
					{interests.map((interest) => (
						<li
							key={interest}
							className="flex h-8 items-center gap-1 rounded-full bg-gray-900 pr-2 pl-3 text-caption1 font-semibold text-white"
						>
							{interest}
							<button
								type="button"
								aria-label={`${interest} 지우기`}
								onClick={() => onRemove(interest)}
								className="flex size-5 cursor-pointer items-center justify-center text-white/70"
							>
								<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
									<path
										d="M12 4L4 12M4 4l8 8"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
									/>
								</svg>
							</button>
						</li>
					))}
				</ul>
			) : null}
		</section>
	);
};
