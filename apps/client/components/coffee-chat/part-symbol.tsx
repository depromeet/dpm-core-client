import { type ComponentProps, type ReactNode, useId } from 'react';
import type { Part } from '@dpm-core/api';
import { cn } from '@dpm-core/utils/cn';

export type PartSymbolPart = Exclude<Part, 'ETC'> | 'DPM';
export type PartSymbolTone = keyof typeof PART_SYMBOL_PALETTES;

interface PartSymbolProps extends Omit<ComponentProps<'svg'>, 'children'> {
	part: PartSymbolPart | Part;
	/** 한 변의 길이(px). 시안 기본은 52, 리스트는 44, 명함 헤더는 56이에요. */
	size?: number;
	tone?: PartSymbolTone;
	/** 사각형은 크기에 비례한 라운드(52 기준 16), 원형은 아바타 자리에서 써요. */
	shape?: 'square' | 'circle';
}

export const PartSymbol = ({
	part,
	size = 52,
	tone = 'light',
	shape = 'square',
	className,
	style,
	...props
}: PartSymbolProps) => {
	const clipId = useId();
	const palette = PART_SYMBOL_PALETTES[tone];
	const symbolPart: PartSymbolPart = part === 'ETC' ? 'DPM' : part;

	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 52 52"
			fill="none"
			className={cn('shrink-0', className)}
			style={{ borderRadius: shape === 'circle' ? '50%' : (size * 16) / 52, ...style }}
			{...props}
		>
			<title>{`${PART_SYMBOL_LABELS[symbolPart]} 파트`}</title>
			<rect width="52" height="52" rx={shape === 'circle' ? 26 : 16} fill={palette.background} />
			<defs>
				<clipPath id={clipId}>
					<rect width="36" height="36" transform="translate(8 8)" />
				</clipPath>
			</defs>
			<g clipPath={`url(#${clipId})`}>{SYMBOL_GLYPHS[symbolPart](palette)}</g>
		</svg>
	);
};

const PART_SYMBOL_PALETTES = {
	/** 흰 배경 위 기본 심볼 (목록 · 카드) */
	light: { background: '#FFFFFF', soft: '#C5D1FF', main: '#7C9BFF' },
	/** 어두운 배경 심볼 (파트 소개) */
	dark: { background: '#1C212E', soft: '#DCE4FF', main: '#7C9BFF' },
	/** 다크 카드 위 작은 아바타 (상단 카드 상대 정보) */
	tint: { background: '#EFF3FF', soft: '#B4C4FF', main: '#5E83FE' },
} as const satisfies Record<string, PartSymbolPalette>;

const PART_SYMBOL_LABELS = {
	DESIGN: '디자인',
	WEB: '웹',
	SERVER: '서버',
	IOS: 'iOS',
	ANDROID: 'Android',
	DPM: '디프만',
} as const satisfies Record<PartSymbolPart, string>;

const SYMBOL_GLYPHS = {
	DESIGN: ({ background, soft, main }) => (
		<>
			<path
				d="M37.1369 14.8631C37.1369 25.4697 25.4696 37.137 14.863 37.137C14.863 26.5304 26.5303 14.8631 37.1369 14.8631Z"
				fill={soft}
			/>
			<path
				d="M14.863 14.863C25.4696 14.863 37.1368 26.5303 37.1368 37.1369C26.5302 37.1369 14.863 25.4696 14.863 14.863Z"
				fill={main}
				stroke={background}
				strokeWidth="1.95"
			/>
		</>
	),
	WEB: ({ background, soft, main }) => {
		const orbit =
			'M41.0733 19.2888C42.4211 22.316 36.765 27.7748 28.4402 31.4812C20.1153 35.1877 12.2741 35.7383 10.9263 32.7111C9.57845 29.6839 15.2345 24.2251 23.5593 20.5187C31.8842 16.8122 39.7255 16.2616 41.0733 19.2888Z';
		return (
			<>
				<path
					d="M26 37.25C32.2132 37.25 37.25 32.2132 37.25 26C37.25 19.7868 32.2132 14.75 26 14.75C19.7868 14.75 14.75 19.7868 14.75 26C14.75 32.2132 19.7868 37.25 26 37.25Z"
					fill={soft}
				/>
				<path d={orbit} stroke={background} strokeWidth="6.75" />
				<path d={orbit} stroke={main} strokeWidth="3.375" />
			</>
		);
	},
	SERVER: ({ soft, main }) => (
		<>
			<path
				d="M9.70264 20C10.7738 17.1393 12.6929 14.6738 15.2032 12.9332C17.7135 11.1927 20.6954 10.26 23.7501 10.26C26.8048 10.26 29.7867 11.1927 32.2971 12.9332C34.8074 14.6738 36.7264 17.1393 37.7976 20H9.70264Z"
				fill={soft}
			/>
			<path
				d="M15.5748 22.625H45.4248C45.9376 24.8458 45.9376 27.1542 45.4248 29.375H15.5748C15.062 27.1542 15.062 24.8458 15.5748 22.625Z"
				fill={main}
			/>
			<path
				d="M9.70264 31.9999H37.7976C36.7264 34.8607 34.8074 37.3262 32.2971 39.0667C29.7867 40.8073 26.8048 41.7399 23.7501 41.7399C20.6954 41.7399 17.7135 40.8073 15.2032 39.0667C12.6929 37.3262 10.7738 34.8607 9.70264 31.9999Z"
				fill={soft}
			/>
		</>
	),
	IOS: ({ background, soft, main }) => (
		<>
			<path
				d="M26 11.75C37.25 11.75 40.25 14.75 40.25 26C40.25 37.25 37.25 40.25 26 40.25C14.75 40.25 11.75 37.25 11.75 26C11.75 14.75 14.75 11.75 26 11.75Z"
				fill={soft}
			/>
			<path
				d="M38 18.875H14C11.5147 18.875 9.5 20.8897 9.5 23.375C9.5 25.8603 11.5147 27.875 14 27.875H38C40.4853 27.875 42.5 25.8603 42.5 23.375C42.5 20.8897 40.4853 18.875 38 18.875Z"
				fill={main}
				stroke={background}
				strokeWidth="1.95"
			/>
			<path
				d="M35.75 25.25C36.7855 25.25 37.625 24.4105 37.625 23.375C37.625 22.3395 36.7855 21.5 35.75 21.5C34.7145 21.5 33.875 22.3395 33.875 23.375C33.875 24.4105 34.7145 25.25 35.75 25.25Z"
				fill={soft}
			/>
		</>
	),
	ANDROID: ({ soft, main }) => (
		<>
			<path
				d="M17.75 24.875C21.685 24.875 24.875 21.685 24.875 17.75C24.875 13.815 21.685 10.625 17.75 10.625C13.815 10.625 10.625 13.815 10.625 17.75C10.625 21.685 13.815 24.875 17.75 24.875Z"
				fill={main}
			/>
			<path
				d="M39.125 10.625H29.375C28.1324 10.625 27.125 11.6324 27.125 12.875V22.625C27.125 23.8676 28.1324 24.875 29.375 24.875H39.125C40.3676 24.875 41.375 23.8676 41.375 22.625V12.875C41.375 11.6324 40.3676 10.625 39.125 10.625Z"
				fill={soft}
			/>
			<path
				d="M19.625 27.125H15.875C12.9755 27.125 10.625 29.4755 10.625 32.375V36.125C10.625 39.0245 12.9755 41.375 15.875 41.375H19.625C22.5245 41.375 24.875 39.0245 24.875 36.125V32.375C24.875 29.4755 22.5245 27.125 19.625 27.125Z"
				fill={soft}
			/>
			<path
				d="M27.125 34.25C27.125 32.3603 27.8757 30.5481 29.2119 29.2119C30.5481 27.8757 32.3603 27.125 34.25 27.125H41.375V34.25C41.375 36.1397 40.6243 37.9519 39.2881 39.2881C37.9519 40.6243 36.1397 41.375 34.25 41.375H27.125V34.25Z"
				fill={main}
			/>
		</>
	),
	DPM: ({ soft, main }) => (
		<>
			<g stroke={soft} strokeWidth="5.25" strokeLinecap="round">
				<path d="M26 11.375V40.625" />
				<path d="M36.3416 15.6584L15.6587 36.3413" />
				<path d="M40.625 26L11.375 26" />
				<path d="M36.3416 36.3416L15.6587 15.6587" />
			</g>
			<path
				d="M26 30.5C28.4853 30.5 30.5 28.4853 30.5 26C30.5 23.5147 28.4853 21.5 26 21.5C23.5147 21.5 21.5 23.5147 21.5 26C21.5 28.4853 23.5147 30.5 26 30.5Z"
				fill={main}
			/>
		</>
	),
} satisfies Record<PartSymbolPart, (palette: PartSymbolPalette) => ReactNode>;

interface PartSymbolPalette {
	background: string;
	/** 연한 면 */
	soft: string;
	/** 진한 면 */
	main: string;
}
