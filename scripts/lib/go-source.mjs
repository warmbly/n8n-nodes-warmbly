/**
 * Minimal Go source readers for the Warmbly backend.
 *
 * These are deliberately syntactic (regex over source text, no type checking):
 * the backend follows a very regular shape — gin route tables, `func (h
 * *Handler) Name(c *gin.Context)` handlers, and request structs with json tags —
 * so a parser that understands only that shape stays short and predictable.
 * Anything it cannot resolve is reported, never guessed.
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

/** Every .go file under `dir`, recursively, excluding tests. */
export function goFiles(dir, { includeTests = false } = {}) {
	const out = [];
	const walk = (d) => {
		for (const entry of readdirSync(d)) {
			const p = join(d, entry);
			if (statSync(p).isDirectory()) {
				walk(p);
				continue;
			}
			if (!entry.endsWith('.go')) continue;
			if (!includeTests && entry.endsWith('_test.go')) continue;
			out.push(p);
		}
	};
	walk(dir);
	return out;
}

/** The `//` comment block immediately above `lineIndex` (0-based), as prose. */
export function docAbove(lines, lineIndex) {
	const collected = [];
	for (let i = lineIndex - 1; i >= 0; i--) {
		const line = lines[i].trim();
		if (line.startsWith('//')) {
			collected.unshift(line.replace(/^\/\/\s?/, ''));
			continue;
		}
		break;
	}
	return collected.join(' ').trim();
}

/**
 * Index every `func (h *Handler) Name(c *gin.Context …)` in a package
 * directory, including the one-line forms that delegate to a shared helper
 * (`func (h *Handler) StartWarmup(c *gin.Context) { h.warmupLifecycle(c, "start") }`).
 * Returns name -> { file, doc, body }.
 */
export function indexHandlers(dirs) {
	const handlers = new Map();
	for (const dir of dirs) {
		for (const file of goFiles(dir)) {
			const src = readFileSync(file, 'utf8');
			const lines = src.split('\n');
			const re = /^func \(h \*Handler\) (\w+)\(c \*gin\.Context[^)]*\)[^{]*\{(.*)$/;
			// A handler factory takes route-time arguments and returns the
			// handler (`h.SocialAccountAction("pause")`); its body holds the
			// returned closure, which is what reads the request.
			const factory = /^func \(h \*Handler\) (\w+)\([^)]*\) gin\.HandlerFunc \{(.*)$/;
			for (let i = 0; i < lines.length; i++) {
				const m = re.exec(lines[i]) ?? factory.exec(lines[i]);
				if (!m) continue;
				const oneLiner = m[2].trim().endsWith('}');
				handlers.set(m[1], {
					file,
					doc: docAbove(lines, i),
					body: oneLiner ? lines[i] : bodyFrom(lines, i),
				});
			}
		}
	}
	return handlers;
}

/** The brace-balanced body of the function whose header sits at `start`. */
function bodyFrom(lines, start) {
	const out = [];
	let depth = 0;
	for (let i = start; i < lines.length; i++) {
		const line = lines[i];
		out.push(line);
		for (const ch of stripStringsAndComments(line)) {
			if (ch === '{') depth++;
			else if (ch === '}') depth--;
		}
		if (i > start && depth <= 0) break;
	}
	return out.join('\n');
}

/** Blank out string literals and line comments so brace counting stays honest. */
function stripStringsAndComments(line) {
	let out = '';
	let inString = false;
	let quote = '';
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (inString) {
			if (ch === '\\') {
				i++;
				continue;
			}
			if (ch === quote) inString = false;
			continue;
		}
		if (ch === '"' || ch === '`' || ch === "'") {
			inString = true;
			quote = ch;
			continue;
		}
		if (ch === '/' && line[i + 1] === '/') break;
		out += ch;
	}
	return out;
}

/**
 * Index every named struct in the given directories: name -> field list.
 * Fields carry their json name, Go type, whether binding marks them required,
 * and the doc comment above (or trailing comment beside) the field.
 */
export function indexStructs(dirs) {
	const structs = new Map();
	// `type AccountPatch = graphkit.SocialAccountPatch` names another struct;
	// resolved once every declaration is in.
	const aliases = [];
	for (const dir of dirs) {
		for (const file of goFiles(dir)) {
			const lines = readFileSync(file, 'utf8').split('\n');
			for (let i = 0; i < lines.length; i++) {
				const alias = /^type (\w+) = ((?:\w+\.)?\w+)$/.exec(lines[i]);
				if (alias) {
					aliases.push({ name: alias[1], target: alias[2], pkg: pkgOf(file) });
					continue;
				}
				const m = /^type (\w+) struct \{$/.exec(lines[i]);
				if (!m) continue;
				const name = m[1];
				const fields = [];
				let j = i + 1;
				for (; j < lines.length && !/^\}/.test(lines[j]); j++) {
					// A field whose type is an inline struct spans several lines
					// and carries its json tag on the closing brace. It is one
					// object-valued field, not a run of top-level ones.
					const nested = /^\t(\w+)\s+\*?(?:\[\])?struct \{$/.exec(lines[j]);
					if (nested) {
						const close = findNestedClose(lines, j);
						const tag = /`([^`]*)`/.exec(lines[close] ?? '');
						const json = tag ? /json:"([^"]*)"/.exec(tag[1]) : null;
						if (json) {
							const [jsonName, ...opts] = json[1].split(',');
							if (jsonName && jsonName !== '-') {
								fields.push({
									goName: nested[1],
									goType: lines[j].includes('[]struct')
										? '[]struct'
										: 'struct',
									name: jsonName,
									omitempty: opts.includes('omitempty'),
									required: false,
									binding: '',
									description: docAbove(lines, j),
								});
							}
						}
						j = close;
						continue;
					}
					const field = parseStructField(lines, j);
					if (field) fields.push(field);
				}
				// A later package can redeclare a name; first definition wins and
				// the collision is visible to the caller.
				const decl = { name, file, fields, members: memberTypes(lines, i), pkg: pkgOf(file) };
				if (!structs.has(name)) structs.set(name, decl);
				// Two packages can each declare `Settings`; `pkg.Name` tells them apart.
				const qualified = `${decl.pkg}.${name}`;
				if (!structs.has(qualified)) structs.set(qualified, decl);
			}
		}
	}
	for (const { name, target, pkg } of aliases) {
		const decl = target.includes('.')
			? (structs.get(target) ?? structs.get(stripPkg(target)))
			: (structs.get(`${pkg}.${target}`) ?? structs.get(target));
		if (!decl) continue;
		if (!structs.has(name)) structs.set(name, decl);
		if (!structs.has(`${pkg}.${name}`)) structs.set(`${pkg}.${name}`, decl);
	}
	return structs;
}

/**
 * Go field name -> type for every field of the struct opened at `start`,
 * tagged or not, including `A, B uuid.UUID` lists. An internal struct with no
 * json tags still tells what a bind into one of its fields decodes.
 */
function memberTypes(lines, start) {
	const members = new Map();
	for (let i = start + 1; i < lines.length && !/^\}/.test(lines[i]); i++) {
		const m = /^\t(\w+(?:, \w+)*)\s+([^\s`/][^\s`]*)/.exec(lines[i]);
		if (m) for (const name of m[1].split(', ')) members.set(name, m[2]);
	}
	return members;
}

function pkgOf(file) {
	const parts = file.split('/');
	return parts[parts.length - 2];
}

/** The line closing the inline struct opened at `open`. */
function findNestedClose(lines, open) {
	let depth = 0;
	for (let i = open; i < lines.length; i++) {
		depth += (stripStringsAndComments(lines[i]).match(/\{/g) || []).length;
		depth -= (stripStringsAndComments(lines[i]).match(/\}/g) || []).length;
		if (i > open && depth <= 0) return i;
	}
	return open;
}

// The type is everything between the field name and its tag: `[]string`,
// `map[string]any`, `*models.Thing`, `json.RawMessage`.
const FIELD_RE = /^\t(\w+)\s+([^\s`][^`]*?)\s+`([^`]*)`(?:\s*\/\/\s?(.*))?$/;
const EMBED_RE = /^\t((?:[a-z]\w*\.)?[A-Z]\w*)(?:\s+`([^`]*)`)?\s*$/;

function parseStructField(lines, i) {
	const line = lines[i];
	const m = FIELD_RE.exec(line);
	if (m) {
		const [, goName, goType, tag, trailing] = m;
		// Query structs bound with ShouldBindQuery name their parameters with a
		// `form` tag and often carry no json tag at all.
		const json = /json:"([^"]*)"/.exec(tag) ?? /form:"([^"]*)"/.exec(tag);
		if (!json) return null;
		const [jsonName, ...tagOpts] = json[1].split(',');
		if (jsonName === '-' || jsonName === '') return null;
		const binding = /binding:"([^"]*)"/.exec(tag);
		return {
			goName,
			goType,
			name: jsonName,
			omitempty: tagOpts.includes('omitempty'),
			required: !!binding && binding[1].split(',').includes('required'),
			binding: binding ? binding[1] : '',
			description: (trailing || docAbove(lines, i) || '').trim(),
		};
	}
	const e = EMBED_RE.exec(line);
	if (e) {
		// An embedded type carrying a json tag is a named object field, not a
		// promotion of the embedded type's own fields.
		const json = e[2] ? /json:"([^"]*)"/.exec(e[2]) : null;
		if (json) {
			const [jsonName, ...opts] = json[1].split(',');
			if (!jsonName || jsonName === '-') return null;
			return {
				goName: e[1],
				goType: e[1],
				name: jsonName,
				omitempty: opts.includes('omitempty'),
				required: false,
				binding: '',
				description: docAbove(lines, i),
			};
		}
		return { embed: e[1] };
	}
	return null;
}

/**
 * The Handler's service fields: `CampaignService campaign.CampaignService`
 * becomes `CampaignService -> { pkg: 'campaign', type: 'CampaignService' }`.
 * A handler reaches its data through these, so they are the first hop when
 * asking what an operation actually returns.
 */
export function indexHandlerServices(handlerDir) {
	const fields = new Map();
	for (const file of goFiles(handlerDir)) {
		const lines = readFileSync(file, 'utf8').split('\n');
		const start = lines.findIndex((l) => /^type Handler struct \{$/.test(l));
		if (start < 0) continue;
		for (let i = start + 1; i < lines.length && !/^\}/.test(lines[i]); i++) {
			const m = /^\t(\w+)\s+\*?(\w+)\.(\w+)\s*$/.exec(lines[i]);
			if (m) fields.set(m[1], { pkg: m[2], type: m[3] });
		}
	}
	return fields;
}

/**
 * Every interface method in the app packages, keyed `pkg.Interface.Method`,
 * with the type it returns first. Enough to answer "does this operation hand
 * back a list envelope?" without a type checker.
 */
export function indexInterfaceMethods(appDir) {
	const methods = new Map();
	for (const file of goFiles(appDir)) {
		const lines = readFileSync(file, 'utf8').split('\n');
		const pkg = pkgOf(file);
		let current = null;
		for (let i = 0; i < lines.length; i++) {
			const open = /^type (\w+) interface \{$/.exec(lines[i]);
			if (open) {
				current = open[1];
				continue;
			}
			if (current && /^\}/.test(lines[i])) {
				current = null;
				continue;
			}
			if (!current) continue;
			const head = /^\t(\w+)\(/.exec(lines[i]);
			if (!head) continue;
			// A signature may wrap over several lines; join it back up before
			// reading off the first return type.
			let decl = lines[i].trim();
			let depth = balance(decl);
			for (let j = i + 1; depth > 0 && j < lines.length; j++) {
				decl += ' ' + lines[j].trim();
				depth += balance(lines[j]);
				i = j;
			}
			const ret = /\)\s*\(?\s*([^,()]+)/.exec(decl.slice(decl.indexOf('(')));
			if (ret) methods.set(`${pkg}.${current}.${head[1]}`, ret[1].trim());
		}
	}
	return methods;
}

/** Net parenthesis depth a line contributes, ignoring strings and comments. */
function balance(line) {
	const bare = stripStringsAndComments(line);
	return (bare.match(/\(/g) || []).length - (bare.match(/\)/g) || []).length;
}

/**
 * String enums: `type SuppressionKind string` plus a const block naming its
 * values. Gives a parameter a real dropdown instead of a free-text box.
 */
export function indexEnums(dirs) {
	const enums = new Map();
	for (const dir of dirs) {
		for (const file of goFiles(dir)) {
			const src = readFileSync(file, 'utf8');
			const stringTypes = new Set(
				[...src.matchAll(/^type (\w+) string$/gm)].map((m) => m[1]),
			);
			if (stringTypes.size === 0) continue;
			for (const m of src.matchAll(/^\t\w+\s+(\w+)\s*=\s*"([^"]*)"$/gm)) {
				const [, type, value] = m;
				if (!stringTypes.has(type)) continue;
				if (!enums.has(type)) enums.set(type, []);
				const values = enums.get(type);
				if (!values.includes(value)) values.push(value);
			}
		}
	}
	return enums;
}

/**
 * Every `type X string` alias declared under `dirs`, whether or not a const
 * block enumerates it. An alias whose values are registered at runtime (an
 * outreach tool's ProviderID, say) is still a plain string on the wire.
 */
export function indexStringTypes(dirs) {
	const names = new Set();
	for (const dir of dirs) {
		for (const file of goFiles(dir)) {
			const src = readFileSync(file, 'utf8');
			for (const m of src.matchAll(/^type (\w+) string$/gm)) names.add(m[1]);
		}
	}
	return names;
}

/**
 * A query read wrapped in a type conversion, `models.Range(c.Query("range"))`,
 * as a map of query name to the Go type it is converted to.
 */
export function typedQueryReads(body) {
	const out = new Map();
	for (const m of body.matchAll(
		/(?:\b(\w+)\.)?\b(\w+)\(\s*c\.(?:Query|DefaultQuery)\("([^"]+)"/g,
	)) {
		const [, , type, name] = m;
		if (!out.has(name)) out.set(name, type);
	}
	return out;
}

/** Resolve embedded structs so a caller sees one flat field list. */
export function flattenStruct(structs, name, seen = new Set()) {
	const decl = structs.get(name.replace(/^\*/, '')) ?? structs.get(stripPkg(name));
	if (!decl || seen.has(decl)) return [];
	seen.add(decl);
	const out = [];
	for (const field of decl.fields) {
		if (field.embed) {
			out.push(...flattenStruct(structs, field.embed, seen));
			continue;
		}
		out.push(field);
	}
	return out;
}

export function stripPkg(name) {
	return name.replace(/^\*/, '').replace(/^\w+\./, '');
}

/** Net count of opened parentheses on a line, ignoring string literals and comments. */
export function parenDepth(line) {
	let depth = 0;
	let quote = '';
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (quote) {
			if (ch === '\\' && quote !== '`') i++;
			else if (ch === quote) quote = '';
			continue;
		}
		if (ch === '"' || ch === '`' || ch === "'") quote = ch;
		else if (ch === '/' && line[i + 1] === '/') break;
		else if (ch === '(') depth++;
		else if (ch === ')') depth--;
	}
	return depth;
}

/**
 * The variable a handler decodes its raw body into, when it reads the bytes
 * itself (`raw, err := c.GetRawData()` or `io.ReadAll(c.Request.Body)`) and
 * then `json.Unmarshal(raw, &in)`, usually to tell an explicit `null` from an
 * absent key or to inspect the raw keys too. Decodes into a map (a presence
 * probe) are skipped. Returns null when there is none.
 */
export function rawBodyTarget(body) {
	const read = /(\w+),\s*\w+\s*:?=\s*(?:c\.GetRawData\(\)|io\.ReadAll\(c\.Request\.Body\))/.exec(body);
	if (!read) return null;
	const decodes = body.matchAll(new RegExp(`json\\.Unmarshal\\(\\s*${read[1]}\\s*,\\s*&(\\w+)\\)`, 'g'));
	for (const [, target] of decodes) {
		const decl = new RegExp(`var ${target} (\\S+)`).exec(body);
		if (decl && !decl[1].startsWith('map[')) return target;
	}
	return null;
}

/**
 * The middleware each route group installs, read from its `.Use(...)` call
 * (possibly wrapped over several lines): group variable -> call text.
 */
export function groupMiddleware(lines) {
	const groups = new Map();
	for (let i = 0; i < lines.length; i++) {
		const use = /^\s*(\w+)\.Use\((.*)$/.exec(lines[i]);
		if (!use) continue;
		let text = use[2];
		let open = parenDepth(lines[i]);
		for (let j = i + 1; open > 0 && j < lines.length; j++) {
			text += ' ' + lines[j];
			open += parenDepth(lines[j]);
		}
		groups.set(use[1], `${groups.get(use[1]) ?? ''} ${text}`.trim());
	}
	return groups;
}

/** The group variables whose middleware includes `name(`. */
export function groupsUsing(middleware, name) {
	const re = new RegExp(`\\b${name}\\(`);
	return new Set([...middleware].filter(([, text]) => re.test(text)).map(([group]) => group));
}

/**
 * The first JSON body binding in a handler: `[call, variable]`, or null.
 * Covers the one-argument binders (`c.ShouldBindJSON(&in)`) and the ones that
 * take a binding too (`c.ShouldBindBodyWith(&req, binding.JSON)`, used when the
 * body is read twice), and the strict decoder that rejects unknown fields
 * (`errx.DecodeStrictJSON(c.Request.Body, &req, "hint")`), and the plain
 * decoder an optional body is read with
 * (`json.NewDecoder(c.Request.Body).Decode(&req)`). The variable may be a field
 * of a local struct (`c.ShouldBindJSON(&change.Input)`), returned as written.
 */
export function bodyBindCall(body) {
	const m = /(?:ShouldBindJSON|BindJSON|ShouldBindBodyWith|ShouldBindWith|ShouldBind)\(&(\w+(?:\.\w+)?)\s*(?:\)|,[^)]*\))/.exec(body);
	if (m) return [m[0], m[1]];
	// A strict decoder that rejects unknown fields still binds a typed body:
	// `errx.DecodeStrictJSON(c.Request.Body, &req, "hint")`.
	const strict = /DecodeStrictJSON\(\s*c\.Request\.Body\s*,\s*&(\w+)\s*,/.exec(body);
	if (strict) return [strict[0], strict[1]];
	const plain = /json\.NewDecoder\(\s*c\.Request\.Body\s*\)\.Decode\(&(\w+(?:\.\w+)?)\)/.exec(body);
	return plain ? [plain[0], plain[1]] : null;
}

/**
 * The fields of an inline request struct (`var req struct { … }`), read from
 * the text between its braces. An embedded type is returned as `{ embed }`.
 */
export function anonymousFields(block) {
	const fields = [];
	for (const line of block.split('\n')) {
		const embed = /^\s*\*?((?:[a-z]\w*\.)?[A-Z]\w*)\s*$/.exec(line);
		if (embed) {
			fields.push({ embed: embed[1] });
			continue;
		}
		const m = /^\s*(\w+)\s+([\w\.\*\[\]]+)\s+`([^`]*)`(?:\s*\/\/\s?(.*))?/.exec(line);
		if (!m) continue;
		const [, goName, goType, tag, trailing] = m;
		const json = /json:"([^"]*)"/.exec(tag);
		if (!json) continue;
		const [name, ...opts] = json[1].split(',');
		if (!name || name === '-') continue;
		const binding = /binding:"([^"]*)"/.exec(tag);
		fields.push({
			goName,
			goType,
			name,
			omitempty: opts.includes('omitempty'),
			required: !!binding && binding[1].split(',').includes('required'),
			binding: binding ? binding[1] : '',
			description: (trailing || '').trim(),
		});
	}
	return fields;
}

/**
 * An OpenAPI object schema's properties and required names, with `allOf` parts
 * merged in: a body that extends another schema declares neither on its own.
 * `deref` follows a `$ref`.
 */
export function schemaShape(schema, deref) {
	const cur = deref(schema);
	const properties = {};
	const required = new Set();
	for (const part of [...(cur.allOf ?? []).map((p) => schemaShape(p, deref)), cur]) {
		Object.assign(properties, part.properties ?? {});
		for (const name of part.required ?? []) required.add(name);
	}
	return { properties, required: [...required] };
}

/**
 * Permission names a route registration takes through local middleware
 * variables (`read := m.RequireAccess(..., models.APIPermReadSocial)` then
 * `g.GET("/status", read, h.X)`). `locals` maps variable -> permission names;
 * returns the permissions of every local the registration text names.
 */
export function localMiddlewarePerms(rest, locals) {
	const out = [];
	for (const m of rest.matchAll(/(?<![.\w])(\w+)(?=\s*[,)])/g)) {
		for (const perm of locals.get(m[1]) ?? []) if (!out.includes(perm)) out.push(perm);
	}
	return out;
}

/**
 * `name := m.RequireAccess(..., models.APIPermX)` on one line, or a slice of
 * middleware (`name := []gin.HandlerFunc{m.RequireOrganization(),
 * m.RequireAccess(..., models.APIPermX)}`) spread into registrations with
 * `append(name, h.X)...`: [name, perms] or null.
 */
export function middlewareLocal(line) {
	const m =
		/^\s*(\w+)\s*:=\s*m\.\w+\((.*)\)\s*$/.exec(line) ??
		/^\s*(\w+)\s*:=\s*\[\]gin\.HandlerFunc\{(.*)\}\s*$/.exec(line);
	if (!m) return null;
	const perms = [...m[2].matchAll(/models\.(APIPerm\w+)/g)].map((p) => p[1]);
	return perms.length ? [m[1], perms] : null;
}

/**
 * Calls a handler makes to package helpers that read the request on its
 * behalf with an argument of its own, rewritten as the direct reads they stand
 * for, so the usual readers see them:
 *
 * - a binder `bindSocial(c *gin.Context, v any)` that decodes the body into
 *   its parameter turns `bindSocial(c, &in)` into `ShouldBindJSON(&in)`;
 * - a query reader `socialQueryID(c *gin.Context, name string)` that reads
 *   `c.Query(name)` turns `socialQueryID(c, "account_id")` into
 *   `c.Query("account_id")`.
 *
 * `helpers` maps helper name -> its source text. Returns the extra lines.
 */
export function helperArgumentReads(body, helpers) {
	const extra = [];
	for (const [name, src] of helpers) {
		const sig = new RegExp(`^func ${name}\\(\\w+ \\*?gin\\.Context,\\s*(\\w+) (any|interface\\{\\}|string)\\b`).exec(src);
		if (!sig) continue;
		const [, param, kind] = sig;
		if (kind === 'string') {
			const reads = [...src.matchAll(new RegExp(`c\\.(Query|DefaultQuery|GetQuery|QueryArray)\\(${param}\\b`, 'g'))].map((m) => m[1]);
			if (!reads.length) continue;
			for (const call of body.matchAll(new RegExp(`\\b${name}\\(c,\\s*"([^"]+)"`, 'g'))) {
				for (const read of new Set(reads)) extra.push(`c.${read}("${call[1]}")`);
			}
			continue;
		}
		const decodes = new RegExp(
			`(?:ShouldBindJSON|BindJSON|ShouldBind|Decode)\\(${param}\\)|json\\.Unmarshal\\([^,]+,\\s*${param}\\)`,
		).test(src);
		if (!decodes) continue;
		for (const call of body.matchAll(new RegExp(`\\b${name}\\(c,\\s*&(\\w+)\\)`, 'g'))) {
			extra.push(`ShouldBindJSON(&${call[1]})`);
		}
	}
	return extra;
}

/**
 * Query parameters a handler reads in a loop over a literal table of names:
 *
 *   for _, f := range []struct {
 *       name string
 *       dst  **uuid.UUID
 *   }{{"campaign_id", &params.CampaignID}, {"contact_id", &params.ContactID}} {
 *       raw := strings.TrimSpace(c.Query(f.name))
 *
 * The read names a struct field, not a string, so the usual `c.Query("…")`
 * readers miss it. Returns the names from the table's first column.
 */
export function loopQueryNames(body) {
	const out = [];
	const loops = body.matchAll(/for _, (\w+) := range \[\]struct \{[\s\S]*?\n\s*\}\{([\s\S]*?)\} \{\n/g);
	for (const [, variable, table] of loops) {
		if (!new RegExp(`c\\.(?:Query|DefaultQuery|GetQuery)\\(${variable}\\.\\w+[,)]`).test(body)) continue;
		for (const [, name] of table.matchAll(/\{"([^"]+)"/g)) if (!out.includes(name)) out.push(name);
	}
	return out;
}
