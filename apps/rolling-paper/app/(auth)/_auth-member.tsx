'use client';

import { createContext, type ReactNode, useContext } from 'react';

import type { MyInfoResponse } from '@/shared/api/rolling-paper';

export const AuthMemberContext = createContext<MyInfoResponse | null>(null);

export function useAuthMember() {
	return useContext(AuthMemberContext);
}

interface AuthContentProps {
	children: ReactNode;
	fallback: ReactNode;
}

export function AuthContent({ children, fallback }: AuthContentProps) {
	const member = useAuthMember();
	return member ? children : fallback;
}
