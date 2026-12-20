import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@dpm-core/utils/cn';

export type ChipType = 'text' | 'keyword' | 'time';

interface ChipProps extends Omit<ComponentProps<'button'>, 'type'> {
	/** text: 파트 필터 · keyword: 후기 키워드 · time: 시간 슬롯 */
	type?: ChipType;
	selected?: boolean;
	/** keyword 칩 앞에 붙는 16px 아이콘 */
	icon?: ReactNode;
}

/** 누르면 선택 상태가 바뀌는 칩이에요. 선택 여부는 `aria-pressed`로 알려요. */
export const Chip = ({
	type = 'text',
	selected = false,
	icon,
	className,
	children,
	...props
}: ChipProps) => (
	<button
		type="button"
		aria-pressed={selected}
		className={cn(
			'inline-flex shrink-0 cursor-pointer items-center justify-center border whitespace-nowrap transition-colors disabled:cursor-default',
			CHIP_STYLES[type].base,
			selected ? CHIP_STYLES[type].selected : CHIP_STYLES[type].default,
			className,
		)}
		{...props}
	>
		{type === 'keyword' && icon ? <span className="flex size-4 shrink-0">{icon}</span> : null}
		{children}
	</button>
);

interface TagChipProps extends ComponentProps<'span'> {
	/** 삭제 버튼의 접근성 이름에 쓰여요. 예) '포트폴리오 삭제' */
	label: string;
	onRemove?: () => void;
}

/** 직접 적어 넣은 항목을 보여주고 × 로 지우는 칩이에요. */
export const TagChip = ({ label, onRemove, className, ...props }: TagChipProps) => (
	<span
		className={cn(
			'inline-flex h-[34px] shrink-0 items-center gap-1 rounded-full bg-gray-800 py-[7px] pr-2.5 pl-[14px] text-body2 font-semibold whitespace-nowrap text-white',
			className,
		)}
		{...props}
	>
		{label}
		{onRemove ? (
			<button
				type="button"
				aria-label={`${label} 삭제`}
				onClick={onRemove}
				className="flex size-4 cursor-pointer items-center justify-center"
			>
				<RemoveIcon />
			</button>
		) : null}
	</span>
);

const RemoveIcon = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
		<path
			d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
			stroke="white"
			strokeOpacity="0.7"
			strokeWidth="1.6"
			strokeLinecap="round"
		/>
	</svg>
);

const CHIP_STYLES = {
	text: {
		base: 'h-9 rounded-full px-[14px] text-body2',
		default: 'border-gray-200 bg-white font-medium tracking-[-0.02em] text-gray-600',
		selected: 'border-gray-800 bg-gray-800 font-semibold text-white',
	},
	keyword: {
		base: 'h-9 gap-1.5 rounded-full px-3 text-body2',
		default: 'border-transparent bg-gray-50 font-medium tracking-[-0.02em] text-gray-900',
		selected: 'border-blue-400 bg-blue-50 font-semibold text-blue-500',
	},
	time: {
		base: 'h-10 min-w-[78px] rounded-xl px-3 text-body1 disabled:border-gray-200 disabled:bg-white disabled:font-medium disabled:text-gray-300',
		default: 'border-gray-200 bg-white font-medium text-gray-800',
		selected: 'border-gray-800 bg-gray-800 font-semibold text-white',
	},
} as const satisfies Record<ChipType, { base: string; default: string; selected: string }>;
