import { Aesterisk } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

interface EmptyViewProps {
	message: string;
}

export const EmptyView = ({ className, message }: React.ComponentProps<'div'> & EmptyViewProps) => {
	return (
		<div className={cn('flex flex-1 flex-col items-center justify-center gap-y-3', className)}>
			<Aesterisk />
			<p className="text-body1 font-semibold text-label-assistive">{message}</p>
		</div>
	);
};
