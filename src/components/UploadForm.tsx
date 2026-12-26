"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitVideo, type UploadState } from "@/app/add-video/actions";
import { Input, fieldClass } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const initialState: UploadState = { values: {} };

// Reads the pending state of the <form> it sits in: no useState needed.
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? "Uploading…" : "Submit video"}
    </Button>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactElement<{ id: string }>;
}) {
  const id = children.props.id;
  return (
    <div>
      <label htmlFor={id} className="kicker text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}

// React 19 form: useActionState keeps the Server Action's result (error + typed values).
// While pending, a second submit is impossible (button disabled by useFormStatus).
export function UploadForm({ categories }: { categories: string[] }) {
  const [state, formAction] = useActionState(submitVideo, initialState);
  const v = state.values;

  return (
    <form action={formAction} className="space-y-8">
      <Field label="Title" hint="Search matches on the title, so describe the video in plain words.">
        <Input id="title" name="title" required defaultValue={v.title} />
      </Field>
      <Field label="Video URL">
        <Input id="url" name="url" type="url" required placeholder="https://www.youtube.com/watch?v=…" defaultValue={v.url} />
      </Field>
      <Field label="Description">
        <textarea id="description" name="description" required rows={4} defaultValue={v.description} className={`${fieldClass} resize-y`} />
      </Field>
      <Field label="Thumbnail URL" hint="An image hosted on GitHub or YouTube.">
        <Input id="thumbnail" name="thumbnail" type="url" required placeholder="https://i.ytimg.com/vi/…/hqdefault.jpg" defaultValue={v.thumbnail} />
      </Field>
      <Field label="Category" hint="Pick an existing section or name a new one.">
        <Input id="category" name="category" required list="categories" defaultValue={v.category} />
      </Field>
      <datalist id="categories">
        {categories.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>
      <Field label="Upload key" hint="The ADD_VIDEO_SECRET value set in Convex.">
        <Input id="secret" name="secret" type="password" required autoComplete="off" />
      </Field>

      {/* Announced by screen readers when it appears. */}
      <p role="alert" className="min-h-6 font-serif text-lg italic text-accent">
        {state.error}
      </p>

      <SubmitButton />
    </form>
  );
}
