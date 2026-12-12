import { Image } from 'expo-image';
import { StatusBar, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeOut, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import type { CSSAnimationKeyframes } from 'react-native-reanimated';

import loadingLetterFallback from '@/assets/images/rolling-paper-loading-letter-fallback.webp';
import loadingLetter from '@/assets/images/rolling-paper-loading-letter.webp';

const fadeOut = FadeOut.duration(180).reduceMotion(ReduceMotion.System);

const snowfall: CSSAnimationKeyframes = {
	from: { transform: [{ translateX: 0 }, { translateY: -8 }] },
	to: { transform: [{ translateX: 18 }, { translateY: '100%' }] },
};

const snowflakes = Array.from({ length: 20 }, (_, index) => ({
	x: 3 + ((index * 37 + 11) % 94),
	progress: ((index * 29 + 7) % 97) / 97,
	duration: 9_000 + (index % 5) * 2_000,
	size: 2 + (index % 4),
	opacity: index % 3 === 0 ? 0.65 : 0.35,
}));

export function RollingPaperLoading() {
	const { width } = useWindowDimensions();
	const isReducedMotion = useReducedMotion();
	const letterWidth = Math.min(width, 240);

	return (
		<Animated.View
			accessibilityViewIsModal
			exiting={fadeOut}
			style={[StyleSheet.absoluteFill, styles.screen]}
		>
			<StatusBar barStyle="light-content" />
			<View pointerEvents="none" style={StyleSheet.absoluteFill}>
				{snowflakes.map(({ x, progress, duration, size, opacity }) => (
					<Animated.View
						key={x}
						style={[
							styles.flakeTrack,
							{ left: `${x}%`, top: isReducedMotion ? `${progress * 100}%` : 0 },
							isReducedMotion
								? null
								: {
										animationName: snowfall,
										animationDuration: duration,
										animationDelay: -progress * duration,
										animationIterationCount: 'infinite',
										animationTimingFunction: 'linear',
									},
						]}
					>
						<View style={[styles.flake, { height: size, width: size, opacity }]} />
					</Animated.View>
				))}
			</View>
			<Image
				source={isReducedMotion ? loadingLetterFallback : loadingLetter}
				placeholder={loadingLetterFallback}
				placeholderContentFit="contain"
				autoplay={!isReducedMotion}
				contentFit="contain"
				useAppleWebpCodec={false}
				style={[styles.letter, { width: letterWidth }]}
			/>
			<Text accessibilityRole="progressbar" style={styles.message}>
				롤링페이퍼로 이동하고 있어요
			</Text>
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	screen: {
		alignItems: 'center',
		backgroundColor: '#02071c',
		experimental_backgroundImage:
			'linear-gradient(180deg, #02071c 43.3%, #0f1942 59.1%, #7f8dd5 79.3%, #ffb4c3 94.7%)',
		gap: 24,
		justifyContent: 'center',
		overflow: 'hidden',
	},
	flakeTrack: {
		position: 'absolute',
		height: '100%',
	},
	flake: {
		borderRadius: 999,
		experimental_backgroundImage: 'radial-gradient(circle, #fff6e3 25%, #fff6e300 70%)',
	},
	letter: {
		aspectRatio: 395 / 378,
	},
	message: {
		color: '#fff6e3',
		fontSize: 17,
		fontWeight: '600',
		textAlign: 'center',
	},
});
