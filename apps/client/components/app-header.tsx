'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

interface AppHeaderProps {
	title: string;
	backHref?: string;
	className?: string;
	hideBackButton?: boolean;
	leftIcon?: React.ReactNode;
	rightIcon?: React.ReactNode;
}

const AppHeader = ({
	title,
	backHref,
	className,
	hideBackButton = false,
	rightIcon = <></>,
	leftIcon: leftIconProp,
}: AppHeaderProps) => {
	const router = useRouter();
	const leftIcon =
		leftIconProp ??
		(!hideBackButton && (
			<Link
				href={backHref ?? '#'}
				onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
					if (backHref) return;
					event.preventDefault();
					router.back();
				}}
				className="absolute left-4"
			>
				<ChevronLeft />
			</Link>
		));

	return (
		<header
			className={cn('relative mb-5 flex h-12 items-center justify-center px-4 py-3', className)}
		>
			{leftIcon}
			<h3 className="text-body1 font-semibold text-label-strong">{title}</h3>
			{rightIcon}
		</header>
	);
};

export { AppHeader };
