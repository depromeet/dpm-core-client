import { openRollingPaperStack } from './rolling-paper-stack';
import { createWebViewStackNavigator } from './webview-stack-navigation';

export const navigateToWebViewStack = createWebViewStackNavigator({
	rollingPaper: openRollingPaperStack,
});
