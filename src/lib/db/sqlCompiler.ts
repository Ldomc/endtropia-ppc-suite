// Endtropia Hub — Pure Parameterized SQL Compiler for PostgREST-Compatible Query Builder
// Zero I/O; strict identifier whitelisting and $1..$n parameter binding against SQL injection

const IDENT_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

const TEXT_ARRAY_COLUMNS = new Set([
  "ean_priority",
  "selected_categories",
  "gallery_urls",
  "p_roles",
]);

const SIMPLE_SQL_OPS: Record<string, string> = {
  eq: "=",
  neq: "<>",
  gt: ">",
  gte: ">=",
  lt: "<",
  lte: "<=",
  like: "LIKE",
  ilike: "ILIKE",
};

export type FilterOp =
  | "eq" | "neq" | "gt" | "gte" | "lt" | "lte"
  | "like" | "ilike" | "is" | "in" | "not_in" | "not_op" | "or";

export interface FilterClause {
  op: FilterOp;
  column: string;
  value: unknown;
  notOp?: string;
}

export interface OrderClause {
  column: string;
  ascending: boolean;
  nullsFirst?: boolean;
}

export function assertIdentifier(name: string, label = "identifier"): string {
  const clean = name.trim();
  if (!IDENT_RE.test(clean)) {
    throw new Error(`Invalid SQL ${label}: "${name}"`);
  }
  return `"${clean}"`;
}

export function parseSelectColumns(columns: string): string {
  const trimmed = columns.trim();
  if (!trimmed || trimmed === "*") return "*";
  return trimmed.split(",").map((part) => assertIdentifier(part.trim(), "column")).join(", ");
}

export function serializeParamValue(value: unknown, columnHint?: string): unknown {
  if (value === undefined || value === null) return null;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) {
    if (columnHint && TEXT_ARRAY_COLUMNS.has(columnHint)) return value;
    const isPrimitive =
      value.length > 0 && value.every((item) => typeof item === "string" || typeof item === "number");
    if (isPrimitive && columnHint !== "lines_summary") return value;
    return JSON.stringify(value);
  }
  if (typeof value === "object") return JSON.stringify(value);
  return value;
}

function splitTopLevelCommas(expr: string): string[] {
  const parts: string[] = [];
  let current = "";
  let parenDepth = 0;
  for (let i = 0; i < expr.length; i += 1) {
    const ch = expr[i]!;
    if (ch === "(") parenDepth += 1;
    else if (ch === ")" && parenDepth > 0) parenDepth -= 1;
    if (ch === "," && parenDepth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseOrTerm(term: string, params: unknown[]): string {
  const firstDot = term.indexOf(".");
  if (firstDot <= 0) throw new Error(`Invalid .or() term: "${term}"`);
  const rawCol = term.slice(0, firstDot);
  const rest = term.slice(firstDot + 1);
  const secondDot = rest.indexOf(".");
  if (secondDot <= 0) throw new Error(`Invalid .or() operator in: "${term}"`);
  const op = rest.slice(0, secondDot).trim().toLowerCase();
  const rawVal = rest.slice(secondDot + 1);
  const col = assertIdentifier(rawCol, "column");

  if (op === "is") {
    const lower = rawVal.trim().toLowerCase();
    if (lower === "null") return `${col} IS NULL`;
    if (lower === "true") return `${col} IS TRUE`;
    if (lower === "false") return `${col} IS FALSE`;
    throw new Error(`Unsupported .or() is-value: "${rawVal}"`);
  }

  const sqlOp = SIMPLE_SQL_OPS[op];
  if (!sqlOp) throw new Error(`Unsupported .or() operator: "${op}"`);

  params.push(rawVal);
  return `${col} ${sqlOp} $${params.length}`;
}

export function compileWhereClause(filters: FilterClause[], params: unknown[]): string {
  if (filters.length === 0) return "";
  const conditions: string[] = [];

  for (const f of filters) {
    if (f.op === "or") {
      const terms = splitTopLevelCommas(String(f.value ?? ""));
      if (terms.length > 0) {
        conditions.push(`(${terms.map((t) => parseOrTerm(t, params)).join(" OR ")})`);
      }
      continue;
    }

    const col = assertIdentifier(f.column, "column");

    if (f.op === "is") {
      if (f.value === null) conditions.push(`${col} IS NULL`);
      else if (f.value === true) conditions.push(`${col} IS TRUE`);
      else if (f.value === false) conditions.push(`${col} IS FALSE`);
      else {
        params.push(f.value);
        conditions.push(`${col} IS NOT DISTINCT FROM $${params.length}`);
      }
      continue;
    }

    if (f.op === "in") {
      const arr = Array.isArray(f.value) ? f.value : [];
      if (arr.length === 0) {
        conditions.push("FALSE");
      } else {
        params.push(arr);
        conditions.push(`${col} = ANY($${params.length})`);
      }
      continue;
    }

    if (f.op === "not_in") {
      const rawList = Array.isArray(f.value)
        ? f.value
        : String(f.value ?? "")
            .replace(/^\(|\)$/g, "")
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s.length > 0);
      if (rawList.length > 0) {
        params.push(rawList);
        conditions.push(`(${col} IS NULL OR NOT (${col} = ANY($${params.length})))`);
      }
      continue;
    }

    if (f.op === "not_op") {
      const innerOp = (f.notOp ?? "eq").toLowerCase();
      if (innerOp === "is" && f.value === null) {
        conditions.push(`${col} IS NOT NULL`);
      } else {
        const innerSqlOp = SIMPLE_SQL_OPS[innerOp] ?? "=";
        params.push(f.value);
        conditions.push(`NOT (${col} ${innerSqlOp} $${params.length})`);
      }
      continue;
    }

    const sqlOp = SIMPLE_SQL_OPS[f.op];
    if (!sqlOp) throw new Error(`Unsupported filter operator: ${f.op}`);
    params.push(f.value);
    conditions.push(`${col} ${sqlOp} $${params.length}`);
  }

  return conditions.length > 0 ? ` WHERE ${conditions.join(" AND ")}` : "";
}

export function compileOrderClause(orders: OrderClause[]): string {
  if (orders.length === 0) return "";
  const parts = orders.map((o) => {
    const col = assertIdentifier(o.column, "column");
    const dir = o.ascending ? "ASC" : "DESC";
    const nulls =
      o.nullsFirst === true ? " NULLS FIRST" : o.nullsFirst === false ? " NULLS LAST" : "";
    return `${col} ${dir}${nulls}`;
  });
  return ` ORDER BY ${parts.join(", ")}`;
}

export function compileInsertOrUpsertSql(params: {
  table: string;
  rows: Record<string, unknown>[];
  onConflict?: string;
  ignoreDuplicates?: boolean;
  returningCols: string | null;
}): { sql: string; values: unknown[] } {
  const tableIdent = `public.${assertIdentifier(params.table, "table")}`;
  if (params.rows.length === 0) {
    throw new Error("Cannot insert/upsert an empty row list");
  }

  const colSet = new Set<string>();
  for (const row of params.rows) {
    for (const k of Object.keys(row)) {
      if (row[k] !== undefined) colSet.add(k);
    }
  }
  const cols = Array.from(colSet);
  if (cols.length === 0) {
    throw new Error("Cannot insert/upsert row with zero defined columns");
  }

  const colIdents = cols.map((c) => assertIdentifier(c, "column"));
  const values: unknown[] = [];
  const tuples = params.rows.map((row) => {
    const placeholders = cols.map((c) => {
      values.push(serializeParamValue(row[c], c));
      return `$${values.length}`;
    });
    return `(${placeholders.join(", ")})`;
  });

  let sql = `INSERT INTO ${tableIdent} (${colIdents.join(", ")}) VALUES ${tuples.join(", ")}`;

  if (params.onConflict) {
    const conflictCols = params.onConflict.split(",").map((c) => c.trim()).filter(Boolean);
    const conflictIdents = conflictCols.map((c) => assertIdentifier(c, "conflict column"));
    const conflictSet = new Set(conflictCols);
    const updateCols = cols.filter((c) => !conflictSet.has(c));

    if (params.ignoreDuplicates || updateCols.length === 0) {
      sql += ` ON CONFLICT (${conflictIdents.join(", ")}) DO NOTHING`;
    } else {
      const updates = updateCols.map((c) => {
        const ci = assertIdentifier(c, "column");
        return `${ci} = EXCLUDED.${ci}`;
      });
      sql += ` ON CONFLICT (${conflictIdents.join(", ")}) DO UPDATE SET ${updates.join(", ")}`;
    }
  }

  if (params.returningCols) sql += ` RETURNING ${params.returningCols}`;
  return { sql, values };
}

export function compileRpcSql(
  fnName: string,
  args: Record<string, unknown> = {}
): { sql: string; values: unknown[] } {
  const fnIdent = `public.${assertIdentifier(fnName, "function")}`;
  const entries = Object.entries(args).filter(([, v]) => v !== undefined);
  const values: unknown[] = [];
  const namedArgs = entries.map(([argName, val]) => {
    const argIdent = assertIdentifier(argName, "argument");
    values.push(serializeParamValue(val, argName));
    return `${argIdent} := $${values.length}`;
  });
  return { sql: `SELECT * FROM ${fnIdent}(${namedArgs.join(", ")})`, values };
}
