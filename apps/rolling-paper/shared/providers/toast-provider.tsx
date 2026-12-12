import { Toaster } from '@depromeet/dpm-system';

import { ms } from '../utils';

const toastOffset = { top: 'calc(16px + var(--spacing-safe-area-top, 0px))' };

const DURATION = ms.seconds(3);

export function ToastProvider() {
	return (
		<Toaster
			position="top-center"
			visibleToasts={1}
			duration={DURATION}
			offset={toastOffset}
			mobileOffset={toastOffset}
		/>
	);
}
