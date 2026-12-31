const logStyles = {
	debug: ['\x1b[36m', '🔍'],
	info: ['\x1b[34m', 'ℹ️'],
	error: ['\x1b[31m', '❌'],
} as const;

function log(level: keyof typeof logStyles, message: string, data?: unknown) {
	const environment = process.env.NODE_ENV;
	if (environment === 'production' && level !== 'error') return;

	const [color, emoji] = logStyles[level];
	const timestamp = new Date().toISOString();
	const prefix = environment ? `[${environment.toUpperCase()}] ` : '';
	const label = level.toUpperCase().padEnd(5);
	const formatted = `[${timestamp}] ${prefix}${color}${label}\x1b[0m ${emoji} ${message}`;

	if (data === undefined) {
		console[level](formatted);
		return;
	}

	console[level](formatted, data);
}

function getStatusIcon(status: number) {
	if (status >= 400) return '🔴';
	if (status >= 300) return '🟡';
	return '🟢';
}

export const logger = {
	debug(message: string, data?: unknown) {
		log('debug', message, data);
	},
	error(message: string, data?: unknown) {
		log('error', message, data);
	},
	api(method: string, url: string, status?: number) {
		const icon = status ? getStatusIcon(status) : '🌐';
		const result = status ? ` - ${status}` : '';
		log('info', `${icon} ${method.toUpperCase()} ${url}${result}`);
	},
	auth(action: string, data?: unknown) {
		log('info', `🔐 AUTH: ${action}`, data);
	},
};
