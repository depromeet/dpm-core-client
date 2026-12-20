import type { PropsWithChildren } from 'react';
import type { HTMLMotionProps } from 'motion/react';
import * as motion from 'motion/react-client';
import { cn } from '@dpm-core/utils/cn';

type AppLayoutProps = HTMLMotionProps<'div'> & {
	hasBottomTabBar?: boolean;
	hasBottomSafeArea?: boolean;
};

export const SafeAreaAppLayout = ({
	className,
	hasBottomTabBar = false,
	hasBottomSafeArea = true,
	...props
}: PropsWithChildren<AppLayoutProps>) => {
	return (
		<motion.div
			className={cn(
				'pt-safe-area flex min-h-[inherit] w-full flex-col bg-background-subtle',
				!hasBottomTabBar && hasBottomSafeArea && 'pb-safe-area',
				className,
			)}
			initial="initial"
			animate="animate"
			transition={{ staggerChildren: 0.2 }}
			{...props}
		/>
	);
};
