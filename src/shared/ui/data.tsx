"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { errorText, type Paged, type Params } from "@/shared/api/baseApi";
import { cx } from "@/shared/components/ui/primitives";
import { buttonBase, Empty, inputClass, label, LoadingRows, Notice, PageHeading, Pager, Panel, readParams, SmallLink, Table } from "./ui";

type Query<T> = { data?: T; error?: unknown; isLoading: boolean };

/** Skeleton while the first load runs, the backend's message if it fails, else the content. */
export function QueryState<T>({ query, children }: { query: Query<T>; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.error) return <Notice tone="danger">{errorText(query.error)}</Notice>;
  return <LoadingRows />;
}

/** The URL's search params; filters and paging live there so they can be bookmarked. */
export function useUrlParams() {
  return readParams(Object.fromEntries(useSearchParams()));
}

export type Filter = { name: string; all: string; options: Array<string | [string, string]> };

const LIMIT = 20;

/** The standard list screen: heading, search and filters, table and pages. */
export function ListScreen<T>({ eyebrow, title, description, action, panelTitle, useList, search, filters = [], fixed, head, row, empty }: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  panelTitle: string;
  useList: (params: Params) => Query<Paged<T>>;
  search?: string;
  filters?: Filter[];
  /** Params always sent. */
  fixed?: Params;
  head: string[];
  row: (item: T) => { key: string; cells: ReactNode[] };
  empty: string;
}) {
  const params = useUrlParams();
  const sent: Params = { ...fixed, page: params.page, limit: LIMIT };
  if (search) sent.search = params.search;
  for (const filter of filters) sent[filter.name] = params[filter.name] ?? fixed?.[filter.name];
  const query = useList(sent);

  return (
    <section>
      <PageHeading eyebrow={eyebrow} title={title} description={description} action={action} />
      <Panel title={panelTitle}>
        {(search || filters.length > 0) && (
          <form key={JSON.stringify(params)} className="mb-5 flex flex-wrap gap-3">
            {search && <input name="search" defaultValue={params.search} placeholder={search} aria-label={search} className={cx(inputClass, "min-w-56 flex-1")} />}
            {filters.map((filter) => (
              <select key={filter.name} name={filter.name} defaultValue={params[filter.name] ?? ""} aria-label={filter.all} className={cx(inputClass, "w-52")}>
                <option value="">{filter.all}</option>
                {filter.options.map((option) => {
                  const [value, text] = Array.isArray(option) ? option : [option, label(option)];
                  return <option key={value} value={value}>{text}</option>;
                })}
              </select>
            ))}
            <button type="submit" className={cx(buttonBase, "dd-button")}>Apply</button>
            <SmallLink href="?">Clear</SmallLink>
          </form>
        )}
        <QueryState query={query}>
          {({ items, total }) => (
            <>
              {items.length ? <Table head={head} rows={items.map(row)} /> : <Empty title={empty} />}
              <Pager page={Number(params.page)} total={total} limit={LIMIT} params={params} />
            </>
          )}
        </QueryState>
      </Panel>
    </section>
  );
}
