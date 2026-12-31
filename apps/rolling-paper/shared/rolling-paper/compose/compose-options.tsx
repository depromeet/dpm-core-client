import Image from 'next/image';
import { memo } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { Check } from '@/shared/components/icons';
import { letterThumbnailImages, type LetterPaper } from '@/shared/rolling-paper';

const papers = [
	{ value: 'holly', label: '홀리 편지지' },
	{ value: 'bells', label: '종 모양 편지지' },
	{ value: 'tree', label: '트리 편지지' },
	{ value: 'snowman', label: '눈사람 편지지' },
] as const;

const visibilityOptions = [
	{ isSecret: false, label: '공개' },
	{ isSecret: true, label: '비밀' },
] as const;

interface ComposeOptionsProps {
	recipient: string;
	paper: LetterPaper;
	isSecret: boolean;
	onPaperChange: (paper: LetterPaper) => void;
	onVisibilityChange: (isSecret: boolean) => void;
}

export const ComposeOptions = memo(function ComposeOptions({
	recipient,
	paper,
	isSecret,
	onPaperChange,
	onVisibilityChange,
}: ComposeOptionsProps) {
	const receiver = recipient ? `${recipient}님` : '받는 사람';
	const description = isSecret
		? `${receiver}과 나만 메시지를 볼 수 있어요.`
		: `${receiver}의 마이페이지에서 누구나 메시지를 볼 수 있어요.`;

	return (
		<>
			<fieldset className="min-w-0 shrink-0 px-4 pb-3">
				<legend className="py-3 text-[18px]/[26px] font-semibold">편지지</legend>
				<div className="grid grid-cols-4 gap-3">
					{papers.map(({ value, label }) => (
						<label
							key={value}
							className="has-focus-visible:outline-rp-sora relative aspect-square cursor-pointer rounded-xl has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
						>
							<input
								type="radio"
								name="letter-paper"
								className="peer pointer-events-none absolute inset-0 size-full scroll-m-1 opacity-0"
								checked={paper === value}
								onChange={() => onPaperChange(value)}
							/>
							<span className="sr-only">{label}</span>
							<Image
								src={letterThumbnailImages[value]}
								alt=""
								fill
								sizes="(max-width: 512px) calc((100vw - 68px) / 4), 111px"
								className="rounded-xl object-cover"
							/>
							<span
								aria-hidden="true"
								className="inset-ring-rp-accent-normal pointer-events-none absolute inset-0 hidden rounded-xl inset-ring-3 peer-checked:block"
							>
								<span className="bg-rp-sora text-rp-label-on-sora absolute top-2 right-2 grid size-4.5 place-items-center rounded-full">
									<Check className="size-3" />
								</span>
							</span>
						</label>
					))}
				</div>
			</fieldset>
			<fieldset aria-describedby="compose-visibility" className="min-w-0 shrink-0 px-4 pb-3">
				<legend className="py-3 text-[18px]/[26px] font-semibold">공개 설정</legend>
				<div className="bg-rp-night-700 grid grid-cols-2 rounded-xl p-1">
					{visibilityOptions.map((option) => (
						<label key={option.label} className="relative cursor-pointer">
							<input
								type="radio"
								name="letter-visibility"
								className="peer pointer-events-none absolute inset-0 size-full scroll-m-1 opacity-0"
								checked={isSecret === option.isSecret}
								onChange={() => onVisibilityChange(option.isSecret)}
							/>
							<span className="text-rp-label-night-accent peer-checked:bg-rp-sora peer-checked:text-rp-label-on-sora peer-focus-visible:outline-rp-sora grid h-8 place-items-center rounded-lg text-[13px]/[19px] peer-checked:font-bold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
								{option.label}
							</span>
						</label>
					))}
				</div>
				<Txt
					id="compose-visibility"
					variant="caption1"
					className="text-rp-label-night-accent mt-2 text-[12px]/[17px]"
				>
					{description}
				</Txt>
			</fieldset>
		</>
	);
});
