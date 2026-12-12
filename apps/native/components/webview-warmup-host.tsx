import { createContext, type ComponentType, type ReactNode, useEffect, useState } from 'react';
import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import { PanResponder, Platform, StyleSheet, View } from 'react-native';
import type { WebViewWarmupKey } from '@dpm-core/webview';

import {
	discardWebViewWarmup,
	getVisibleWebViewWarmupId,
	useWebViewWarmup,
	usesNativeWarmupTransition,
} from '@/lib/webview-warmup';

export const VisibleWarmupContext = createContext<string | undefined>(undefined);

interface WarmupWebViewProps {
	url: URL;
	isActive: boolean;
	onWarmupFailure: () => void;
	onLoadingComplete?: () => void;
}

interface WebViewWarmupHostProps {
	screens: Record<WebViewWarmupKey, ComponentType<WarmupWebViewProps>>;
	openedWarmupId: string | undefined;
	children: ReactNode;
}

export function WebViewWarmupHost({ screens, openedWarmupId, children }: WebViewWarmupHostProps) {
	const [readyWarmupId, setReadyWarmupId] = useState<string>();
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
	const activeWarmupId = getVisibleWebViewWarmupId(warmup, pathname, params);
	const isActive = activeWarmupId !== undefined;
	const usesStackLoader = usesNativeWarmupTransition(warmup?.key);
	const isVisible =
		isActive &&
		(!usesStackLoader || (openedWarmupId === activeWarmupId && readyWarmupId === activeWarmupId));
	const WarmupWebView = warmup ? screens[warmup.key] : undefined;

	useEffect(() => {
		if (activeWarmupId) {
			return () => discardWebViewWarmup(activeWarmupId);
		}
	}, [activeWarmupId]);

	const panHandlers = Platform.OS === 'ios' && isVisible ? edgeSwipe.panHandlers : undefined;

	return (
		<View style={styles.container}>
			<View
				style={styles.container}
				accessibilityElementsHidden={isVisible}
				importantForAccessibility={isVisible ? 'no-hide-descendants' : 'auto'}
			>
				<VisibleWarmupContext.Provider value={isVisible ? activeWarmupId : undefined}>
					{children}
				</VisibleWarmupContext.Provider>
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
						isActive={isActive}
						onWarmupFailure={() => discardWebViewWarmup(warmup.id)}
						onLoadingComplete={usesStackLoader ? () => setReadyWarmupId(warmup.id) : undefined}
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
