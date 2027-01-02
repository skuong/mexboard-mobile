type AndroidLibrary = {
	name: string;
	license: string;
	noticeFile: string;
	artifacts: string[];
};

const APACHE_LICENSE = { license: 'Apache-2.0', noticeFile: 'apache-2.0.txt' };

export const ANDROID_LIBRARIES: AndroidLibrary[] = [
	{ name: 'AndroidX', ...APACHE_LICENSE, artifacts: ['androidx.'] },
	{
		name: 'Android Image Cropper',
		...APACHE_LICENSE,
		artifacts: ['com.vanniktech:android-image-cropper'],
	},
	{ name: 'fbjni', ...APACHE_LICENSE, artifacts: ['com.facebook.fbjni:'] },
	{ name: 'Firebase Cloud Messaging', ...APACHE_LICENSE, artifacts: ['com.google.firebase:'] },
	{ name: 'Folly', ...APACHE_LICENSE, artifacts: [] },
	{ name: 'Gson', ...APACHE_LICENSE, artifacts: ['com.google.code.gson:'] },
	{ name: 'javax.inject', ...APACHE_LICENSE, artifacts: ['javax.inject:'] },
	{
		name: 'JSR 305 annotations',
		...APACHE_LICENSE,
		artifacts: ['com.google.code.findbugs:jsr305'],
	},
	{ name: 'kotlinx.coroutines', ...APACHE_LICENSE, artifacts: ['org.jetbrains.kotlinx:'] },
	{ name: 'Material Components', ...APACHE_LICENSE, artifacts: ['com.google.android.material:'] },
	{ name: 'OkHttp', ...APACHE_LICENSE, artifacts: ['com.squareup.okhttp3:'] },
	{ name: 'Okio', ...APACHE_LICENSE, artifacts: ['com.squareup.okio:'] },
	{ name: 'ShortcutBadger', ...APACHE_LICENSE, artifacts: ['me.leolin:ShortcutBadger'] },
	{ name: 'SoLoader', ...APACHE_LICENSE, artifacts: ['com.facebook.soloader:'] },
	{ name: 'zstd-kmp', ...APACHE_LICENSE, artifacts: ['com.squareup.zstd:'] },
	{ name: 'Boost', license: 'BSL-1.0', noticeFile: 'boost.txt', artifacts: [] },
	{ name: 'Brotli', license: 'MIT', noticeFile: 'brotli.txt', artifacts: ['org.brotli:'] },
	{
		name: 'Commons Codec',
		license: 'Apache-2.0',
		noticeFile: 'commons-codec.txt',
		artifacts: ['commons-codec:'],
	},
	{
		name: 'Commons IO',
		license: 'Apache-2.0',
		noticeFile: 'commons-io.txt',
		artifacts: ['commons-io:'],
	},
	{
		name: 'Device Year Class',
		license: 'BSD-3-Clause',
		noticeFile: 'device-year-class.txt',
		artifacts: ['com.facebook.device.yearclass:'],
	},
	{
		name: 'double-conversion',
		license: 'BSD-3-Clause',
		noticeFile: 'double-conversion.txt',
		artifacts: [],
	},
	{
		name: 'Expo Kotlin libraries',
		license: 'MIT',
		noticeFile: 'expo.txt',
		artifacts: ['io.github.expo'],
	},
	{ name: 'fast_float', license: 'MIT', noticeFile: 'fast-float.txt', artifacts: [] },
	{ name: 'fmt', license: 'MIT', noticeFile: 'fmt.txt', artifacts: [] },
	{ name: 'Fresco', license: 'MIT', noticeFile: 'fresco.txt', artifacts: ['com.facebook.fresco:'] },
	{
		name: 'Glide',
		license: 'BSD-2-Clause',
		noticeFile: 'glide.txt',
		artifacts: ['com.github.bumptech.glide:'],
	},
	{ name: 'glog', license: 'BSD-3-Clause', noticeFile: 'glog.txt', artifacts: [] },
	{ name: 'Hermes', license: 'MIT', noticeFile: 'hermes.txt', artifacts: [] },
	{
		name: 'Infer annotations',
		license: 'MIT',
		noticeFile: 'infer.txt',
		artifacts: ['com.facebook.infer.annotation:'],
	},
	{
		name: 'Kotlin',
		license: 'Apache-2.0',
		noticeFile: 'kotlin.txt',
		artifacts: ['org.jetbrains.kotlin:'],
	},
	{
		name: 'libjpeg-turbo',
		license: 'IJG, BSD-3-Clause',
		noticeFile: 'libjpeg-turbo.txt',
		artifacts: [],
	},
	{ name: 'Zstandard', license: 'BSD-3-Clause', noticeFile: 'zstd.txt', artifacts: [] },
	{
		name: 'zstd-jni',
		license: 'BSD-2-Clause',
		noticeFile: 'zstd-jni.txt',
		artifacts: ['com.github.luben:zstd-jni'],
	},
];
