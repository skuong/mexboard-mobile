import { describe, expect, it } from 'vitest';
import { namePickedPhoto } from '../lib/name-picked-photo';

const CHRISTMAS = new Date(2026, 11, 25);
const uri = 'file:///cache/ImagePicker/8f1c.jpg';

describe('namePickedPhoto', () => {
	it('keeps a name the phone gave the photo', () => {
		const photo = { fileName: 'IMG_20261225_1.jpg', uri, type: 'image' };
		expect(namePickedPhoto(photo, 1, CHRISTMAS)).toBe('IMG_20261225_1.jpg');
	});

	it('replaces the number Android gives a photo', () => {
		const photo = { fileName: '1000012345.png', uri, type: 'image' };
		expect(namePickedPhoto(photo, 2, CHRISTMAS)).toBe('Photo 2026-12-25 2.png');
	});

	it('names a video without a name after its file', () => {
		const video = { fileName: null, uri: 'file:///cache/ImagePicker/8f1c.mp4', type: 'video' };
		expect(namePickedPhoto(video, 3, CHRISTMAS)).toBe('Video 2026-12-25 3.mp4');
	});
});
