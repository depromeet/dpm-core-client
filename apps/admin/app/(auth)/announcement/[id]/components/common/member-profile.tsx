'use client';

import type React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

export interface MemberProfileProps extends React.HTMLAttributes<HTMLDivElement> {
	name: string;
	team?: string;
	isAdmin: boolean;
	role?: string;
	avatarSrc?: string;
	avatarFallback?: string;
	showHover?: boolean;
}

export const MemberProfile = ({
	className,
	name,
	team,
	role,
	isAdmin,
	avatarSrc,
	avatarFallback,
	showHover = false,
	...props
}: MemberProfileProps) => {
	return (
		<div
			className={cn(
				'flex items-center gap-3 rounded-lg bg-background-normal p-2',
				showHover && 'hover:bg-background-hover',
				className,
			)}
			{...props}
		>
			<Avatar className="size-10 shrink-0">
				{avatarSrc && <AvatarImage src={avatarSrc} alt={name} />}
				<AvatarFallback className="bg-primary-extralight text-primary-normal">
					{avatarFallback || name.charAt(0)}
				</AvatarFallback>
			</Avatar>

			<div className="flex flex-col gap-0.75">
				<p className="text-body1 font-semibold text-label-normal">{name}</p>
				{(team || role) && (
					<div className="flex items-center gap-1.5 text-caption1 font-medium text-label-assistive">
						{isAdmin && <span>운영진</span>}
						{isAdmin && team && <div className="h-3.5 w-px bg-line-subtle" />}
						{team && <span>{team}</span>}
						{team && role && <div className="h-3.5 w-px bg-line-subtle" />}
						{role && <span>{role}</span>}
					</div>
				)}
			</div>
		</div>
	);
};
