'use client';

import * as React from 'react';
import { OTPInput, OTPInputContext } from 'input-otp';
import { MinusIcon } from 'lucide-react';
import { cn } from '@dpm-core/utils/cn';

function InputOTP({
	className,
	containerClassName,
	...props
}: React.ComponentProps<typeof OTPInput> & {
	containerClassName?: string;
}) {
	return (
		<OTPInput
			data-slot="input-otp"
			containerClassName={cn('flex items-center gap-2 has-disabled:opacity-40', containerClassName)}
			className={cn('opacity-0! disabled:cursor-not-allowed', className)}
			{...props}
		/>
	);
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="input-otp-group"
			className={cn('flex items-center gap-2', className)}
			{...props}
		/>
	);
}

function InputOTPSlot({
	index,
	placeholderChar,
	className,
	...props
}: React.ComponentProps<'div'> & {
	index: number;
	placeholderChar?: string;
}) {
	const inputOTPContext = React.useContext(OTPInputContext);
	const { char, hasFakeCaret, isActive } = (inputOTPContext as any)?.slots[index] ?? {};

	return (
		<div
			data-slot="input-otp-slot"
			data-active={isActive}
			className={cn(
				'relative flex h-16 w-14 items-center justify-center rounded-sm bg-background-strong text-title1 font-bold text-label-normal transition-all outline-none data-[active=true]:z-10',
				className,
			)}
			{...props}
		>
			{char ?? placeholderChar}
			{(isActive || hasFakeCaret) && (
				<div
					className={cn(
						'pointer-events-none absolute inset-0 flex items-center justify-center',
						isActive && !hasFakeCaret && '-mr-[0.6em]',
					)}
				>
					<div className="animate-caret-blink h-[1em] w-px bg-background-inverse duration-1000" />
				</div>
			)}
		</div>
	);
}

function InputOTPSeparator({ ...props }: React.ComponentProps<'div'>) {
	return (
		<div data-slot="input-otp-separator" {...props}>
			<MinusIcon />
		</div>
	);
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
