import type { ButtonProps as DpmButtonProps } from '@depromeet/dpm-system';
import { Button as DpmButton } from '@depromeet/dpm-system';

import { cn } from '../../utils';

const buttonVariants = {
	sora: 'bg-rp-accent-normal text-rp-label-on-sora',
	navy: 'bg-rp-navy text-rp-label-on-navy',
	gradient: 'bg-rp-accent text-rp-label-on-sora',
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
			className={cn(buttonVariants[variant], className)}
		/>
	);
}
