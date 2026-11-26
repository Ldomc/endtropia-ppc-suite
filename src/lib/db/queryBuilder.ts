// Endtropia Hub — PostgREST-Compatible Database Query Builder over Native PostgreSQL 16
// Preserves exact { data, error, count } semantics and per-request RLS transaction scoping

import type { DbAuthMode } from "./pool";
import {
  executeRpcCall,
  executeTableQuery,
  type DbResult,
  type MutationMode,
} from "./queryExecutor";
import type { FilterClause, OrderClause } from "./sqlCompiler";

export type { DbError, DbResult } from "./queryExecutor";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DbRow = any;

class TableQueryBuilder<Row = DbRow, Result = Row[]> implements PromiseLike<DbResult<Result>> {
  private readonly mode: DbAuthMode;
  private readonly table: string;
  private op: MutationMode = "select";
  private selectCols = "*";
  private selectCalled = false;
  private wantExactCount = false;
  private headOnly = false;
  private payloadRows: Record<string, unknown>[] = [];
  private updatePatch: Record<string, unknown> = {};
  private onConflict?: string;
  private ignoreDuplicates = false;
  private readonly filters: FilterClause[] = [];
  private readonly orders: OrderClause[] = [];
  private limitVal: number | null = null;
  private offsetVal: number | null = null;
  private cardinality: "many" | "single" | "maybeSingle" = "many";

  constructor(mode: DbAuthMode, table: string) {
    this.mode = mode;
    this.table = table;
  }

  select(columns = "*", options?: { count?: "exact"; head?: boolean }): this {
    this.selectCols = columns;
    this.selectCalled = true;
    if (options?.count === "exact") this.wantExactCount = true;
    if (options?.head) this.headOnly = true;
    return this;
  }

  insert(rows: Record<string, unknown> | Record<string, unknown>[]): this {
    this.op = "insert";
    this.payloadRows = Array.isArray(rows) ? rows : [rows];
    return this;
  }

  update(patch: Record<string, unknown>): this {
    this.op = "update";
    this.updatePatch = patch;
    return this;
  }

  upsert(
    rows: Record<string, unknown> | Record<string, unknown>[],
    options?: { onConflict?: string; ignoreDuplicates?: boolean }
  ): this {
    this.op = "upsert";
    this.payloadRows = Array.isArray(rows) ? rows : [rows];
    this.onConflict = options?.onConflict;
    this.ignoreDuplicates = Boolean(options?.ignoreDuplicates);
    return this;
  }

  delete(): this {
    this.op = "delete";
    return this;
  }

  eq(column: string, value: unknown): this {
    this.filters.push({ op: "eq", column, value });
    return this;
  }

  neq(column: string, value: unknown): this {
    this.filters.push({ op: "neq", column, value });
    return this;
  }

  gt(column: string, value: unknown): this {
    this.filters.push({ op: "gt", column, value });
    return this;
  }

  gte(column: string, value: unknown): this {
    this.filters.push({ op: "gte", column, value });
    return this;
  }

  lt(column: string, value: unknown): this {
    this.filters.push({ op: "lt", column, value });
    return this;
  }

  lte(column: string, value: unknown): this {
    this.filters.push({ op: "lte", column, value });
    return this;
  }

  like(column: string, value: string): this {
    this.filters.push({ op: "like", column, value });
    return this;
  }

  ilike(column: string, value: string): this {
    this.filters.push({ op: "ilike", column, value });
    return this;
  }

  is(column: string, value: null | boolean): this {
    this.filters.push({ op: "is", column, value });
    return this;
  }

  in(column: string, values: unknown[]): this {
    this.filters.push({ op: "in", column, value: values });
    return this;
  }

  not(column: string, operator: string, value: unknown): this {
    if (operator.toLowerCase() === "in") {
      this.filters.push({ op: "not_in", column, value });
    } else {
      this.filters.push({ op: "not_op", column, notOp: operator, value });
    }
    return this;
  }

  or(expr: string): this {
    this.filters.push({ op: "or", column: "", value: expr });
    return this;
  }

  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }): this {
    this.orders.push({
      column,
      ascending: options?.ascending ?? true,
      nullsFirst: options?.nullsFirst,
    });
    return this;
  }

  limit(count: number): this {
    this.limitVal = Math.max(0, Math.floor(count));
    return this;
  }

  range(from: number, to: number): this {
    const safeFrom = Math.max(0, Math.floor(from));
    const safeTo = Math.max(safeFrom, Math.floor(to));
    this.offsetVal = safeFrom;
    this.limitVal = safeTo - safeFrom + 1;
    return this;
  }

  single<R = Row>(): TableQueryBuilder<Row, R> {
    this.cardinality = "single";
    return this as unknown as TableQueryBuilder<Row, R>;
  }

  maybeSingle<R = Row>(): TableQueryBuilder<Row, R | null> {
    this.cardinality = "maybeSingle";
    return this as unknown as TableQueryBuilder<Row, R | null>;
  }

  then<TResult1 = DbResult<Result>, TResult2 = never>(
    onfulfilled?: ((value: DbResult<Result>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return executeTableQuery<Result>({
      mode: this.mode,
      table: this.table,
      op: this.op,
      selectCols: this.selectCols,
      selectCalled: this.selectCalled,
      wantExactCount: this.wantExactCount,
      headOnly: this.headOnly,
      payloadRows: this.payloadRows,
      updatePatch: this.updatePatch,
      onConflict: this.onConflict,
      ignoreDuplicates: this.ignoreDuplicates,
      filters: this.filters,
      orders: this.orders,
      limitVal: this.limitVal,
      offsetVal: this.offsetVal,
      cardinality: this.cardinality,
    }).then(onfulfilled, onrejected);
  }
}

export interface DatabaseClient {
  from: <Row = DbRow>(table: string) => TableQueryBuilder<Row, Row[]>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rpc: <T = any>(fnName: string, args?: Record<string, unknown>) => Promise<DbResult<T>>;
}

export function createDatabaseClient(mode: DbAuthMode): DatabaseClient {
  return {
    from: <Row = DbRow>(table: string) => new TableQueryBuilder<Row, Row[]>(mode, table),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rpc: async <T = any>(
      fnName: string,
      args: Record<string, unknown> = {}
    ): Promise<DbResult<T>> => executeRpcCall<T>(mode, fnName, args),
  };
}
