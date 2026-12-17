import { cn } from '@dpm-core/utils';

const Divider = ({ className }: { className?: string }) => {
	return <div className={cn('h-px w-full bg-background-strong', className)} />;
};

export { Divider };
