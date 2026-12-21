'use client';

import { useEffect } from 'react';

import { gaInit } from './events';

export const GAInitializer = () => {
	useEffect(() => {
		gaInit();
	}, []);

	return null;
};
