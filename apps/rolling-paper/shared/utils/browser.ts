export function getMobileOS(userAgent: string): 'ios' | 'android' | null {
	if (/iPhone|iPad|iPod/.test(userAgent)) {
		return 'ios';
	}

	return /Android/.test(userAgent) ? 'android' : null;
}

export function isSafari(userAgent: string): boolean {
	return /Version\/.*Safari\//.test(userAgent);
}
