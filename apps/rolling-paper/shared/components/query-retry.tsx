import { Button, Txt } from '@depromeet/dpm-system';

import { CircleAlert } from './icons';

interface QueryRetryProps {
	message: string;
	isFetching: boolean;
	onRetry: () => void;
}

export function QueryRetry({ message, isFetching, onRetry }: QueryRetryProps) {
	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
			<output className="flex flex-col items-center gap-2">
				<CircleAlert aria-hidden="true" className="text-icon-assistive size-6" />
				<Txt variant="body1" weight="medium" className="text-label-assistive">
					{message}
				</Txt>
			</output>
			<Button type="button" variant="secondary" disabled={isFetching} onClick={onRetry}>
				다시 시도
			</Button>
		</div>
	);
}
