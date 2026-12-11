"use client";

import { Controller, useWatch, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { TagInput } from "@/components/ui/TagInput";
import { Textarea } from "@/components/ui/Textarea";
import { Toggle } from "@/components/ui/Toggle";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/format";
import type { PostSettingsValues } from "@/lib/validation/post";
import { POST_CATEGORIES, POST_LIMITS, type PostStatus } from "@/store/posts/types";
import { SearchPreview } from "./SearchPreview";

type FieldName = keyof PostSettingsValues;

/** Figma "Post settings" sidebar: status · publish date · slug · category · tags · excerpt · search preview · toggles · delete. */
export function PostSettings({
  t,
  status,
  projects,
  disabled,
  register,
  control,
  errors,
  onFieldChange,
  onStatusChange,
  confirmDelete,
  deleting,
  onDelete,
}: {
  t: Dictionary["admin"]["blog"];
  status: PostStatus;
  /** Projects the post can be linked to (the current one is always included). */
  projects: Array<{ id: string; title: string }>;
  disabled: boolean;
  register: UseFormRegister<PostSettingsValues>;
  control: Control<PostSettingsValues>;
  errors: FieldErrors<PostSettingsValues>;
  /** Called after a field changed — the view validates it and queues the autosave. */
  onFieldChange: (name: FieldName) => void;
  onStatusChange: (status: PostStatus) => void;
  confirmDelete: boolean;
  deleting: boolean;
  onDelete: () => void;
}) {
  const e = t.editor;
  const s = e.settings;
  const [title, excerpt, slug] = useWatch({ control, name: ["title", "excerpt", "slug"] });
  const change = (name: FieldName) => ({ onChange: () => onFieldChange(name) });

  return (
    <aside className="flex flex-col gap-5 rounded-lg border border-ink-700 bg-ink-900 p-6 xl:sticky xl:top-6 xl:self-start">
      <h2 className="text-h4 text-paper-50">{s.title}</h2>
      <fieldset disabled={disabled} className="flex flex-col gap-5">
        <Select
          label={s.status}
          value={status}
          onValueChange={onStatusChange}
          options={(["draft", "published", "scheduled"] as const).map((value) => ({ value, label: s.statuses[value] }))}
        />
        <Input label={s.publishDate} type="datetime-local" error={errors.publishDate?.message} {...register("publishDate", change("publishDate"))} />
        <Input
          label={s.slug}
          hint={`/blog/${slug || "…"}`}
          maxLength={POST_LIMITS.slug}
          autoCapitalize="off"
          spellCheck={false}
          error={errors.slug?.message}
          {...register("slug", change("slug"))}
        />
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <Select
              label={s.category}
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                onFieldChange("category");
              }}
              onBlur={field.onBlur}
              options={POST_CATEGORIES.map((value) => ({ value, label: t.categories[value] }))}
              error={errors.category?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="projectId"
          render={({ field }) => (
            <Select
              label={s.project}
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                onFieldChange("projectId");
              }}
              onBlur={field.onBlur}
              options={[{ value: "", label: s.noProject }, ...projects.map((p) => ({ value: p.id, label: p.title }))]}
              error={errors.projectId?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="tags"
          render={({ field }) => (
            <TagInput
              label={s.tags}
              value={field.value}
              onChange={(tags) => {
                field.onChange(tags);
                onFieldChange("tags");
              }}
              placeholder={s.tagsPlaceholder}
              removeLabel={(tag) => interpolate(s.removeTag, { tag })}
              maxLength={POST_LIMITS.tag}
              error={errors.tags?.message}
              disabled={disabled}
            />
          )}
        />
        <Textarea
          label={s.excerpt}
          rows={4}
          maxLength={POST_LIMITS.excerpt}
          placeholder={s.excerptPlaceholder}
          error={errors.excerpt?.message}
          {...register("excerpt", change("excerpt"))}
        />
        <SearchPreview label={s.searchPreview} title={title} excerpt={excerpt} />
        <Toggle label={s.fastworkCta} {...register("showFastworkCta", change("showFastworkCta"))} />
        <Toggle label={s.featured} {...register("featured", change("featured"))} />
      </fieldset>
      {!disabled && (
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className={cn("self-start text-label-s transition-colors", confirmDelete ? "text-coral-500" : "text-coral-500/80 hover:text-coral-500")}
        >
          {confirmDelete ? s.confirmDelete : s.delete}
        </button>
      )}
    </aside>
  );
}
