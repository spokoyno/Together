/**
 * In-memory stand-in for the Supabase client, used only by the local demo mode
 * (NEXT_PUBLIC_TOGETHER_DEMO=1 without real Supabase keys). It covers the subset of
 * PostgREST the app uses: column lists, nested embeds, !inner, filters, ordering,
 * counts and writes. Data lives in process memory and resets on restart.
 */
import { DEMO_SCHEMA } from "@/lib/demo/schema";
import { DEMO_USER_ID, createDemoSeed, demoMediaUrl } from "@/lib/demo/seed";

type Row = Record<string, unknown>;
type Result = { data: unknown; error: { message: string; code?: string } | null; count?: number | null };

type DemoGlobal = typeof globalThis & { __togetherDemoDb?: Record<string, Row[]> };

function db(): Record<string, Row[]> {
  const g = globalThis as DemoGlobal;
  if (!g.__togetherDemoDb) {
    g.__togetherDemoDb = createDemoSeed();
  }
  return g.__togetherDemoDb;
}

function table(name: string): Row[] {
  const store = db();
  store[name] ??= [];
  return store[name];
}

function uuid() {
  return crypto.randomUUID();
}

// ---------------------------------------------------------------- select parsing

type SelectNode = {
  name: string;
  alias: string;
  inner: boolean;
  columns: SelectNode[] | null; // null => plain column
};

function splitTopLevel(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of input) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseSelect(input: string): SelectNode[] {
  return splitTopLevel(input.replace(/\s+/g, " ")).map((part) => {
    const open = part.indexOf("(");
    const head = open === -1 ? part : part.slice(0, open);
    const [maybeAlias, maybeName] = head.includes(":") ? head.split(":") : [null, head];
    const rawName = (maybeName ?? head).trim();
    const inner = rawName.includes("!inner");
    const name = rawName.split("!")[0].trim();
    const alias = (maybeAlias ?? name).trim();
    if (open === -1) {
      return { name, alias, inner: false, columns: null };
    }
    return { name, alias, inner, columns: parseSelect(part.slice(open + 1, part.lastIndexOf(")"))) };
  });
}

/** Resolve an embed: to-one when `parent` has a FK to `child`, else one-to-many. */
function resolveEmbed(parentTable: string, parentRow: Row, child: string): Row | Row[] | null {
  const parentCols = DEMO_SCHEMA[parentTable] ?? {};
  const toOne = Object.entries(parentCols).find(([, col]) => col.ref === child);
  if (toOne) {
    const fk = parentRow[toOne[0]];
    return table(child).find((row) => row.id === fk) ?? null;
  }
  const childCols = DEMO_SCHEMA[child] ?? {};
  const back = Object.entries(childCols).find(([, col]) => col.ref === parentTable);
  if (back) {
    return table(child).filter((row) => row[back[0]] === parentRow.id);
  }
  return null;
}

function project(tableName: string, row: Row, nodes: SelectNode[]): Row | null {
  const out: Row = {};
  for (const node of nodes) {
    if (node.columns === null) {
      if (node.name === "*") {
        Object.assign(out, row);
      } else {
        out[node.alias] = row[node.name] ?? null;
      }
      continue;
    }
    const columns = node.columns;
    const embedded = resolveEmbed(tableName, row, node.name);
    if (Array.isArray(embedded)) {
      const projected = embedded
        .map((child) => project(node.name, child, columns))
        .filter((child): child is Row => child !== null);
      if (node.inner && projected.length === 0) return null;
      out[node.alias] = projected;
    } else if (embedded) {
      const projected = project(node.name, embedded, node.columns);
      if (node.inner && !projected) return null;
      out[node.alias] = projected;
    } else {
      if (node.inner) return null;
      out[node.alias] = null;
    }
  }
  return out;
}

// ---------------------------------------------------------------- filters

type Predicate = (row: Row) => boolean;

function readPath(row: Row, path: string): unknown {
  if (!path.includes(".")) return row[path];
  const [embed, column] = path.split(".");
  const value = row[embed];
  if (Array.isArray(value)) return value.map((item) => (item as Row)?.[column]);
  return (value as Row | null)?.[column];
}

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  return String(a) < String(b) ? -1 : 1;
}

function matchesOp(value: unknown, op: string, target: unknown): boolean {
  const test = (v: unknown) => {
    switch (op) {
      case "eq":
        return String(v) === String(target);
      case "neq":
        return String(v) !== String(target);
      case "gt":
        return v !== null && v !== undefined && compare(v, target) > 0;
      case "gte":
        return v !== null && v !== undefined && compare(v, target) >= 0;
      case "lt":
        return v !== null && v !== undefined && compare(v, target) < 0;
      case "lte":
        return v !== null && v !== undefined && compare(v, target) <= 0;
      case "is":
        return target === null || target === "null" ? v === null || v === undefined : v === target;
      case "in":
        return (target as unknown[]).map(String).includes(String(v));
      case "ilike": {
        const pattern = String(target).toLowerCase().replace(/%/g, ".*");
        return new RegExp(`^${pattern}$`).test(String(v ?? "").toLowerCase());
      }
      default:
        return true;
    }
  };
  return Array.isArray(value) && op !== "is" ? value.some(test) : test(value);
}

function parseOrExpression(expr: string): Predicate {
  const parts = splitTopLevel(expr);
  const predicates = parts.map((part): Predicate => {
    if (part.startsWith("and(")) {
      const inner = splitTopLevel(part.slice(4, -1)).map((p) => parseOrExpression(p));
      return (row) => inner.every((fn) => fn(row));
    }
    const [column, op, ...rest] = part.split(".");
    const raw = rest.join(".").replace(/^"|"$/g, "");
    return (row) => matchesOp(readPath(row, column), op, raw);
  });
  return (row) => predicates.some((fn) => fn(row));
}

// ---------------------------------------------------------------- query builder

type Mode = "select" | "insert" | "update" | "delete" | "upsert";

class DemoQuery implements PromiseLike<Result> {
  private mode: Mode = "select";
  private selectNodes: SelectNode[] | null = null;
  private filters: Predicate[] = [];
  private orders: Array<{ column: string; ascending: boolean; nullsFirst: boolean }> = [];
  private limitCount: number | null = null;
  private rangeFrom: number | null = null;
  private rangeTo: number | null = null;
  private singleMode: "single" | "maybe" | null = null;
  private countMode = false;
  private headOnly = false;
  private payload: Row[] = [];
  private patch: Row = {};
  private onConflict: string[] = [];

  constructor(private readonly tableName: string) {}

  select(columns = "*", options?: { count?: string; head?: boolean }) {
    this.selectNodes = parseSelect(columns);
    if (options?.count) this.countMode = true;
    if (options?.head) this.headOnly = true;
    return this;
  }

  insert(values: Row | Row[]) {
    this.mode = "insert";
    this.payload = Array.isArray(values) ? values : [values];
    return this;
  }

  upsert(values: Row | Row[], options?: { onConflict?: string }) {
    this.mode = "upsert";
    this.payload = Array.isArray(values) ? values : [values];
    this.onConflict = options?.onConflict?.split(",").map((c) => c.trim()) ?? ["id"];
    return this;
  }

  update(values: Row) {
    this.mode = "update";
    this.patch = values;
    return this;
  }

  delete() {
    this.mode = "delete";
    return this;
  }

  private where(column: string, op: string, value: unknown) {
    this.filters.push((row) => matchesOp(readPath(row, column), op, value));
    return this;
  }

  eq(column: string, value: unknown) {
    return this.where(column, "eq", value);
  }
  neq(column: string, value: unknown) {
    return this.where(column, "neq", value);
  }
  gt(column: string, value: unknown) {
    return this.where(column, "gt", value);
  }
  gte(column: string, value: unknown) {
    return this.where(column, "gte", value);
  }
  lt(column: string, value: unknown) {
    return this.where(column, "lt", value);
  }
  lte(column: string, value: unknown) {
    return this.where(column, "lte", value);
  }
  is(column: string, value: unknown) {
    return this.where(column, "is", value);
  }
  in(column: string, values: unknown[]) {
    return this.where(column, "in", values);
  }
  ilike(column: string, pattern: string) {
    return this.where(column, "ilike", pattern);
  }
  not(column: string, op: string, value: unknown) {
    this.filters.push((row) => !matchesOp(readPath(row, column), op, value));
    return this;
  }
  match(values: Row) {
    for (const [column, value] of Object.entries(values)) this.eq(column, value);
    return this;
  }
  contains(column: string, value: unknown) {
    this.filters.push((row) => {
      const current = row[column];
      if (Array.isArray(current) && Array.isArray(value)) return value.every((v) => current.includes(v));
      if (current && typeof current === "object" && value && typeof value === "object") {
        return Object.entries(value).every(([k, v]) => (current as Row)[k] === v);
      }
      return false;
    });
    return this;
  }
  or(expression: string) {
    this.filters.push(parseOrExpression(expression));
    return this;
  }
  filter(column: string, op: string, value: unknown) {
    return this.where(column, op, value);
  }
  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
    const ascending = options?.ascending ?? true;
    this.orders.push({ column, ascending, nullsFirst: options?.nullsFirst ?? !ascending });
    return this;
  }
  limit(count: number) {
    this.limitCount = count;
    return this;
  }
  range(from: number, to: number) {
    this.rangeFrom = from;
    this.rangeTo = to;
    return this;
  }
  single() {
    this.singleMode = "single";
    return this;
  }
  maybeSingle() {
    this.singleMode = "maybe";
    return this;
  }
  returns() {
    return this;
  }
  abortSignal() {
    return this;
  }
  throwOnError() {
    return this;
  }

  private withDefaults(values: Row): Row {
    const columns = DEMO_SCHEMA[this.tableName] ?? {};
    const row: Row = {};
    const now = new Date().toISOString();
    for (const [name, column] of Object.entries(columns)) {
      if (column.def === "$uuid") row[name] = uuid();
      else if (column.def === "$now") row[name] = now;
      else if (column.def !== null) row[name] = structuredClone(column.def);
      else row[name] = null;
    }
    return { ...row, ...values };
  }

  private shape(rows: Row[]): Result {
    let output: Row[] = rows;
    if (this.selectNodes) {
      output = rows
        .map((row) => project(this.tableName, row, this.selectNodes!))
        .filter((row): row is Row => row !== null);
    }
    if (this.singleMode) {
      if (output.length === 0) {
        return this.singleMode === "maybe"
          ? { data: null, error: null }
          : { data: null, error: { message: "No rows", code: "PGRST116" } };
      }
      return { data: output[0], error: null };
    }
    return { data: this.mode === "select" || this.selectNodes ? output : null, error: null };
  }

  private run(): Result {
    const rows = table(this.tableName);

    if (this.mode === "insert" || this.mode === "upsert") {
      const written: Row[] = [];
      for (const value of this.payload) {
        if (this.mode === "upsert") {
          const existing = rows.find((row) => this.onConflict.every((key) => row[key] === value[key]));
          if (existing) {
            Object.assign(existing, value);
            written.push(existing);
            continue;
          }
        }
        const row = this.withDefaults(value);
        rows.push(row);
        written.push(row);
      }
      return this.shape(written);
    }

    // Embedded filters (e.g. "memories.couple_id") need the projection first.
    const base = this.selectNodes
      ? rows.filter((row) => {
          const projected = project(this.tableName, row, this.selectNodes!);
          if (!projected) return false;
          const merged = { ...row, ...projected };
          return this.filters.every((fn) => fn(merged));
        })
      : rows.filter((row) => this.filters.every((fn) => fn(row)));

    if (this.mode === "update") {
      for (const row of base) Object.assign(row, this.patch);
      return this.shape(base);
    }

    if (this.mode === "delete") {
      const store = db();
      store[this.tableName] = rows.filter((row) => !base.includes(row));
      return this.shape(base);
    }

    let result = [...base];
    for (const { column, ascending, nullsFirst } of [...this.orders].reverse()) {
      result.sort((a, b) => {
        const av = a[column];
        const bv = b[column];
        const aNull = av === null || av === undefined;
        const bNull = bv === null || bv === undefined;
        if (aNull || bNull) {
          if (aNull && bNull) return 0;
          return aNull === nullsFirst ? -1 : 1;
        }
        const diff = compare(av, bv);
        return ascending ? diff : -diff;
      });
    }
    const total = result.length;
    if (this.rangeFrom !== null && this.rangeTo !== null) {
      result = result.slice(this.rangeFrom, this.rangeTo + 1);
    }
    if (this.limitCount !== null) {
      result = result.slice(0, this.limitCount);
    }
    if (this.headOnly) {
      return { data: null, error: null, count: total };
    }
    const shaped = this.shape(result);
    return this.countMode ? { ...shaped, count: total } : shaped;
  }

  then<TResult1 = Result, TResult2 = never>(
    onfulfilled?: ((value: Result) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return Promise.resolve()
      .then(() => structuredClone(this.run()))
      .then(onfulfilled, onrejected);
  }
}

// ---------------------------------------------------------------- client

const demoUser = {
  id: DEMO_USER_ID,
  email: "demo@together.local",
  aud: "authenticated",
  role: "authenticated",
  app_metadata: {},
  user_metadata: {},
  created_at: "2024-02-14T10:00:00.000Z",
};

function storageBucket() {
  return {
    async createSignedUrls(paths: string[]) {
      return { data: paths.map((path) => ({ path, signedUrl: demoMediaUrl(path), error: null })), error: null };
    },
    async createSignedUrl(path: string) {
      return { data: { signedUrl: demoMediaUrl(path) }, error: null };
    },
    async upload(path: string) {
      return { data: { path }, error: null };
    },
    async remove() {
      return { data: [], error: null };
    },
    getPublicUrl(path: string) {
      return { data: { publicUrl: demoMediaUrl(path) } };
    },
  };
}

function channel() {
  const handle = {
    on: () => handle,
    subscribe: (callback?: (status: string) => void) => {
      callback?.("SUBSCRIBED");
      return handle;
    },
    send: async () => "ok",
    track: async () => "ok",
    untrack: async () => "ok",
    unsubscribe: async () => "ok",
    presenceState: () => ({}),
  };
  return handle;
}

const ok = async () => ({ data: { user: demoUser, session: null }, error: null });

export function createDemoClient() {
  const client = {
    from: (name: string) => new DemoQuery(name),
    rpc: async () => ({ data: null, error: { message: "Not available in demo mode" } }),
    storage: { from: () => storageBucket() },
    channel: () => channel(),
    removeChannel: async () => "ok",
    removeAllChannels: async () => [],
    auth: {
      getUser: ok,
      getSession: async () => ({ data: { session: { user: demoUser } }, error: null }),
      getClaims: async () => ({ data: { claims: { sub: DEMO_USER_ID } }, error: null }),
      signInWithPassword: ok,
      signUp: ok,
      signOut: async () => ({ error: null }),
      updateUser: ok,
      resetPasswordForEmail: async () => ({ data: {}, error: null }),
      exchangeCodeForSession: ok,
      verifyOtp: ok,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
  };
  // The app only touches the subset above; cast keeps call sites typed as SupabaseClient.
  return client as unknown as import("@supabase/supabase-js").SupabaseClient;
}
