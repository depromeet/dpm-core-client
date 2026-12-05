'use client';

import { type Dispatch, memo, type ReactNode, type SetStateAction, useState } from 'react';
import { Input, Txt } from '@depromeet/dpm-system';

import { Search } from '@/shared/components/icons';

import { mockMembers, mockMyTeam } from '../_data/mock-members';
import type { MemberFilterKind, MemberFilterValue } from './member-filter';
import { MemberFilter } from './member-filter';
import { MemberResults } from './member-results';

interface AppliedMemberFilters {
	team: string[];
	part: string[];
	isMyTeamOnly: boolean;
}

interface MemberSearchProps {
	header: ReactNode;
}

export function MemberSearch({ header }: MemberSearchProps) {
	const [query, setQuery] = useState('');
	const [filters, setFilters] = useState<AppliedMemberFilters>({
		team: [],
		part: [],
		isMyTeamOnly: false,
	});

	const nameQuery = query.trim().normalize();
	const matchingMembers = mockMembers.filter(({ name, team, part }) => {
		const matchesName = name.normalize().includes(nameQuery);
		const matchesTeam = filters.team.length === 0 || filters.team.includes(team);
		const matchesPart = filters.part.length === 0 || filters.part.includes(part);
		const matchesMyTeam = !filters.isMyTeamOnly || team === mockMyTeam;

		return matchesName && matchesTeam && matchesPart && matchesMyTeam;
	});

	return (
		<>
			<div className="rp-wide-background pt-safe-area-top sticky top-0 z-10 shrink-0 [--rp-wide-background-color:var(--color-background-normal)]">
				{header}
				<search className="flex flex-col gap-4 px-5 pt-5 pb-3">
					<div className="relative -mr-2">
						<Input
							type="search"
							variant="line"
							aria-label="디퍼 이름으로 검색"
							placeholder="디퍼 이름으로 검색할 수 있어요"
							value={query}
							className="pr-11 text-base placeholder:text-sm"
							onChange={(event) => setQuery(event.currentTarget.value)}
						/>
						<Search className="pointer-events-none absolute top-1/2 right-4.5 -translate-y-1/2 text-label-assistive" />
					</div>
					<div className="flex items-center justify-between gap-2">
						<p className="flex shrink-0 items-center gap-0.5">
							<Txt as="span" variant="title2" weight="bold" className="text-label-subtle">
								총
							</Txt>
							<Txt as="span" variant="body1" weight="semibold" className="text-label-assistive">
								({matchingMembers.length})
							</Txt>
						</p>
						<MemberSearchFilters filters={filters} setFilters={setFilters} />
					</div>
				</search>
			</div>
			<MemberResults members={matchingMembers} />
		</>
	);
}

interface MemberSearchFiltersProps {
	filters: AppliedMemberFilters;
	setFilters: Dispatch<SetStateAction<AppliedMemberFilters>>;
}

const MemberSearchFilters = memo(function MemberSearchFilters({
	filters,
	setFilters,
}: MemberSearchFiltersProps) {
	const handleApplyFilter = (
		kind: MemberFilterKind,
		{ values, isMyTeamOnly }: MemberFilterValue,
	) => {
		setFilters((previous) => ({ ...previous, [kind]: values, isMyTeamOnly }));
	};

	return (
		<div className="flex gap-2">
			<MemberFilter
				kind="team"
				value={{ values: filters.team, isMyTeamOnly: filters.isMyTeamOnly }}
				onApply={(value) => handleApplyFilter('team', value)}
			/>
			<MemberFilter
				kind="part"
				value={{ values: filters.part, isMyTeamOnly: filters.isMyTeamOnly }}
				onApply={(value) => handleApplyFilter('part', value)}
			/>
		</div>
	);
});
