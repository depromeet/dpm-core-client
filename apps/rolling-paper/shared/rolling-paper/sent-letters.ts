'use client';

import { useMemo, useSyncExternalStore } from 'react';

const sentLettersKey = 'rolling-paper:sent-letters';

export type LetterPaper = 'holly' | 'bells' | 'tree' | 'snowman';

export interface SentLetter {
	id: string;
	recipientId: string;
	message: string;
	paper: LetterPaper;
	isSecret: boolean;
	sentAt: string;
}

function getSentLettersSnapshot() {
	return sessionStorage.getItem(sentLettersKey);
}

function getServerSnapshot() {
	return null;
}

function subscribeToSentLetters(onChange: () => void) {
	window.addEventListener(sentLettersKey, onChange);

	return () => window.removeEventListener(sentLettersKey, onChange);
}

function parseSentLetters(snapshot: string | null): SentLetter[] {
	return snapshot ? (JSON.parse(snapshot) as SentLetter[]) : [];
}

export function useSentLetters() {
	const snapshot = useSyncExternalStore(
		subscribeToSentLetters,
		getSentLettersSnapshot,
		getServerSnapshot,
	);

	return useMemo(() => parseSentLetters(snapshot), [snapshot]);
}

export function saveSentLetter(letter: SentLetter) {
	const letters = parseSentLetters(getSentLettersSnapshot());
	sessionStorage.setItem(sentLettersKey, JSON.stringify([letter, ...letters]));
	window.dispatchEvent(new Event(sentLettersKey));
}
