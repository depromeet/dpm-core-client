'use client';

import { createPortal } from 'react-dom';
import { Button, type ButtonProps } from '@dpm-core/shared';

import { useAppShell } from '@/components/app-shell-provider';

export const FormLoginButton = (props: ButtonProps) => {
	const { container } = useAppShell();

	if (!container) return null;

	return createPortal(
		<Button
			className="fixed bottom-0 mx-auto max-w-lg"
			type="submit"
			size="full"
			variant="secondary"
			{...props}
		>
			로그인
		</Button>,
		container,
	);
};
