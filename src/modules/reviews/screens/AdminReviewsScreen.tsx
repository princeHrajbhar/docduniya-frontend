"use client";

import { pick } from "@/shared/lib/forms";
import { ListScreen } from "@/shared/ui/data";
import { ActionForm, Input, Select } from "@/shared/ui/forms";
import { formatDate, StatusBadge } from "@/shared/ui/ui";
import { useListAllReviewsQuery, useModerateReviewMutation, type Review } from "../api";

const STATUSES = ["published", "hidden", "removed"];

export function AdminReviewsScreen() {
  const [moderate] = useModerateReviewMutation();
  return (
    <ListScreen<Review>
      eyebrow="Patient management"
      title="Doctor reviews"
      description="Hide or remove reviews that break the rules. A reason is recorded."
      panelTitle="Reviews"
      useList={useListAllReviewsQuery}
      search="Search review text"
      filters={[
        { name: "status", all: "Any status", options: STATUSES },
        { name: "rating", all: "Any rating", options: ["1", "2", "3", "4", "5"] },
      ]}
      head={["Review", "Doctor", "Rating", "Status", "Moderate"]}
      empty="No reviews found"
      row={(r) => ({
        key: r.id,
        cells: [
          <span key="c" className="block max-w-md"><span className="dd-text block">{r.comment ?? "No comment"}</span><span className="dd-muted text-xs">{r.reviewer?.displayName ?? "Patient"} · {formatDate(r.createdAt)}</span></span>,
          r.doctor?.displayName ?? "—",
          `${r.rating} ★`,
          <StatusBadge key="s" value={r.status} />,
          <details key="m">
            <summary className="dd-accent cursor-pointer text-xs font-black">Change</summary>
            <ActionForm submit="Apply" success="Review updated." className="mt-3 w-60" onSubmit={(form) => moderate({ id: r.id, body: pick(form, ["status", "reason"]) }).unwrap()}>
              <Select name="status" title="Status" required options={STATUSES} defaultValue={r.status} />
              <Input name="reason" title="Reason" defaultValue={r.moderationReason ?? ""} maxLength={1000} />
            </ActionForm>
          </details>,
        ],
      })}
    />
  );
}
