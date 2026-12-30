import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const MY_PAGE_PATH = '/my-page';

/**
 * 저장하지 않은 내용이 있을 때 뒤로 가면 확인 창을 열어요.
 * 헤더 버튼뿐 아니라 기기의 뒤로 가기도 막으려고, 내용이 바뀌면 같은 주소의 기록을 하나 더 쌓아요.
 */
export const useLeaveGuard = (isDirty: boolean) => {
	const router = useRouter();
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);
	const hasGuardEntryRef = useRef(false);
	const canGoBackRef = useRef(false);

	useEffect(() => {
		// Navigation API는 현재 출처에서 돌아갈 수 있는 기록만 세요.
		const navigation = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
		canGoBackRef.current = navigation?.canGoBack ?? window.history.length > 1;
	}, []);

	useEffect(() => {
		if (!isDirty || hasGuardEntryRef.current) return;
		window.history.pushState(null, '', window.location.href);
		hasGuardEntryRef.current = true;
	}, [isDirty]);

	useEffect(() => {
		const handlePopState = () => {
			if (!hasGuardEntryRef.current) return;
			if (isDirty) {
				window.history.pushState(null, '', window.location.href);
				setIsConfirmOpen(true);
				return;
			}
			// 바뀐 내용을 되돌렸으면 쌓아 둔 기록만 빠졌으니 한 번 더 뒤로 가요.
			hasGuardEntryRef.current = false;
			window.history.back();
		};

		window.addEventListener('popstate', handlePopState);
		return () => window.removeEventListener('popstate', handlePopState);
	}, [isDirty]);

	/** 확인 없이 들어온 화면으로 돌아가요. 바로 열었으면 마이페이지로 가요. */
	const leave = () => {
		const steps = hasGuardEntryRef.current ? -2 : -1;
		hasGuardEntryRef.current = false;
		if (canGoBackRef.current) {
			window.history.go(steps);
			return;
		}
		router.replace(MY_PAGE_PATH);
	};

	const requestLeave = () => {
		if (isDirty) {
			setIsConfirmOpen(true);
			return;
		}
		leave();
	};

	return { isConfirmOpen, setIsConfirmOpen, leave, requestLeave };
};
