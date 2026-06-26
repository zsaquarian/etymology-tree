import type { RequestHandler } from './$types';
import * as csv from 'fast-csv';
import path from 'path';
import { finished } from 'stream/promises';

export const GET: RequestHandler = async ({ url }) => {
	const searchTerm = url.searchParams.get('term') ?? '';
	const data = [];
	const stream = csv
		.parseFile('edges.csv', { headers: true })
		.on('error', (error) => console.error(error))
		.on('data', (row) => {
			if (
				row.word_family === searchTerm ||
				row.word_family === `${searchTerm} (n.)` ||
				row.word_family === `${searchTerm} (v.)`
			)
				data.push(row);
		})
		.on('end', (rowCount: number) => console.log(`Parsed ${rowCount} rows`));
	await finished(stream);

	return new Response(JSON.stringify(data));
};
