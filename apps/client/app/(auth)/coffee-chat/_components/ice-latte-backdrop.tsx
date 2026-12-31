import { cn } from '@dpm-core/utils/cn';

/**
 * 신청 완료 · 받은 신청 화면 뒤의 아이스 라떼 배경이에요.
 * coffee는 갈색 라떼, lavender는 네이비에서 보라로 내려가는 라벤더 라떼예요.
 * 얼음이 움직이는 모션은 디자이너 작업으로 바꿔요.
 */
export const IceLatteBackdrop = ({ tone }: { tone: 'coffee' | 'lavender' }) => (
	<div
		aria-hidden="true"
		className={cn(
			'pointer-events-none absolute inset-0 overflow-hidden',
			BACKDROP_TONES[tone].base,
		)}
	>
		<span
			className={cn(
				'absolute -top-10 right-[52px] h-[440px] w-5 rotate-[12deg] rounded-[10px]',
				BACKDROP_TONES[tone].straw,
			)}
		/>
		{ICE_CUBES.map((className) => (
			<span
				key={className}
				className={cn(
					'absolute rounded-[14px] border border-white/45 bg-[linear-gradient(143deg,rgb(255_255_255/0.14)_0%,rgb(255_255_255/0.03)_71%)] backdrop-blur-[2px]',
					className,
				)}
			/>
		))}
		{tone === 'lavender' ? (
			<span className="absolute inset-x-0 top-0 h-[360px] bg-[linear-gradient(180deg,rgb(10_16_51/0.55)_0%,rgb(10_16_51/0)_100%)]" />
		) : null}
	</div>
);

const BACKDROP_TONES = {
	coffee: {
		base: 'bg-[linear-gradient(180deg,#1C0F08_0%,#4A2A17_42%,#7C4E2D_78%,#9B6A43_100%)]',
		straw:
			'bg-[linear-gradient(180deg,#3D2999_0%,#3D2999_45%,rgb(61_41_153/0.35)_80%,rgb(61_41_153/0)_100%)]',
	},
	lavender: {
		base: 'bg-[linear-gradient(180deg,#0F1942_0%,#1C2650_42%,#3B2F8F_78%,#6B5CF0_100%)]',
		straw:
			'bg-[linear-gradient(180deg,#EBEEFF_0%,#EBEEFF_45%,rgb(235_238_255/0.35)_80%,rgb(235_238_255/0)_100%)]',
	},
} as const;

const ICE_CUBES = [
	'-top-6 -left-10 size-[100px] -rotate-12',
	'top-[300px] -right-8 size-[88px] rotate-12',
	'top-[430px] -right-4 size-[96px] -rotate-6',
	'bottom-24 -left-10 size-[110px] rotate-[20deg]',
];

/** 영수증 아래 찢긴 가장자리 */
export const ReceiptTornEdge = ({ width = 312 }: { width?: number }) => {
	const teeth = Math.round(width / 12);
	const tooth = width / teeth;
	const path = Array.from({ length: teeth }, (_, index) => {
		const right = width - index * tooth;
		return `L${right - tooth / 2} 7L${right - tooth} 0`;
	}).join('');

	return (
		<svg
			aria-hidden="true"
			width="100%"
			height="7"
			viewBox={`0 0 ${width} 7`}
			preserveAspectRatio="none"
			className="block"
		>
			<path d={`M0 0H${width}V0${path}Z`} fill="white" />
		</svg>
	);
};
