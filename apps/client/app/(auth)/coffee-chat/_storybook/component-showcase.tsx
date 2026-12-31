import { type ReactNode, useState } from 'react';

import { Badge, type BadgeIcon, type BadgeTone } from '@/components/coffee-chat/badge';
import { Chip, TagChip } from '@/components/coffee-chat/chip';
import {
	PartSymbol,
	type PartSymbolPart,
	type PartSymbolTone,
} from '@/components/coffee-chat/part-symbol';

const PARTS = [
	'DESIGN',
	'WEB',
	'SERVER',
	'IOS',
	'ANDROID',
	'DPM',
] as const satisfies PartSymbolPart[];
const TONES = ['light', 'dark', 'tint'] as const satisfies PartSymbolTone[];
const BADGE_TONES = [
	'neutral',
	'info',
	'success',
	'warning',
	'danger',
] as const satisfies BadgeTone[];
const BADGE_ICONS = ['check', 'x', 'minus', 'dot'] as const satisfies BadgeIcon[];

export const PART_FILTERS = ['전체', '디자인', '웹', '서버', 'iOS', 'Android'] as const;
const KEYWORDS = ['설명을 잘해줘요', '시간 약속을 잘 지켜요', '다시 만나고 싶어요'] as const;
const TIMES = ['18:00', '18:30', '19:00', '19:30'] as const;
const INITIAL_TAGS = ['포트폴리오', '현업 이야기', '커리어 전환'];

export const PartSymbolShowcase = () => (
	<Showcase>
		{TONES.map((tone) => (
			<Section key={tone} title={`tone="${tone}"`} dark={tone !== 'light'}>
				<div className="flex flex-wrap gap-3">
					{PARTS.map((part) => (
						<PartSymbol key={part} part={part} tone={tone} />
					))}
				</div>
			</Section>
		))}
		<Section title="크기 · 모양 (명함 헤더 56 · 목록 44 · 아바타 20)">
			<div className="flex items-center gap-3">
				<PartSymbol part="DESIGN" size={56} className="shadow-[0_7px_17.5px_rgb(0_0_0/0.25)]" />
				<PartSymbol part="DESIGN" size={44} />
				<PartSymbol part="DESIGN" size={20} tone="tint" shape="circle" />
			</div>
		</Section>
	</Showcase>
);

export const ChipShowcase = () => {
	const [part, setPart] = useState<(typeof PART_FILTERS)[number]>('전체');
	const [keywords, setKeywords] = useState<string[]>([KEYWORDS[0]]);
	const [time, setTime] = useState<string>(TIMES[1]);
	const [tags, setTags] = useState(INITIAL_TAGS);

	const handleToggleKeyword = (keyword: string) =>
		setKeywords((selected) =>
			selected.includes(keyword)
				? selected.filter((item) => item !== keyword)
				: [...selected, keyword],
		);

	return (
		<Showcase>
			<Section title="Text · 파트 필터 (하나만 선택)">
				<div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4">
					{PART_FILTERS.map((label) => (
						<Chip key={label} selected={part === label} onClick={() => setPart(label)}>
							{label}
						</Chip>
					))}
				</div>
			</Section>
			<Section title="Keyword · 후기 키워드 (여러 개 선택)">
				<div className="flex flex-wrap gap-2">
					{KEYWORDS.map((keyword) => (
						<Chip
							key={keyword}
							type="keyword"
							icon={<KeywordIconPlaceholder />}
							selected={keywords.includes(keyword)}
							onClick={() => handleToggleKeyword(keyword)}
						>
							{keyword}
						</Chip>
					))}
				</div>
			</Section>
			<Section title="Time · 시간 슬롯 (확정된 시간은 비활성)">
				<div className="flex flex-wrap gap-2">
					{TIMES.map((slot) => (
						<Chip
							key={slot}
							type="time"
							selected={time === slot}
							disabled={slot === TIMES[3]}
							onClick={() => setTime(slot)}
						>
							{slot}
						</Chip>
					))}
				</div>
			</Section>
			<Section title="Tag · 직접 적은 항목 (× 로 삭제)">
				<div className="flex flex-wrap gap-2">
					{tags.map((tag) => (
						<TagChip
							key={tag}
							label={tag}
							onRemove={() => setTags((current) => current.filter((item) => item !== tag))}
						/>
					))}
				</div>
			</Section>
		</Showcase>
	);
};

export const BadgeShowcase = () => (
	<Showcase>
		<Section title="Box · 사각">
			<div className="flex flex-wrap gap-2">
				{BADGE_TONES.map((tone) => (
					<Badge key={tone} tone={tone}>
						{tone}
					</Badge>
				))}
			</div>
		</Section>
		<Section title="Box · 둥근 (받음 · 보냄 방향)">
			<div className="flex flex-wrap gap-2">
				<Badge tone="info" shape="round">
					받음
				</Badge>
				<Badge shape="round">보냄</Badge>
			</div>
		</Section>
		<Section title="Icon · 아이콘 + 글자">
			<div className="flex flex-col gap-2">
				{BADGE_TONES.map((tone, index) => (
					<Badge
						key={tone}
						variant="icon"
						tone={tone}
						icon={BADGE_ICONS[index % BADGE_ICONS.length]}
					>
						{tone}
					</Badge>
				))}
			</div>
		</Section>
	</Showcase>
);

const Showcase = ({ children }: { children: ReactNode }) => (
	<div className="flex min-h-dvh flex-col gap-6 bg-white px-4 py-6">{children}</div>
);

const Section = ({
	title,
	dark = false,
	children,
}: {
	title: string;
	dark?: boolean;
	children: ReactNode;
}) => (
	<section className="flex flex-col gap-3">
		<h2 className="text-body2 font-semibold text-gray-500">{title}</h2>
		<div className={dark ? 'bg-coffeechat-navy rounded-2xl p-4' : undefined}>{children}</div>
	</section>
);

/** 키워드 아이콘은 후기 작성 이슈에서 시안 에셋으로 바꿔요. */
const KeywordIconPlaceholder = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
		<circle cx="8" cy="8" r="6" fill="#FFC94D" />
	</svg>
);
