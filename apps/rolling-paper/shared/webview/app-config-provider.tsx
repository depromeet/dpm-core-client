'use client';

import { useSearchParams } from 'next/navigation';
import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

import type { DPMAppInfo } from './browser';

const AppConfigContext = createContext<(DPMAppInfo & { isFromCoreMyPage: boolean }) | null>(null);

interface AppConfigProviderProps {
	children: ReactNode;
	config: DPMAppInfo;
}

export function AppConfigProvider({ children, config }: AppConfigProviderProps) {
	const searchParams = useSearchParams();
	// 받은함에서 답장·알림으로 이동해도 웹뷰를 처음 연 출처를 유지함
	const [isFromCoreMyPage] = useState(
		() => config.isApp && searchParams.get('entry') === 'my-page',
	);
	const value = useMemo(() => ({ ...config, isFromCoreMyPage }), [config, isFromCoreMyPage]);

	return <AppConfigContext.Provider value={value}>{children}</AppConfigContext.Provider>;
}

export function useAppConfig() {
	const config = useContext(AppConfigContext);
	if (!config) {
		throw new Error('AppConfigProvider가 필요합니다.');
	}
	return config;
}
