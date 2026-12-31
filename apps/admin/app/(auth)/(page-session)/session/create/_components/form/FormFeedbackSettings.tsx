'use client';

import { useState } from 'react';
import { ko as koLocale } from 'date-fns/locale';
import dayjs from 'dayjs';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { CalendarIcon } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import {
	Button,
	Calendar,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	InputOTP,
	InputOTPGroup,
	InputOTPSlot,
	Label,
	Popover,
	PopoverContent,
	PopoverTrigger,
	Switch,
} from '@dpm-core/shared';

import { formatDateWithDay } from '@/lib/date';

import { REGEXP_HHMM, TIME_RANGE_ERROR_MESSAGE } from '../../../_utils';
import type { SessionSchema } from '../SessionForm';

export const FormFeedbackSettings = ({
	feedbackSettingsLocked = false,
	onFeedbackEnable,
}: {
	feedbackSettingsLocked?: boolean;
	onFeedbackEnable?: () => void;
}) => {
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const form = useFormContext<SessionSchema>();
	const feedbackEnabled = useWatch({ control: form.control, name: 'feedbackEnabled' });
	const feedbackStartDate = useWatch({ control: form.control, name: 'feedbackStartAt.date' });
	const feedbackStartTime = useWatch({ control: form.control, name: 'feedbackStartAt.time' });
	const hasValidStart = feedbackStartDate && REGEXP_HHMM.test(feedbackStartTime);
	const feedbackEndAt = hasValidStart
		? dayjs(feedbackStartDate)
				.hour(Number(feedbackStartTime.slice(0, 2)))
				.minute(Number(feedbackStartTime.slice(2, 4)))
				.add(72, 'hour')
				.format('YYYY.MM.DD HH:mm')
		: '';

	return (
		<section className="flex flex-col gap-10">
			<FormField
				control={form.control}
				name="feedbackEnabled"
				render={({ field }) => (
					<FormItem>
						<div className="flex items-center justify-between">
							<FormLabel className="text-title2 font-semibold">피드백 받기</FormLabel>
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={(checked) => {
										field.onChange(checked);
										if (checked) onFeedbackEnable?.();
									}}
									disabled={feedbackSettingsLocked}
									className="h-[22px] w-[42px] rounded-[12px] border-0 bg-background-heavy p-[2px] data-[state=checked]:bg-background-inverse data-[state=unchecked]:bg-background-heavy [&>span]:size-[18px] [&>span]:shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]"
								/>
							</FormControl>
						</div>
						{feedbackSettingsLocked && (
							<p className="text-caption1 text-label-assistive">
								피드백 수집이 시작되어 수집 여부와 시작 시간은 변경할 수 없어요.
							</p>
						)}
					</FormItem>
				)}
			/>

			{feedbackEnabled && (
				<div className="flex flex-col gap-10">
					<div className="flex flex-col gap-2">
						<Label>피드백 시작 시간</Label>
						<div className="flex items-start gap-2">
							<FormField
								control={form.control}
								name="feedbackStartAt.date"
								render={({ field }) => (
									<FormItem className="flex-1">
										<Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
											<PopoverTrigger asChild>
												<Button
													variant="none"
													className="h-12 w-full justify-between border border-line-normal bg-background-normal p-4 text-body2 font-medium"
													aria-label="피드백 시작 날짜 선택"
													disabled={feedbackSettingsLocked}
												>
													{field.value ? formatDateWithDay(field.value) : '날짜를 선택해주세요'}
													<CalendarIcon size={20} className="text-icon-noraml" />
												</Button>
											</PopoverTrigger>
											<PopoverContent
												className="w-auto overflow-hidden border-line-subtle bg-background-normal p-0 shadow-[0_-4px_21.1px_0_rgba(0,0,0,0.12)]"
												align="end"
											>
												<FormControl>
													<Calendar
														className="px-5 py-3.5"
														mode="single"
														locale={koLocale}
														selected={field.value ?? undefined}
														onSelect={(date) => {
															field.onChange(date ?? null);
															setIsCalendarOpen(false);
														}}
													/>
												</FormControl>
											</PopoverContent>
										</Popover>
										<FormMessage className="text-red-400" />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="feedbackStartAt.time"
								render={({ field }) => (
									<FormItem className="flex-1">
										<FormControl>
											<InputOTP
												pattern={REGEXP_ONLY_DIGITS}
												disabled={feedbackSettingsLocked}
												containerClassName="h-12 rounded-lg border border-line-normal px-4 has-focus:border-gray-900 focus:border-gray-900 has-aria-invalid:border-red-400"
												maxLength={4}
												inputMode="numeric"
												placeholder="0000"
												{...field}
												onChange={(value) => {
													field.onChange(value);
													if (value.length === 4 && !REGEXP_HHMM.test(value)) {
														form.setError(field.name, {
															type: 'manual',
															message: TIME_RANGE_ERROR_MESSAGE,
														});
													} else {
														form.clearErrors(field.name);
													}
												}}
											>
												<InputOTPGroup>
													<div className="relative left-1 flex items-center gap-1">
														<InputOTPSlot
															className="size-2.5 bg-inherit text-body2 font-medium"
															index={0}
														/>
														<InputOTPSlot
															className="size-2.5 bg-inherit text-body2 font-medium"
															index={1}
														/>
													</div>
													<p className="mx-1 text-body2 font-medium text-label-assistive">시</p>
													<div className="relative left-1 flex items-center gap-1">
														<InputOTPSlot
															className="size-2.5 bg-inherit text-body2 font-medium"
															index={2}
														/>
														<InputOTPSlot
															className="size-2.5 bg-inherit text-body2 font-medium"
															index={3}
														/>
													</div>
													<p className="ml-1 text-body2 font-medium text-label-assistive">분</p>
												</InputOTPGroup>
											</InputOTP>
										</FormControl>
										<FormMessage className="text-red-400" />
									</FormItem>
								)}
							/>
						</div>
					</div>

					<FormField
						control={form.control}
						name="feedbackPushEnabled"
						render={({ field }) => (
							<FormItem>
								<div className="flex items-center justify-between">
									<div className="flex flex-col gap-1">
										<FormLabel>피드백 알림 보내기</FormLabel>
										<p className="text-caption1 text-label-assistive">
											피드백 시작 시간에 참여자에게 PUSH 알림을 보내요.
										</p>
									</div>
									<FormControl>
										<Switch
											checked={field.value}
											onCheckedChange={field.onChange}
											className="h-[22px] w-[42px] rounded-[12px] border-0 bg-background-heavy p-[2px] data-[state=checked]:bg-background-inverse data-[state=unchecked]:bg-background-heavy [&>span]:size-[18px] [&>span]:shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]"
										/>
									</FormControl>
								</div>
							</FormItem>
						)}
					/>

					<div className="flex flex-col gap-2">
						<Label>피드백 종료 시간</Label>
						<Input
							variant="line"
							disabled
							className="bg-background-subtle text-label-assistive disabled:opacity-100"
							value={
								feedbackEndAt
									? `수집 시작 3일 후 자동 마감 (${feedbackEndAt})`
									: '수집 시작 시간 입력 후 자동 계산'
							}
							readOnly
						/>
					</div>
				</div>
			)}
		</section>
	);
};
