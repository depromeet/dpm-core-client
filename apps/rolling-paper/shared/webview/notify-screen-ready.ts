type AppWebViewWindow = Window & {
	ReactNativeWebView?: { postMessage: (message: string) => void };
};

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
