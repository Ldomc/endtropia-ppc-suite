// Endtropia Hub — Query Execution & Cardinality Resolution for Native PostgreSQL 16
// Runs compiled queries inside runWithDbMode RLS-scoped transactions

import { runWithDbMode, type DbAuthMode } from "./pool";
import {
  assertIdentifier,
  compileInsertOrUpsertSql,
  compileOrderClause,
  compileRpcSql,
  compileWhereClause,
  parseSelectColumns,
  serializeParamValue,
  type FilterClause,
  type OrderClause,
} from "./sqlCompiler";

export interface DbError {
  message: string;
  code?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface DbResult<T = any> {
  data: T | null;
  error: DbError | null;
  count: number | null;
}

export type MutationMode = "select" | "insert" | "update" | "upsert" | "delete";

export interface QueryExecutionSpec {
  mode: DbAuthMode;
  table: string;
  op: MutationMode;
  selectCols: string;
  selectCalled: boolean;
  wantExactCount: boolean;
  headOnly: boolean;
  payloadRows: Record<string, unknown>[];
  updatePatch: Record<string, unknown>;
  onConflict?: string;
  ignoreDuplicates: boolean;
  filters: FilterClause[];
  orders: OrderClause[];
  limitVal: number | null;
  offsetVal: number | null;
  cardinality: "many" | "single" | "maybeSingle";
}

function resolveCardinality<T>(
  rows: Record<string, unknown>[],
  cardinality: QueryExecutionSpec["cardinality"]
): DbResult<T> {
  if (cardinality === "single") {
    if (rows.length !== 1) {
      return {
        data: null,
        error: {
          message:
            rows.length === 0
              ? "JSON object requested, multiple (or no) rows returned"
              : "JSON object requested, multiple rows returned",
          code: "PGRST116",
        },
        count: null,
      };
    }
    return { data: rows[0] as T, error: null, count: null };
  }

  if (cardinality === "maybeSingle") {
    if (rows.length > 1) {
      return {
        data: null,
        error: { message: "JSON object requested, multiple rows returned", code: "PGRST116" },
        count: null,
      };
    }
    return { data: (rows[0] ?? null) as T, error: null, count: null };
  }

  return { data: rows as unknown as T, error: null, count: null };
}

export async function executeTableQuery<T>(spec: QueryExecutionSpec): Promise<DbResult<T>> {
  try {
    return await runWithDbMode(spec.mode, async (client) => {
      const tableIdent = `public.${assertIdentifier(spec.table, "table")}`;
      const returningCols = spec.selectCalled ? parseSelectColumns(spec.selectCols) : null;

      if (spec.op === "insert" || spec.op === "upsert") {
        const { sql, values } = compileInsertOrUpsertSql({
          table: spec.table,
          rows: spec.payloadRows,
          onConflict: spec.onConflict,
          ignoreDuplicates: spec.ignoreDuplicates,
          returningCols,
        });
        const res = await client.query(sql, values);
        if (!spec.selectCalled) return { data: null, error: null, count: null };
        return resolveCardinality<T>(res.rows, spec.cardinality);
      }

      if (spec.op === "update") {
        const entries = Object.entries(spec.updatePatch).filter(([, v]) => v !== undefined);
        if (entries.length === 0) return { data: null, error: null, count: null };
        const params: unknown[] = [];
        const sets = entries.map(([col, val]) => {
          const colIdent = assertIdentifier(col, "column");
          params.push(serializeParamValue(val, col));
          return `${colIdent} = $${params.length}`;
        });
        const where = compileWhereClause(spec.filters, params);
        const sql = `UPDATE ${tableIdent} SET ${sets.join(", ")}${where}${
          returningCols ? ` RETURNING ${returningCols}` : ""
        }`;
        const res = await client.query(sql, params);
        if (!spec.selectCalled) return { data: null, error: null, count: null };
        return resolveCardinality<T>(res.rows, spec.cardinality);
      }

      if (spec.op === "delete") {
        const params: unknown[] = [];
        const where = compileWhereClause(spec.filters, params);
        const sql = `DELETE FROM ${tableIdent}${where}${
          returningCols ? ` RETURNING ${returningCols}` : ""
        }`;
        const res = await client.query(sql, params);
        if (!spec.selectCalled) return { data: null, error: null, count: null };
        return resolveCardinality<T>(res.rows, spec.cardinality);
      }

      const countParams: unknown[] = [];
      const countWhere = compileWhereClause(spec.filters, countParams);
      let exactCount: number | null = null;

      if (spec.wantExactCount) {
        const countRes = await client.query<{ total: number }>(
          `SELECT COUNT(*)::int AS total FROM ${tableIdent}${countWhere}`,
          countParams
        );
        exactCount = Number(countRes.rows[0]?.total ?? 0);
        if (spec.headOnly) {
          return { data: null, error: null, count: exactCount };
        }
      }

      const params: unknown[] = [];
      const where = compileWhereClause(spec.filters, params);
      const order = compileOrderClause(spec.orders);
      const cols = parseSelectColumns(spec.selectCols);
      let sql = `SELECT ${cols} FROM ${tableIdent}${where}${order}`;
      if (spec.limitVal !== null) {
        params.push(spec.limitVal);
        sql += ` LIMIT $${params.length}`;
      }
      if (spec.offsetVal !== null) {
        params.push(spec.offsetVal);
        sql += ` OFFSET $${params.length}`;
      }

      const res = await client.query(sql, params);
      const resolved = resolveCardinality<T>(res.rows, spec.cardinality);
      return { ...resolved, count: exactCount };
    });
  } catch (err) {
    const pgErr = err as { message?: string; code?: string };
    return {
      data: null,
      error: { message: pgErr?.message ?? "Database query failed", code: pgErr?.code },
      count: null,
    };
  }
}

export async function executeRpcCall<T>(
  mode: DbAuthMode,
  fnName: string,
  args: Record<string, unknown> = {}
): Promise<DbResult<T>> {
  try {
    return await runWithDbMode(mode, async (client) => {
      const { sql, values } = compileRpcSql(fnName, args);
      const res = await client.query(sql, values);
      const isScalar = res.fields.length === 1 && res.fields[0]?.name === fnName;
      if (isScalar) {
        const val = res.rows.length === 1 ? (res.rows[0]?.[fnName] as T) : null;
        return { data: val ?? null, error: null, count: null };
      }
      return { data: res.rows as unknown as T, error: null, count: null };
    });
  } catch (err) {
    const pgErr = err as { message?: string; code?: string };
    return {
      data: null,
      error: { message: pgErr?.message ?? "Database RPC failed", code: pgErr?.code },
      count: null,
    };
  }
}
