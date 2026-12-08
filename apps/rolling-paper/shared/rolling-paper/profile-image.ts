const profileImageNames = ['bell', 'snowman', 'dark-snowman', 'tree', 'gift', 'candy-cane'];

export function getProfileImage(name: string, variant: 'light' | 'dark') {
	const nameBytes = new TextEncoder().encode(name.normalize('NFC'));

	let hash = 2166136261;
	for (const byte of nameBytes) {
		hash = Math.imul(hash ^ byte, 16777619);
	}

	const profileIndex = (hash >>> 0) % profileImageNames.length;
	return `/profile-assets/${profileImageNames[profileIndex]}-${variant}.png`;
}
