import { type ComponentType, type ReactNode, useEffect, useState } from 'react';
import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import { PanResponder, Platform, StyleSheet, View } from 'react-native';
import type { WebViewWarmupKey } from '@dpm-core/webview';

import {
	discardWebViewWarmup,
	getVisibleWebViewWarmupId,
	useWebViewWarmup,
} from '@/lib/webview-warmup';

interface WarmupWebViewProps {
	url: URL;
	isActive: boolean;
	onWarmupFailure: () => void;
}

interface WebViewWarmupHostProps {
	screens: Record<WebViewWarmupKey, ComponentType<WarmupWebViewProps>>;
	children: ReactNode;
}

export function WebViewWarmupHost({ screens, children }: WebViewWarmupHostProps) {
	const [edgeSwipe] = useState(() =>
		PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onPanResponderRelease: (_, { dx, dy, vx }) => {
				if ((dx > 64 || (dx > 12 && vx > 0.6)) && dx > Math.abs(dy) && router.canGoBack()) {
					router.back();
				}
			},
		}),
	);

	const pathname = usePathname();
	const params = useGlobalSearchParams();
	const warmup = useWebViewWarmup();
	const visibleWarmupId = getVisibleWebViewWarmupId(warmup, pathname, params);
	const isVisible = visibleWarmupId !== undefined;
	const WarmupWebView = warmup ? screens[warmup.key] : undefined;

	useEffect(() => {
		if (visibleWarmupId) {
			return () => discardWebViewWarmup(visibleWarmupId);
		}
	}, [visibleWarmupId]);

	const panHandlers = Platform.OS === 'ios' && isVisible ? edgeSwipe.panHandlers : undefined;

	return (
		<View style={styles.container}>
			<View
				style={styles.container}
				accessibilityElementsHidden={isVisible}
				importantForAccessibility={isVisible ? 'no-hide-descendants' : 'auto'}
			>
				{children}
			</View>
			{warmup && WarmupWebView ? (
				<View
					key={warmup.id}
					collapsable={false}
					pointerEvents={isVisible ? 'auto' : 'none'}
					accessibilityElementsHidden={!isVisible}
					importantForAccessibility={isVisible ? 'auto' : 'no-hide-descendants'}
					style={[StyleSheet.absoluteFill, !isVisible && styles.hidden]}
				>
					<WarmupWebView
						url={warmup.url}
						isActive={isVisible}
						onWarmupFailure={() => discardWebViewWarmup(warmup.id)}
					/>
					{panHandlers ? (
						<View collapsable={false} style={styles.backGestureEdge} {...panHandlers} />
					) : null}
				</View>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1 },
	hidden: { opacity: 0 },
	backGestureEdge: { position: 'absolute', start: 0, top: 0, bottom: 0, width: 16 },
});
