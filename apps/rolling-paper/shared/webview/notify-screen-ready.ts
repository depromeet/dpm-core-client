type AppWebViewWindow = Window & {
	ReactNativeWebView?: { postMessage: (message: string) => void };
};

export function notifyRollingPaperNavigationReady(canReceiveFocusedNotifications: boolean) {
	const webView = (window as AppWebViewWindow).ReactNativeWebView;
	const sendMessage = webView?.postMessage.bind(webView);
	const type = canReceiveFocusedNotifications
		? 'rollingPaperNotificationReady'
		: 'rollingPaperNavigationReady';
	sendMessage?.(JSON.stringify({ type }));
}

export function notifyScreenReady() {
	const webView = (window as AppWebViewWindow).ReactNativeWebView;
	if (!webView) {
		return;
	}
	const sendMessage = webView.postMessage.bind(webView);

	let frame = requestAnimationFrame(() => {
		frame = requestAnimationFrame(() => {
			sendMessage(JSON.stringify({ type: 'rollingPaperScreenReady' }));
		});
	});
	return () => cancelAnimationFrame(frame);
}
