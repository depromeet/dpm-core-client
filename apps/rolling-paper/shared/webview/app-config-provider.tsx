'use client';

import { createContext, type ReactNode, useContext } from 'react';

import type { DPMAppInfo } from './browser';

const AppConfigContext = createContext<DPMAppInfo | null>(null);

interface AppConfigProviderProps {
	children: ReactNode;
	config: DPMAppInfo;
}

export function AppConfigProvider({ children, config }: AppConfigProviderProps) {
	return <AppConfigContext.Provider value={config}>{children}</AppConfigContext.Provider>;
}

export function useAppConfig() {
	const config = useContext(AppConfigContext);
	if (!config) {
		throw new Error('AppConfigProvider가 필요합니다.');
	}
	return config;
}
