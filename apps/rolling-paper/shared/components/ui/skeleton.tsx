import type { ComponentProps } from 'react';

import { cn } from '@/shared/utils';

type SkeletonProps = ComponentProps<'div'>;

export function Skeleton({ className, ...props }: SkeletonProps) {
	return (
		<div className={cn('bg-background-strong motion-safe:animate-pulse', className)} {...props} />
	);
}
