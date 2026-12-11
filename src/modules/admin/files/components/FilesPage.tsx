"use client";

import { useState } from "react";
import { formatBytes, timeAgo } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useDeleteFileMutation, useFilesQuery, type ManagedFile } from "../api";
import { FileDetailModal } from "./FileDetailModal";
import { FileThumb } from "./FileThumb";
import { UploadFileModal } from "./UploadFileModal";

const PAGE_SIZE = 24;

export function FilesPage() {
  const run = useApiAction();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selected, setSelected] = useState<ManagedFile | null>(null);
  const [toDelete, setToDelete] = useState<ManagedFile | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim());
  const debouncedCategory = useDebouncedValue(category.trim());

  const { data, isLoading, isFetching, isError, error, refetch } = useFilesQuery({ page, limit: PAGE_SIZE, search: debouncedSearch, category: debouncedCategory });
  const [deleteFile, deleting] = useDeleteFileMutation();
  const filtered = Boolean(debouncedSearch || debouncedCategory);

  return (
    <>
      <PageHeader
        title="File manager"
        description="Upload, organise and describe files stored for the platform."
        actions={<Button icon={<Icon name="upload" className="h-4 w-4" />} onClick={() => setUploadOpen(true)}>Upload</Button>}
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:px-6">
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, label or title"
            aria-label="Search files"
            className="sm:max-w-sm"
          />
          <Input
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            placeholder="Category"
            aria-label="Filter by category"
            className="sm:max-w-48"
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 sm:p-6 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="aspect-square" />)}
          </div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon="🗂️"
            title={filtered ? "No files match" : "No files yet"}
            description={filtered ? "Try a different search or category." : "Uploaded files will appear here."}
            action={!filtered && <Button onClick={() => setUploadOpen(true)}>Upload a file</Button>}
          />
        ) : (
          <ul className={`grid grid-cols-2 gap-4 p-4 transition-opacity sm:grid-cols-3 sm:p-6 lg:grid-cols-4 xl:grid-cols-6 ${isFetching ? "opacity-60" : ""}`}>
            {data.items.map((file) => (
              <li key={file.id}>
                <button
                  type="button"
                  onClick={() => setSelected(file)}
                  className="group block w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-teal-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-teal-600"
                >
                  <FileThumb asset={file.asset} className="aspect-square w-full transition group-hover:scale-[1.02]" />
                  <span className="block border-t border-slate-100 p-2.5">
                    <span className="block truncate text-sm font-medium text-slate-900" title={file.asset.originalName}>{file.label || file.asset.originalName}</span>
                    <span className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{formatBytes(file.asset.size)}</span>
                      <span>{timeAgo(file.createdAt)}</span>
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      <Badge tone="teal" className="max-w-full truncate">{file.category}</Badge>
                      {file.asset.visibility === "public" && <Badge tone="blue">public</Badge>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      </Card>

      <UploadFileModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
      <FileDetailModal file={selected} onClose={() => setSelected(null)} onDelete={(file) => setToDelete(file)} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        loading={deleting.isLoading}
        title="Delete this file?"
        description={<><strong className="break-all">{toDelete?.asset.originalName}</strong> will be removed from storage. Pages that link to it will break.</>}
        confirmLabel="Delete file"
        onConfirm={async () => {
          if (!toDelete) return;
          const ok = await run(() => deleteFile(toDelete.id).unwrap(), { success: "File deleted" });
          if (ok) {
            setToDelete(null);
            setSelected(null);
          }
        }}
      />
    </>
  );
}
