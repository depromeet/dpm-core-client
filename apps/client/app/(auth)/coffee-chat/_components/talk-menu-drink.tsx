import type { TalkMenuDrink } from '../_lib/talk-menu';

/**
 * 자판기 음료 그림 · 디자이너 에셋이 나오기 전까지 쓰는 단순한 SVG예요.
 * 모양(머그 · 긴 잔 · 굽 달린 잔 · 위에서 본 잔)과 색만 달라요.
 */
export const TalkMenuDrinkIllustration = ({
	drink,
	size = 56,
}: {
	drink: TalkMenuDrink;
	size?: number;
}) => {
	const { shape, liquid, accent } = DRINK_STYLES[drink];

	return (
		<svg width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
			{shape === 'mug' ? (
				<>
					<path
						d="M22 10c0 3 3 3 3 6M28 8c0 3 3 3 3 6"
						stroke="#FFFFFF66"
						strokeWidth="2"
						strokeLinecap="round"
					/>
					<path d="M38 26h3a5 5 0 0 1 0 10h-3" stroke="#E5E7EB" strokeWidth="3" />
					<path d="M14 22h26v16a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V22Z" fill="#F3F4F6" />
					<path d="M16 24h22v4H16z" fill={liquid} />
					<ellipse cx="27" cy="48" rx="15" ry="3" fill={accent} />
				</>
			) : null}
			{shape === 'tall' ? (
				<>
					<path d="M34 4 30 20" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
					<path d="M16 18h24l-3 32a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3l-3-32Z" fill="#FFFFFF33" />
					<path d="M17 26h22l-2 23a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3l-2-23Z" fill={liquid} />
					<rect x="21" y="30" width="7" height="7" rx="2" fill="#FFFFFF99" />
					<rect x="29" y="36" width="6" height="6" rx="2" fill="#FFFFFF80" />
				</>
			) : null}
			{shape === 'cream' ? (
				<>
					<path d="M30 2 28 12" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
					<path d="M15 20c0-6 6-9 13-9s13 3 13 9H15Z" fill="#FFF7ED" />
					<path d="M16 20h24l-3 30a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3l-3-30Z" fill={liquid} />
					<path d="M17 28h22" stroke="#FFFFFF55" strokeWidth="2" />
				</>
			) : null}
			{shape === 'stem' ? (
				<>
					<path d="M15 8h26c0 12-5 20-13 20S15 20 15 8Z" fill="#FFFFFF33" />
					<path d="M16 14h24c-1 8-6 13-12 13s-11-5-12-13Z" fill={liquid} />
					<path d="M28 28v18M20 48h16" stroke="#E5E7EB" strokeWidth="2.5" strokeLinecap="round" />
					<circle cx="36" cy="10" r="2" fill={accent} />
				</>
			) : null}
			{shape === 'top' ? (
				<>
					<circle cx="28" cy="30" r="20" fill="#E5E7EB" />
					<circle cx="28" cy="30" r="15" fill={liquid} />
					<path
						d="M28 38s-7-4-7-9a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 5-7 9-7 9Z"
						fill={accent}
					/>
				</>
			) : null}
		</svg>
	);
};

type DrinkShape = 'mug' | 'tall' | 'cream' | 'stem' | 'top';

const DRINK_STYLES = {
	'hot-coffee': { shape: 'mug', liquid: '#6B4226', accent: '#7C2D12' },
	'red-wine': { shape: 'stem', liquid: '#9F1239', accent: '#FDA4AF' },
	'cream-frappe': { shape: 'cream', liquid: '#7C4A2D', accent: '#B45309' },
	'iced-coffee': { shape: 'tall', liquid: '#6B4226', accent: '#4F46E5' },
	'latte-art': { shape: 'top', liquid: '#B07A4F', accent: '#FDF2E9' },
	'peach-ade': { shape: 'tall', liquid: '#FB923C', accent: '#F43F5E' },
	'grape-ade': { shape: 'tall', liquid: '#8B5CF6', accent: '#22C55E' },
	'matcha-latte': { shape: 'tall', liquid: '#A3D9A5', accent: '#15803D' },
	'amber-cocktail': { shape: 'stem', liquid: '#F59E0B', accent: '#FDE68A' },
} as const satisfies Record<TalkMenuDrink, { shape: DrinkShape; liquid: string; accent: string }>;
