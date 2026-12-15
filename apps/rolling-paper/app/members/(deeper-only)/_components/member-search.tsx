'use client';

import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { IconButton, Input, Txt } from '@depromeet/dpm-system';
import { useQuery } from '@tanstack/react-query';

import { isSessionError } from '@/shared/api';
import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Close, Search } from '@/shared/components/icons';
import { QueryRetry } from '@/shared/components/query-retry';
import { Skeleton } from '@/shared/components/ui';
import { AppLayoutContent } from '@/shared/layout';
import { formatPart, partOptions } from '@/shared/utils';

import { type AppliedMemberFilters, useMemberSearch } from '../../_providers/member-search';
import type { MemberFilterOption, MemberFilterValue } from './member-filter';
import { MemberFilter } from './member-filter';
import { MemberResults, MemberResultsSkeleton } from './member-results';
import { MemberSearchHeader } from './member-search-header';

const partFilterOptions = partOptions.map((label) => ({ value: label, label }));

export function MemberSearch() {
	const inputRef = useRef<HTMLInputElement>(null);
	const { query, setQuery, filters: appliedFilters, setFilters, scrollY } = useMemberSearch();

	const {
		data: results,
		error,
		isLoading,
		isLoadingError,
		isFetching,
		refetch,
	} = useQuery({
		...rollingPaperQueries.recipients,
		throwOnError: false,
	});
	const hasAccessError = isSessionError(error);
	const data = hasAccessError ? undefined : results;
	const members = data?.recipients ?? [];
	const myTeamNumber = data?.myTeamNumber;

	const filters = useMemo<AppliedMemberFilters>(
		() => appliedFilters ?? { team: [], part: [], isMyTeamOnly: myTeamNumber != null },
		[appliedFilters, myTeamNumber],
	);

	const hasResults = data !== undefined;
	useLayoutEffect(() => {
		if (!hasResults) {
			return;
		}

		window.scrollTo(0, scrollY.current);
		return () => {
			scrollY.current = window.scrollY;
		};
	}, [hasResults, scrollY]);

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
							ref={inputRef}
							type="search"
							variant="line"
							aria-label="디퍼 이름으로 검색"
							placeholder="디퍼 이름으로 검색할 수 있어요"
							value={query}
							className="pr-11 text-base placeholder:text-sm [&::-webkit-search-cancel-button]:hidden"
							onChange={(event) => setQuery(event.currentTarget.value)}
						/>
						{query ? (
							<IconButton
								type="button"
								label="검색어 지우기"
								variant="ghost"
								className="absolute top-1/2 right-1.5 -translate-y-1/2"
								icon={<Close className="size-5 text-label-assistive" />}
								onMouseDown={(event) => event.preventDefault()}
								onClick={() => {
									setQuery('');
									inputRef.current?.focus({ preventScroll: true });
								}}
							/>
						) : (
							<Search className="pointer-events-none absolute top-1/2 right-4.5 size-4.25 -translate-y-1/2 text-label-assistive" />
						)}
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
						if (isLoadingError || hasAccessError) {
							return (
								<QueryRetry
									message="디퍼 목록을 불러오지 못했어요"
									isFetching={isFetching}
									onRetry={() => refetch()}
								/>
							);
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
	setFilters: (filters: AppliedMemberFilters) => void;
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
		setFilters({
			...filters,
			[kind]: values,
			isMyTeamOnly: kind === 'team' ? isMyTeamOnly : filters.isMyTeamOnly,
		});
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
