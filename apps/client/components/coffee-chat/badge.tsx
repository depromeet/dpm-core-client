import type { ComponentProps } from 'react';
import { cn } from '@dpm-core/utils/cn';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type BadgeIcon = 'check' | 'x' | 'minus' | 'dot';

interface BadgeProps extends ComponentProps<'span'> {
	/** box: 배경이 있는 상자형 · icon: 아이콘 + 글자 */
	variant?: 'box' | 'icon';
	tone?: BadgeTone;
	shape?: 'square' | 'round';
	/** variant가 icon일 때 앞에 붙는 아이콘 */
	icon?: BadgeIcon;
}

/** 누를 수 없는 짧은 상태 · 분류 라벨이에요. */
export const Badge = ({
	variant = 'box',
	tone = 'neutral',
	shape = 'square',
	icon = 'check',
	className,
	children,
	...props
}: BadgeProps) => {
	if (variant === 'icon') {
		return (
			<span
				className={cn(
					'inline-flex h-5 max-w-[200px] shrink-0 items-center gap-1 text-caption1 font-semibold',
					tone === 'neutral' ? 'text-gray-500' : 'text-gray-700',
					className,
				)}
				{...props}
			>
				<BadgeIconGlyph icon={icon} className={ICON_TONE_STYLES[tone]} />
				<span className="truncate">{children}</span>
			</span>
		);
	}

	return (
		<span
			className={cn(
				'inline-flex h-6 max-w-[160px] shrink-0 items-center px-2 py-1 text-caption1 font-semibold',
				shape === 'round' ? 'rounded-full' : 'rounded-sm',
				BOX_TONE_STYLES[tone],
				className,
			)}
			{...props}
		>
			<span className="truncate">{children}</span>
		</span>
	);
};

const BadgeIconGlyph = ({ icon, className }: { icon: BadgeIcon; className: string }) => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 16 16"
		fill="none"
		aria-hidden="true"
		className={cn('shrink-0', className)}
	>
		{icon === 'dot' ? (
			<circle cx="8" cy="8" r="4" fill="currentColor" />
		) : (
			<>
				<circle cx="8" cy="8" r="7" fill="currentColor" />
				<path
					d={BADGE_ICON_PATHS[icon]}
					stroke="white"
					strokeWidth="1.6"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</>
		)}
	</svg>
);

const BADGE_ICON_PATHS = {
	check: 'M5 8.2L7.1 10.2L11 6',
	x: 'M5.8 5.8L10.2 10.2M10.2 5.8L5.8 10.2',
	minus: 'M5 8H11',
} as const satisfies Record<Exclude<BadgeIcon, 'dot'>, string>;

const BOX_TONE_STYLES = {
	neutral: 'bg-gray-100 text-gray-700',
	info: 'bg-blue-50 text-blue-700',
	success: 'bg-green-50 text-green-700',
	warning: 'bg-yellow-50 text-yellow-800',
	danger: 'bg-red-50 text-red-700',
} as const satisfies Record<BadgeTone, string>;

const ICON_TONE_STYLES = {
	neutral: 'text-gray-400',
	info: 'text-blue-400',
	success: 'text-green-400',
	warning: 'text-yellow-400',
	danger: 'text-red-400',
} as const satisfies Record<BadgeTone, string>;
