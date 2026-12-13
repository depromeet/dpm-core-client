'use client';

import { type Dispatch, memo, type SetStateAction, useMemo, useState } from 'react';
import { Input, Txt } from '@depromeet/dpm-system';
import { useQuery } from '@tanstack/react-query';

import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Search } from '@/shared/components/icons';
import { Skeleton } from '@/shared/components/ui';
import { AppLayoutContent } from '@/shared/layout';
import { formatPart, partOptions } from '@/shared/utils';

import type { MemberFilterOption, MemberFilterValue } from './member-filter';
import { MemberFilter } from './member-filter';
import { MemberResults, MemberResultsError, MemberResultsSkeleton } from './member-results';
import { MemberSearchHeader } from './member-search-header';

const partFilterOptions = partOptions.map((label) => ({ value: label, label }));

interface AppliedMemberFilters {
	team: (number | null)[];
	part: string[];
	isMyTeamOnly: boolean;
}

export function MemberSearch() {
	const [query, setQuery] = useState('');
	const [filters, setFilters] = useState<AppliedMemberFilters>({
		team: [],
		part: [],
		isMyTeamOnly: false,
	});

	const { data, isLoading, isLoadingError, refetch } = useQuery({
		...rollingPaperQueries.recipients,
		throwOnError: false,
	});
	const members = data?.recipients ?? [];
	const myTeamNumber = data?.myTeamNumber;

	// 목록을 처음 불러왔을 때 팀이 있는 디퍼는 '내 팀만' 필터를 켠 상태로 시작한다.
	const [hasAppliedDefaultFilter, setHasAppliedDefaultFilter] = useState(false);
	if (data && !hasAppliedDefaultFilter) {
		setHasAppliedDefaultFilter(true);
		if (myTeamNumber != null) {
			setFilters((previous) => ({ ...previous, isMyTeamOnly: true }));
		}
	}
	const teams = data?.teams ?? [];
	const teamOptions = useMemo(
		() => [
			{ value: null, label: '미배정' },
			...[...(data?.teams ?? [])]
				// oxlint-disable-next-line unicorn/no-array-sort -- toSorted가 없는 Safari에서도 원본 배열을 유지함
				.sort((first, second) => first.number - second.number)
				.map(({ number, displayName }) => ({ value: number, label: displayName })),
		],
		[data?.teams],
	);

	const nameQuery = query.trim().normalize();
	const filteredMembers = members.filter(({ name, teamNumber, part }) => {
		if (!name.normalize().includes(nameQuery)) {
			return false;
		}

		// '내 팀만'과 다른 팀을 함께 고르면 선택한 팀 중 하나에 속한 디퍼를 모두 보여준다.
		const hasTeamFilter = filters.team.length > 0 || filters.isMyTeamOnly;
		const isMyTeam = myTeamNumber != null && teamNumber === myTeamNumber;
		if (
			hasTeamFilter &&
			!filters.team.includes(teamNumber) &&
			!(filters.isMyTeamOnly && isMyTeam)
		) {
			return false;
		}

		if (filters.part.length > 0 && !filters.part.includes(formatPart(part))) {
			return false;
		}

		return true;
	});

	return (
		<>
			<MemberSearchHeader>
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
						<Search className="pointer-events-none absolute top-1/2 right-4.5 size-4.25 -translate-y-1/2 text-label-assistive" />
					</div>
					<div className="flex items-center justify-between gap-2">
						<div className="flex shrink-0 items-center gap-0.5">
							<Txt as="span" variant="title2" weight="bold" className="text-label-subtle">
								총
							</Txt>
							{data ? (
								<Txt as="span" variant="body1" weight="semibold" className="text-label-assistive">
									({filteredMembers.length})
								</Txt>
							) : (
								<Skeleton aria-hidden="true" className="h-4 w-8 rounded-sm" />
							)}
						</div>
						<MemberSearchFilters
							disabled={!data}
							teamOptions={teamOptions}
							filters={filters}
							setFilters={setFilters}
						/>
					</div>
				</search>
			</MemberSearchHeader>
			<div className="flex flex-1 bg-background-subtle">
				<AppLayoutContent>
					{(() => {
						if (isLoading) {
							return <MemberResultsSkeleton />;
						}
						if (isLoadingError) {
							return <MemberResultsError onRetry={() => refetch()} />;
						}
						return <MemberResults members={filteredMembers} teams={teams} />;
					})()}
				</AppLayoutContent>
			</div>
		</>
	);
}

interface MemberSearchFiltersProps {
	disabled: boolean;
	teamOptions: MemberFilterOption<number | null>[];
	filters: AppliedMemberFilters;
	setFilters: Dispatch<SetStateAction<AppliedMemberFilters>>;
}

const MemberSearchFilters = memo(function MemberSearchFilters({
	disabled,
	teamOptions,
	filters,
	setFilters,
}: MemberSearchFiltersProps) {
	const handleApplyFilter = <Kind extends 'team' | 'part'>(
		kind: Kind,
		{ values, isMyTeamOnly }: MemberFilterValue<AppliedMemberFilters[Kind][number]>,
	) => {
		setFilters((previous) => ({
			...previous,
			[kind]: values,
			isMyTeamOnly: kind === 'team' ? isMyTeamOnly : previous.isMyTeamOnly,
		}));
	};

	return (
		<div className="flex gap-2">
			<MemberFilter
				kind="team"
				options={teamOptions}
				disabled={disabled}
				value={{ values: filters.team, isMyTeamOnly: filters.isMyTeamOnly }}
				onApply={(value) => handleApplyFilter('team', value)}
			/>
			<MemberFilter
				kind="part"
				options={partFilterOptions}
				disabled={disabled}
				value={{ values: filters.part, isMyTeamOnly: filters.isMyTeamOnly }}
				onApply={(value) => handleApplyFilter('part', value)}
			/>
		</div>
	);
});
