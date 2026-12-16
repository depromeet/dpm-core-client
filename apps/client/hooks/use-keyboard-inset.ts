'use client';

import { useEffect, useState } from 'react';

/**
 * 가상 키보드가 화면 아래를 가린 높이(px)예요. 키보드가 없으면 0이에요.
 * iOS처럼 키보드가 열려도 레이아웃 높이가 그대로인 환경에서 버튼을 키보드 위로 올릴 때 써요.
 */
export const useKeyboardInset = () => {
	const [inset, setInset] = useState(0);

	useEffect(() => {
		const viewport = window.visualViewport;
		if (!viewport) return;

		const handleResize = () => {
			const covered = window.innerHeight - viewport.height - viewport.offsetTop;
			setInset(Math.max(0, Math.round(covered)));
		};

		handleResize();
		viewport.addEventListener('resize', handleResize);
		viewport.addEventListener('scroll', handleResize);
		return () => {
			viewport.removeEventListener('resize', handleResize);
			viewport.removeEventListener('scroll', handleResize);
		};
	}, []);

	return inset;
};
