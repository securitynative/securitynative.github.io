import type { APIRoute } from 'astro';

// Static hosting (e.g. GitHub Pages) cannot run request-time server endpoints.
// This endpoint is kept only as a friendly, prerendered placeholder.
export const prerender = true;

export const GET: APIRoute = async () => {
	return new Response(
		JSON.stringify({
			error:
				'Sessionize proxy is disabled in the static build. The agenda is fetched client-side directly from Sessionize (if CORS allows it).',
		}),
		{
			status: 501,
			headers: {
				'content-type': 'application/json; charset=utf-8',
				'cache-control': 'public, max-age=31536000, immutable',
			},
		},
	);
};
