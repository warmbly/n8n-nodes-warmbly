/**
 * The node's request building, driven through `execute()` with a stub context
 * that records the request instead of sending it.
 */
import type { IExecuteFunctions } from 'n8n-workflow';

import { Warmbly } from '../../nodes/Warmbly/Warmbly.node';

function stubContext(params: Record<string, unknown>, sent: unknown[]): IExecuteFunctions {
	return {
		getInputData: () => [{ json: {} }],
		getNodeParameter: (name: string, _i: number, fallback?: unknown) =>
			name in params ? params[name] : fallback,
		getCredentials: async () => ({ baseUrl: 'https://warmbly.test/v1', apiKey: 'k' }),
		getNode: () => ({ name: 'Warmbly', type: 'warmbly', typeVersion: 1, position: [0, 0], parameters: {} }),
		continueOnFail: () => false,
		helpers: {
			httpRequestWithAuthentication: async (_cred: string, options: unknown) => {
				sent.push(options);
				return { data: [] };
			},
			returnJsonArray: (items: unknown) => (Array.isArray(items) ? items : [items]).map((json) => ({ json })),
			constructExecutionMetaData: (items: unknown) => items,
		},
	} as unknown as IExecuteFunctions;
}

describe('execute', () => {
	it('sends a required list left empty as an empty array', async () => {
		const sent: Array<{ method: string; url: string; body: unknown }> = [];
		const context = stubContext(
			{
				resource: 'unibox',
				operation: 'setThreadLabels',
				thread_id: 't-1',
				category_ids: '',
				filters: {},
			},
			sent,
		);
		await new Warmbly().execute.call(context);
		expect(sent).toHaveLength(1);
		expect(sent[0].method).toBe('PUT');
		expect(sent[0].url).toBe('https://warmbly.test/v1/unibox/thread/labels');
		expect(sent[0].body).toEqual({ thread_id: 't-1', category_ids: [] });
	});
});
