'use client';

import { createContext, type ReactNode, useContext, useRef, useState } from 'react';

export interface AppliedMemberFilters {
	team: (number | null)[];
	part: string[];
	isMyTeamOnly: boolean;
}

function useSearchState() {
	const [query, setQuery] = useState('');
	const [filters, setFilters] = useState<AppliedMemberFilters>();
	const scrollY = useRef(0);

	return { query, setQuery, filters, setFilters, scrollY };
}

const MemberSearchContext = createContext<ReturnType<typeof useSearchState> | null>(null);

interface MemberSearchProviderProps {
	children: ReactNode;
}

export function MemberSearchProvider({ children }: MemberSearchProviderProps) {
	const search = useSearchState();

	return <MemberSearchContext value={search}>{children}</MemberSearchContext>;
}

export function useMemberSearch() {
	const search = useContext(MemberSearchContext);
	if (!search) {
		throw new Error('디퍼 목록 검색은 MemberSearchProvider 하위에서 사용해야 합니다.');
	}
	return search;
}
