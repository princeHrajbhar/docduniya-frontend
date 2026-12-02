"use client";

import { ActionForm, Checkbox, Select, TextArea } from "@/shared/ui/forms";
import { useCreateReviewMutation } from "./api";

/** Patient side: rate the doctor after a completed visit. */
export function ReviewForm({ doctorId, consultationMode, visitDate }: { doctorId: string; consultationMode: string; visitDate: string }) {
  const [create] = useCreateReviewMutation();
  return (
    <ActionForm
      submit="Submit review"
      success="Thank you. Your review was submitted."
      resetOnSuccess
      className="max-w-xl"
      onSubmit={(form) => {
        const comment = String(form.get("comment") ?? "").trim();
        // A visit finished ahead of its booked time has no past date to send.
        const past = new Date(visitDate).getTime() <= Date.now();
        return create({ doctorId, consultationMode, ...(past ? { visitDate } : {}), rating: Number(form.get("rating")), isAnonymous: form.get("isAnonymous") === "on", ...(comment ? { comment } : {}) }).unwrap();
      }}
    >
      <Select name="rating" title="Rating" required options={[["5", "★★★★★"], ["4", "★★★★"], ["3", "★★★"], ["2", "★★"], ["1", "★"]]} />
      <TextArea name="comment" title="Comment" maxLength={2000} />
      <Checkbox name="isAnonymous" title="Post anonymously" />
    </ActionForm>
  );
}
