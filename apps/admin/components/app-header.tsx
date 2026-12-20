'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

interface AppHeaderProps {
	title: string;
	backHref?: string;
	className?: string;
	leftIcon?: React.ReactNode;
	rightIcon?: React.ReactNode;
}

const AppHeader = ({
	title,
	backHref,
	className,
	rightIcon = <></>,
	leftIcon: leftIconProp,
}: AppHeaderProps) => {
	const router = useRouter();
	const leftIcon = leftIconProp ?? (
		<Link
			href={backHref ?? '#'}
			onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
				if (backHref) return;
				event.preventDefault();
				router.back();
			}}
			className="absolute left-4 md:hidden"
		>
			<ChevronLeft />
		</Link>
	);

	return (
		<header
			className={cn(
				'relative mb-5 h-12 w-full bg-background-normal md:mb-0 md:h-auto md:border-b md:border-line-normal',
				className,
			)}
		>
			<div className="relative mx-auto flex w-full max-w-[1200px] items-center justify-center px-4 py-3 md:justify-between md:px-10 md:py-6">
				{leftIcon}
				<h3 className="text-body1 font-semibold text-label-strong md:text-headline1 md:font-bold">
					{title}
				</h3>
				<div className="absolute right-4 md:right-10">{rightIcon}</div>
			</div>
		</header>
	);
};

export { AppHeader };
