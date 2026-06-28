import { DICT_API_KEY } from '$env/static/private';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const searchTerm = url.searchParams.get('term') ?? '';
	const data = { etymology: [] as { lang?: string; words?: string[] }[] };

	const res = await fetch(
		`https://dictionaryapi.com/api/v3/references/collegiate/json/${searchTerm}?key=${DICT_API_KEY}`
	);
	const resData = await res.json();

	const etymology = resData[0].et[0][1] as string;

	const ancestors = etymology.split('from');
	ancestors.forEach((val) => {
		const matches = val.matchAll(/(?<lang>(?:[A-Z][a-z\ -&]+)*){it}(?<word>.*?){\/it}/gm).toArray();
		console.log(matches);
		if (matches.length > 0) {
			const words: string[] = []
			matches.forEach((match) => {
				if (match.groups)
					words.push(...match.groups.word.split(','));
			})
			data.etymology.push({
				lang: matches[0]?.groups?.lang.trim(),
				words
			});
			}
	});
	console.log(etymology, data);

	return new Response(JSON.stringify(data));
};
