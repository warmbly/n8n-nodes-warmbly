/**
 * The Go-source extractor in scripts/lib reads handler and struct patterns.
 * These cover the shapes that once slipped through: wrapped route
 * registrations, embedded structs from another package, and two packages that
 * each declare a struct of the same name. The scripts are ES modules, so each
 * case runs in a child Node process against a throwaway Go tree.
 */
import { execFileSync } from 'child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const LIB = join(__dirname, '..', '..', 'scripts', 'lib', 'go-source.mjs');

function run(script: string): unknown {
	const out = execFileSync('node', ['--input-type=module', '-e', script], {
		encoding: 'utf8',
	});
	return JSON.parse(out);
}

function goTree(files: Record<string, string>): string {
	const root = mkdtempSync(join(tmpdir(), 'warmbly-go-'));
	for (const [name, source] of Object.entries(files)) {
		const path = join(root, name);
		mkdirSync(join(path, '..'), { recursive: true });
		writeFileSync(path, source);
	}
	return root;
}

describe('go-source extractor', () => {
	it('counts parentheses across a wrapped route registration', () => {
		const result = run(`
			import { parenDepth } from ${JSON.stringify(LIB)};
			console.log(JSON.stringify([
				parenDepth('g.GET("/lookup", m.Require(a),'),
				parenDepth('  m.Other("x)", b), h.Handler)'),
				parenDepth('g.GET("/a", h.A) // trailing )'),
			]));
		`);
		expect(result).toEqual([1, -1, 0]);
	});

	it('flattens an embedded struct from another package', () => {
		const root = goTree({
			'models/sel.go': 'package models\n\ntype Selection struct {\n\tAll bool `json:"all"`\n}\n',
			'handler/h.go':
				'package handler\n\ntype bulkPatch struct {\n\tmodels.Selection\n\tNotes string `json:"notes"`\n}\n',
		});
		const result = run(`
			import { indexStructs, flattenStruct } from ${JSON.stringify(LIB)};
			const s = indexStructs([${JSON.stringify(root)}]);
			console.log(JSON.stringify(flattenStruct(s, 'bulkPatch').map((f) => f.name)));
		`);
		expect(result).toEqual(['all', 'notes']);
	});

	it('tells apart same-named structs in different packages', () => {
		const root = goTree({
			'a/s.go': 'package a\n\ntype Settings struct {\n}\n',
			'b/s.go': 'package b\n\ntype Settings struct {\n\tEnabled bool `json:"enabled"`\n}\n',
		});
		const result = run(`
			import { indexStructs, flattenStruct } from ${JSON.stringify(LIB)};
			const s = indexStructs([${JSON.stringify(root)}]);
			console.log(JSON.stringify(flattenStruct(s, 'b.Settings').map((f) => f.name)));
		`);
		expect(result).toEqual(['enabled']);
	});

	it('reads the Go type a query value is converted to', () => {
		const result = run(`
			import { typedQueryReads } from ${JSON.stringify(LIB)};
			const body = [
				'out, err := svc.Preview(ctx, id, models.ClientReportRange(c.Query("range")))',
				'cat := AdvisorCategory(c.DefaultQuery("category", "all"))',
				'q := strings.TrimSpace(c.Query("q"))',
				'plain := c.Query("cursor")',
			].join('\\n');
			console.log(JSON.stringify([...typedQueryReads(body)]));
		`);
		expect(result).toEqual([
			['range', 'ClientReportRange'],
			['category', 'AdvisorCategory'],
			['q', 'TrimSpace'],
		]);
	});

	it('indexes string aliases that have no const block', () => {
		const root = goTree({
			'pkg/source/source.go': 'package source\n\ntype ProviderID string\n\ntype Config struct {\n}\n',
			'pkg/tool/tool.go': 'package tool\n\nconst ID source.ProviderID = "tool"\n',
		});
		const result = run(`
			import { indexStringTypes } from ${JSON.stringify(LIB)};
			console.log(JSON.stringify([...indexStringTypes([${JSON.stringify(root)}])]));
		`);
		expect(result).toEqual(['ProviderID']);
	});
	it('follows a raw body read into the struct it is decoded into', () => {
		const result = run(`
			import { rawBodyTarget } from ${JSON.stringify(LIB)};
			const update = [
				'raw, err := c.GetRawData()',
				'var in apollo.SourceInput',
				'if err := json.Unmarshal(raw, &in); err != nil {',
				'var probe map[string]json.RawMessage',
				'if json.Unmarshal(raw, &probe) == nil {',
			].join('\\n');
			const probeFirst = [
				'body, _ := c.GetRawData()',
				'var probe map[string]any',
				'_ = json.Unmarshal(body, &probe)',
				'var req models.Patch',
				'_ = json.Unmarshal(body, &req)',
			].join('\\n');
			console.log(JSON.stringify([
				rawBodyTarget(update),
				rawBodyTarget(probeFirst),
				rawBodyTarget('var in models.X\\nc.ShouldBindJSON(&in)'),
			]));
		`);
		expect(result).toEqual(['in', 'req', null]);
	});
	it('reads group middleware across a wrapped Use call', () => {
		const result = run(`
			import { groupMiddleware, groupsUsing } from ${JSON.stringify(LIB)};
			const lines = [
				'protected := base.Group("")',
				'protected.Use(m.CombinedAuthMiddleware(), m.IdempotencyMiddleware())',
				'secrets := base.Group("/store")',
				'secrets.Use(m.CombinedAuthMiddleware(), m.ResourceScopeGate(),',
				'	m.RequireOrganization(), m.RateLimitMiddleware(models.RateLimitWrite))',
				'jwtOnly := base.Group("")',
				'jwtOnly.Use(m.AuthMiddleware())',
			];
			const mw = groupMiddleware(lines);
			console.log(JSON.stringify([
				[...groupsUsing(mw, 'CombinedAuthMiddleware')],
				[...groupsUsing(mw, 'IdempotencyMiddleware')],
			]));
		`);
		expect(result).toEqual([['protected', 'secrets'], ['protected']]);
	});
	it('finds a body bound with a binding argument or a strict decoder', () => {
		const result = run(`
			import { bodyBindCall } from ${JSON.stringify(LIB)};
			console.log(JSON.stringify([
				bodyBindCall('if err := c.ShouldBindJSON(&in); err != nil {'),
				bodyBindCall('if err := c.ShouldBindBodyWith(&req, binding.JSON); err != nil {'),
				bodyBindCall('_ = c.ShouldBindQuery(&q)'),
				bodyBindCall('if err := errx.DecodeStrictJSON(c.Request.Body, &req, "Only thread_id is accepted."); err != nil {'),
				bodyBindCall('if err := errx.DecodeStrictJSON(bytes.NewReader(raw), &out, "hint"); err != nil {'),
			]));
		`);
		expect(result).toEqual([
			['ShouldBindJSON(&in)', 'in'],
			['ShouldBindBodyWith(&req, binding.JSON)', 'req'],
			null,
			['DecodeStrictJSON(c.Request.Body, &req,', 'req'],
			null,
		]);
	});

	it('reads query parameters named in a loop table', () => {
		const handler = [
			'\tfor _, f := range []struct {',
			'\t\tname string',
			'\t\tdst  **uuid.UUID',
			'\t}{{"campaign_id", &params.CampaignID}, {"contact_id", &params.ContactID}} {',
			'\t\traw := strings.TrimSpace(c.Query(f.name))',
			'\t}',
		].join('\n');
		const unrelated = [
			'\tfor _, r := range []struct {',
			'\t\tlabel string',
			'\t}{{"not_a_query"}} {',
			'\t\tlog.Println(r.label)',
			'\t}',
		].join('\n');
		const result = run(`
			import { loopQueryNames } from ${JSON.stringify(LIB)};
			console.log(JSON.stringify([
				loopQueryNames(${JSON.stringify(handler)}),
				loopQueryNames(${JSON.stringify(unrelated)}),
			]));
		`);
		expect(result).toEqual([['campaign_id', 'contact_id'], []]);
	});

	it('indexes a handler factory that returns the handler', () => {
		const root = goTree({
			'handler/h.go': [
				'package handler',
				'',
				'// SocialAccountAction is POST /v1/social/accounts/:id/{pause,resume}.',
				'func (h *Handler) SocialAccountAction(action string) gin.HandlerFunc {',
				'\treturn func(c *gin.Context) {',
				'\t\tc.JSON(200, c.Param("id"))',
				'\t}',
				'}',
				'',
			].join('\n'),
		});
		const result = run(`
			import { indexHandlers } from ${JSON.stringify(LIB)};
			const h = indexHandlers([${JSON.stringify(root)}]).get('SocialAccountAction');
			console.log(JSON.stringify([!!h, h && h.body.includes('c.Param("id")'), h && h.doc]));
		`);
		expect(result).toEqual([
			true,
			true,
			'SocialAccountAction is POST /v1/social/accounts/:id/{pause,resume}.',
		]);
	});

	it('resolves a struct alias to the struct it names in another package', () => {
		const root = goTree({
			'pkg/graphkit/t.go':
				'package graphkit\n\ntype SocialAccountPatch struct {\n\tTimezone *string `json:"timezone"`\n}\n',
			'app/social/a.go': 'package social\n\ntype AccountPatch = graphkit.SocialAccountPatch\n',
		});
		const result = run(`
			import { indexStructs, flattenStruct } from ${JSON.stringify(LIB)};
			const s = indexStructs([${JSON.stringify(root)}]);
			console.log(JSON.stringify(flattenStruct(s, 'social.AccountPatch').map((f) => f.name)));
		`);
		expect(result).toEqual(['timezone']);
	});

	it('reads permissions from middleware held in a local variable', () => {
		const result = run(`
			import { localMiddlewarePerms, middlewareLocal } from ${JSON.stringify(LIB)};
			const locals = new Map();
			for (const line of [
				'\\t\\tread := m.RequireAccess(models.PermManageEmails, models.APIPermReadSocial)',
				'\\t\\tmanage := m.RequireAccess(models.PermManageEmails, models.APIPermManageSocial)',
				'\\t\\tlimit := 10',
			]) {
				const local = middlewareLocal(line);
				if (local) locals.set(local[0], local[1]);
			}
			console.log(JSON.stringify([
				[...locals.keys()],
				localMiddlewarePerms(', read, h.GetSocialStatus)', locals),
				localMiddlewarePerms(', manage, h.SocialAccountAction("pause"))', locals),
				localMiddlewarePerms(', h.Other)', locals),
			]));
		`);
		expect(result).toEqual([
			['read', 'manage'],
			['APIPermReadSocial'],
			['APIPermManageSocial'],
			[],
		]);
	});

	it('reads permissions from a middleware slice spread into registrations', () => {
		const result = run(`
			import { localMiddlewarePerms, middlewareLocal } from ${JSON.stringify(LIB)};
			const local = middlewareLocal(
				'\\t\\tvendorImports := []gin.HandlerFunc{m.RequireOrganization(), m.RequireAccess(models.PermManageEmails, models.APIPermWriteEmails), h.RefuseMailboxLimitedKey()}',
			);
			const locals = new Map([local]);
			console.log(JSON.stringify([
				local,
				localMiddlewarePerms(', append(vendorImports, h.ListMailboxVendors)...)', locals),
			]));
		`);
		expect(result).toEqual([
			['vendorImports', ['APIPermWriteEmails']],
			['APIPermWriteEmails'],
		]);
	});

	it('finds the typed decode after the handler reads the body with io.ReadAll', () => {
		const result = run(`
			import { rawBodyTarget } from ${JSON.stringify(LIB)};
			const vendorImport = [
				'raw, err := io.ReadAll(c.Request.Body)',
				'var req vendorconn.ImportInput',
				'if json.Unmarshal(raw, &req) != nil {',
			].join('\\n');
			const passThrough = [
				'raw, rerr := io.ReadAll(c.Request.Body)',
				'var args map[string]any',
				'_ = json.Unmarshal(raw, &args)',
			].join('\\n');
			console.log(JSON.stringify([rawBodyTarget(vendorImport), rawBodyTarget(passThrough)]));
		`);
		expect(result).toEqual(['req', null]);
	});

	it('rewrites helper calls that bind the body or read a named query value', () => {
		const result = run(`
			import { helperArgumentReads } from ${JSON.stringify(LIB)};
			const helpers = new Map([
				['bindSocial', 'func bindSocial(c *gin.Context, v any) bool {\\n\\tif err := c.ShouldBindJSON(v); err != nil {\\n\\t\\treturn false\\n\\t}\\n\\treturn true\\n}'],
				['socialQueryID', 'func socialQueryID(c *gin.Context, name string) (*uuid.UUID, bool) {\\n\\traw := strings.TrimSpace(c.Query(name))\\n}'],
				['leadsParamID', 'func leadsParamID(c *gin.Context, name string) (uuid.UUID, bool) {\\n\\treturn uuid.Parse(c.Param(name))\\n}'],
			]);
			const body = [
				'var in social.ConnectRequest',
				'if !bindSocial(c, &in) {',
				'accountID, ok := socialQueryID(c, "account_id")',
				'id, ok := leadsParamID(c, "id")',
			].join('\\n');
			console.log(JSON.stringify(helperArgumentReads(body, helpers)));
		`);
		expect(result).toEqual(['ShouldBindJSON(&in)', 'c.Query("account_id")']);
	});

	it('finds a body read with a plain decoder or bound into a struct field', () => {
		const root = goTree({
			'models/reply.go':
				'package models\n\ntype Change struct {\n\tOrgID, CampaignID uuid.UUID\n\tContactIDs        []uuid.UUID\n\tInput             ReplyInput\n\tUndoID            *uuid.UUID\n}\n',
		});
		const result = run(`
			import { bodyBindCall, indexStructs } from ${JSON.stringify(LIB)};
			const bound = (line) => bodyBindCall(line)?.[1] ?? null;
			const members = indexStructs([${JSON.stringify(root)}]).get('Change').members;
			console.log(JSON.stringify([
				bound('if err := json.NewDecoder(c.Request.Body).Decode(&req); err != nil && !errors.Is(err, io.EOF) {'),
				bound('if err := c.ShouldBindJSON(&change.Input); err != nil {'),
				bound('_ = json.NewDecoder(res.Body).Decode(&out)'),
				members.get('Input'),
				members.get('CampaignID'),
			]));
		`);
		expect(result).toEqual(['req', 'change.Input', null, 'ReplyInput', 'uuid.UUID']);
	});

	it('keeps an embedded type in an inline request struct', () => {
		const result = run(`
			import { anonymousFields } from ${JSON.stringify(LIB)};
			const block = [
				'',
				'\\t\\tmodels.ExternalReplyInput',
				'\\t\\t// The leads.',
				'\\t\\tContactIDs []string \`json:"contact_ids" binding:"required"\`',
			].join('\\n');
			console.log(JSON.stringify(anonymousFields(block).map((f) => f.embed ?? [f.name, f.required])));
		`);
		expect(result).toEqual(['models.ExternalReplyInput', ['contact_ids', true]]);
	});

	it('merges allOf parts of an OpenAPI body schema', () => {
		const result = run(`
			import { schemaShape } from ${JSON.stringify(LIB)};
			const schemas = { Options: { properties: { mapping: { type: 'array' } }, required: ['mapping'] } };
			const deref = (s) => (s.$ref ? schemas[s.$ref] : s);
			const shape = schemaShape(
				{ allOf: [{ $ref: 'Options' }, { properties: { expected_updated_at: { type: 'string' } } }] },
				deref,
			);
			console.log(JSON.stringify([Object.keys(shape.properties), shape.required]));
		`);
		expect(result).toEqual([['mapping', 'expected_updated_at'], ['mapping']]);
	});
});
