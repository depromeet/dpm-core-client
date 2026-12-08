type WebViewStackRequest<OptionsByStack, Stack extends keyof OptionsByStack> = {
	[Name in Stack]: { stack: Name; notificationId?: string } & OptionsByStack[Name];
}[Stack];

export function createWebViewStackNavigator<OptionsByStack>(stacks: {
	[Name in keyof OptionsByStack]: (request: OptionsByStack[Name]) => boolean;
}) {
	return function navigateToWebViewStack<Stack extends keyof OptionsByStack & string>(
		request: WebViewStackRequest<OptionsByStack, Stack>,
	) {
		const stack = request?.stack;
		if (typeof stack !== 'string' || !Object.prototype.hasOwnProperty.call(stacks, stack)) {
			return false;
		}

		return stacks[stack](request);
	};
}
