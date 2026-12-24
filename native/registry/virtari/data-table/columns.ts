import type { ReactNode } from "react";
import type { ColumnDef } from "./types";

type Rest<TData, TValue> = Omit<ColumnDef<TData, TValue>, "accessorKey" | "accessorFn">;

/** Builds columns whose `getValue` knows its type. */
export function createColumnHelper<TData>() {
  return {
    accessor<const TKey extends (keyof TData & string) | ((original: TData, index: number) => unknown)>(
      accessor: TKey,
      column: Rest<TData, TKey extends keyof TData ? TData[TKey] : TKey extends (...args: never[]) => infer R ? R : never> & (TKey extends string ? unknown : { id: string }),
    ): ColumnDef<TData> {
      return (typeof accessor === "function" ? { ...column, accessorFn: accessor } : { ...column, accessorKey: accessor }) as ColumnDef<TData>;
    },
    /** A column without data, for controls. */
    display: (column: Rest<TData, unknown> & { id: string }): ColumnDef<TData> => column,
  };
}

export function flexRender<TContext>(part: ReactNode | ((context: TContext) => ReactNode), context: TContext): ReactNode {
  return typeof part === "function" ? part(context) : part;
}
