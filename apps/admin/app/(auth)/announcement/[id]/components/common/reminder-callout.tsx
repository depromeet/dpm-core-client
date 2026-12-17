'use client';

import type React from 'react';
import { Notification } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

export interface ReminderCalloutProps extends React.HTMLAttributes<HTMLDivElement> {
	title?: string;
	description?: string;
}

export const ReminderCallout = ({
	className,
	title = '리마인드 알림 일괄 전송',
	description = '아직 읽지 않은 디퍼들에게 리마인드 알림을 일괄 전송합니다.',
	...props
}: ReminderCalloutProps) => {
	return (
		<div
			className={cn('flex flex-col gap-0 rounded-lg bg-background-strong p-4', className)}
			{...props}
		>
			<div className="flex items-center gap-2">
				<Notification className="size-5 text-icon-strong" />
				<h4 className="text-body1 font-medium text-label-strong">{title}</h4>
			</div>
			<div className="flex items-center pl-7">
				<p className="text-body2 font-medium text-label-subtle">{description}</p>
			</div>
		</div>
	);
};
