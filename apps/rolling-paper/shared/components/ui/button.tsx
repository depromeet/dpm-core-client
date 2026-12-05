import type { ButtonProps as DpmButtonProps } from '@depromeet/dpm-system';
import { Button as DpmButton } from '@depromeet/dpm-system';

import { cn } from '../../utils';

const buttonVariants = {
	sora: 'bg-rp-accent-normal text-rp-label-on-sora disabled:bg-rp-cta-disabled-overlay',
	navy: 'bg-rp-navy text-rp-label-on-navy disabled:text-rp-label-on-navy-disabled',
	gradient: 'bg-rp-accent text-rp-label-on-sora disabled:bg-rp-accent-gradient-disabled',
};

export interface ButtonProps extends Omit<DpmButtonProps, 'variant'> {
	variant: keyof typeof buttonVariants;
}

export function Button({ variant, size = 'lg', className, ...props }: ButtonProps) {
	return (
		<DpmButton
			{...props}
			variant="none"
			size={size}
			className={cn('disabled:opacity-100', buttonVariants[variant], className)}
		/>
	);
}
