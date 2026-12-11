"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useMemo, useState } from "react";
import { Controller, useForm, useWatch, type FieldErrors } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { TagInput } from "@/components/ui/TagInput";
import { Tabs } from "@/components/ui/Tabs";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/ToastProvider";
import { accentSwatch } from "@/data/admin";
import { localeMeta, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/format";
import { coverProblem, projectSchema, type ProjectFormValues } from "@/lib/validation/project";
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useRemoveProjectCoverMutation,
  useUpdateProjectMutation,
  useUploadProjectCoverMutation,
} from "@/store/projects/projectsApi";
import { PROJECT_ACCENTS, PROJECT_LIMITS, type Project, type ProjectStatus } from "@/store/projects/types";
import { EditDrawer } from "./EditDrawer";
import { ImageUpload } from "./ImageUpload";

const empty = { en: "", th: "", ru: "" };

function toFormValues(p: Project | null): ProjectFormValues {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    link: p?.link ?? "",
    subtitle: p?.subtitle ?? empty,
    category: p?.category ?? empty,
    summary: p?.summary ?? empty,
    tags: p?.tags ?? [],
    accent: p?.accent ?? "indigo",
    featured: p?.featured ?? false,
  };
}

/** Field the backend blames for an error code → shown under that field instead of the banner. */
const FIELD_FOR_CODE: Partial<Record<string, keyof ProjectFormValues>> = {
  slug_taken: "slug",
  invalid_slug: "slug",
  invalid_link: "link",
  title_required: "title",
};

/**
 * Figma "Edit project" drawer — create (project = null) or edit. Saves content, then the staged cover.
 * After creating, it stays open on the new project. Read-only for roles without projects:manage.
 */
export function ProjectEditor({
  open,
  project,
  canManage,
  locale,
  t,
  onClose,
  onCreated,
}: {
  open: boolean;
  project: Project | null;
  canManage: boolean;
  locale: Locale;
  t: Dictionary["admin"];
  onClose: () => void;
  onCreated: (project: Project) => void;
}) {
  const d = t.projects.drawer;
  return (
    <EditDrawer open={open} onClose={onClose} title={project ? d.editTitle : d.createTitle} closeLabel={d.close}>
      {/* key: fresh form state per project */}
      <ProjectForm
        key={project?.id ?? "new"}
        project={project}
        canManage={canManage}
        locale={locale}
        t={t}
        onClose={onClose}
        onCreated={onCreated}
      />
    </EditDrawer>
  );
}

function ProjectForm({
  project,
  canManage,
  locale,
  t,
  onClose,
  onCreated,
}: {
  project: Project | null;
  canManage: boolean;
  locale: Locale;
  t: Dictionary["admin"];
  onClose: () => void;
  onCreated: (project: Project) => void;
}) {
  const d = t.projects.drawer;
  const v = t.projects.validation;
  const formId = useId();
  const toast = useToast();
  const schema = useMemo(() => projectSchema(v), [v]);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProjectFormValues>({ resolver: zodResolver(schema), defaultValues: toFormValues(project) });

  const [contentLocale, setContentLocale] = useState<Locale>("en");
  const [pendingCover, setPendingCover] = useState<File | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [createProject, createState] = useCreateProjectMutation();
  const [updateProject, updateState] = useUpdateProjectMutation();
  const [uploadCover, uploadState] = useUploadProjectCoverMutation();
  const [deleteCover, deleteCoverState] = useRemoveProjectCoverMutation();
  const [deleteProject, deleteState] = useDeleteProjectMutation();
  const busy = createState.isLoading || updateState.isLoading || uploadState.isLoading || deleteCoverState.isLoading;

  useEffect(() => {
    if (!confirmDelete) return;
    const timer = setTimeout(() => setConfirmDelete(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmDelete]);

  const accent = useWatch({ control, name: "accent" });
  const readOnly = !canManage;

  const showApiError = (err: unknown) => {
    const code = toApiError(err).code;
    const field = FIELD_FOR_CODE[code];
    const message = errorMessage(t.errors, code);
    if (field) setError(field, { message });
    else setApiError(message);
  };

  const save = (status: ProjectStatus) =>
    handleSubmit(
      async (values) => {
        setApiError(null);
        const body = { ...values, status };
        const result = project ? await updateProject({ id: project.id, ...body }) : await createProject(body);
        if ("error" in result) return showApiError(result.error);
        const savedProject = result.data;

        let coverFailed = false;
        if (pendingCover) {
          const up = await uploadCover({ id: savedProject.id, file: pendingCover });
          if ("error" in up) {
            coverFailed = true;
            showApiError(up.error);
          } else setPendingCover(null);
        } else if (removeCover && savedProject.coverUrl) {
          const rm = await deleteCover(savedProject.id);
          if ("error" in rm) {
            coverFailed = true;
            showApiError(rm.error);
          } else setRemoveCover(false);
        }
        if (!coverFailed) {
          const was = project?.status ?? "draft";
          const message =
            status === "published" ? (was === "published" ? d.toast.changesSaved : d.toast.published) : was === "published" ? d.toast.movedToDraft : d.toast.draftSaved;
          toast.show({ tone: "success", title: message });
        }
        if (!project) onCreated(savedProject);
      },
      (invalid: FieldErrors<ProjectFormValues>) => {
        // Required English fields may be on a hidden language tab
        if (invalid.subtitle?.en || invalid.category?.en || invalid.summary?.en) setContentLocale("en");
      },
    );

  const currentStatus: ProjectStatus = project?.status ?? "draft";
  const onDelete = async () => {
    if (!project) return;
    if (!confirmDelete) return setConfirmDelete(true);
    const result = await deleteProject(project.id);
    if ("error" in result) return showApiError(result.error);
    onClose();
  };

  return (
    <form
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save(currentStatus)();
      }}
      className={cn("flex flex-col gap-6", !canManage && "pb-6")}
    >
      {readOnly && <Notice>{d.readOnly}</Notice>}

      <ImageUpload
        currentUrl={removeCover ? null : (project?.coverUrl ?? null)}
        accent={accent}
        pendingFile={pendingCover}
        disabled={readOnly}
        error={coverError}
        labels={{ upload: d.coverUpload, replace: d.coverReplace, remove: d.coverRemove, hint: d.coverHint, pending: d.coverPending }}
        onPick={(file) => {
          const problem = coverProblem(file, v);
          setCoverError(problem);
          if (!problem) {
            setPendingCover(file);
            setRemoveCover(false);
          }
        }}
        onRemove={() => {
          setPendingCover(null);
          setRemoveCover(true);
        }}
      />

      <fieldset disabled={readOnly} className="flex flex-col gap-6">
        <Controller
          control={control}
          name="accent"
          render={({ field }) => (
            <div role="radiogroup" aria-label={d.accent} className="flex flex-col gap-2">
              <span className="text-label-s text-ink-300">{d.accent}</span>
              <div className="flex gap-2.5">
                {PROJECT_ACCENTS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    role="radio"
                    aria-checked={field.value === a}
                    aria-label={d.accents[a]}
                    title={d.accents[a]}
                    onClick={() => field.onChange(a)}
                    className={cn(
                      "size-8 rounded-full ring-offset-2 ring-offset-ink-950 transition-shadow",
                      accentSwatch[a],
                      field.value === a ? "ring-2 ring-paper-50" : "hover:ring-2 hover:ring-ink-500",
                    )}
                  />
                ))}
              </div>
            </div>
          )}
        />

        <Input
          label={d.title}
          placeholder={d.titlePlaceholder}
          maxLength={PROJECT_LIMITS.title}
          error={errors.title?.message}
          {...register("title")}
        />
        <Input
          label={d.slug}
          placeholder={d.slugPlaceholder}
          hint={d.slugHint}
          maxLength={PROJECT_LIMITS.slug}
          autoCapitalize="off"
          spellCheck={false}
          error={errors.slug?.message}
          {...register("slug")}
        />
        <Input
          label={d.link}
          placeholder={d.linkPlaceholder}
          inputMode="url"
          maxLength={PROJECT_LIMITS.link}
          error={errors.link?.message}
          {...register("link")}
        />

        <div className="flex flex-col gap-5 rounded-lg border border-ink-700 p-5">
          <div className="flex flex-col gap-3">
            <span className="text-label-s text-ink-300">{d.contentLanguage}</span>
            <Tabs
              label={d.contentLanguage}
              size="sm"
              value={contentLocale}
              onChange={setContentLocale}
              items={locales.map((l) => ({ value: l, label: localeMeta[l].short }))}
            />
            <p className="text-body-s text-ink-400">{d.translationsHint}</p>
          </div>
          {/* Inputs for other languages stay registered (values kept) — only the active one is mounted */}
          <div key={contentLocale} lang={localeMeta[contentLocale].htmlLang} className="flex flex-col gap-5">
            <Input
              label={`${d.subtitle} · ${localeMeta[contentLocale].short}`}
              placeholder={contentLocale === locale ? d.subtitlePlaceholder : undefined}
              maxLength={PROJECT_LIMITS.subtitle}
              error={errors.subtitle?.[contentLocale]?.message}
              {...register(`subtitle.${contentLocale}`)}
            />
            <Input
              label={`${d.category} · ${localeMeta[contentLocale].short}`}
              placeholder={contentLocale === locale ? d.categoryPlaceholder : undefined}
              maxLength={PROJECT_LIMITS.category}
              error={errors.category?.[contentLocale]?.message}
              {...register(`category.${contentLocale}`)}
            />
            <Input
              label={`${d.summary} · ${localeMeta[contentLocale].short}`}
              placeholder={contentLocale === locale ? d.summaryPlaceholder : undefined}
              maxLength={PROJECT_LIMITS.summary}
              error={errors.summary?.[contentLocale]?.message}
              {...register(`summary.${contentLocale}`)}
            />
          </div>
        </div>

        <Controller
          control={control}
          name="tags"
          render={({ field }) => (
            <TagInput
              label={d.tags}
              value={field.value}
              onChange={field.onChange}
              placeholder={d.tagsPlaceholder}
              removeLabel={(tag) => interpolate(d.removeTag, { tag })}
              maxLength={PROJECT_LIMITS.tag}
              error={errors.tags?.message}
              disabled={readOnly}
            />
          )}
        />

        <Toggle label={d.featured} {...register("featured")} />
      </fieldset>

      {apiError && <Notice tone="error">{apiError}</Notice>}

      {canManage && (
        <div className="sticky bottom-0 z-10 -mx-7 flex flex-col gap-3 border-t border-ink-700 bg-ink-950 px-7 pt-5 pb-5">
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              variant="ghost"
              size="md"
              arrow={false}
              className="ml-auto"
              disabled={busy}
              onClick={() => void save("draft")()}
            >
              {currentStatus === "published" ? d.moveToDraft : d.saveDraft}
            </Button>
            <Button
              variant="accent"
              size="md"
              disabled={busy}
              icon={busy ? <Spinner /> : undefined}
              onClick={() => void save("published")()}
            >
              {busy ? d.saving : currentStatus === "published" ? d.saveChanges : d.publish}
            </Button>
          </div>
          {project && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleteState.isLoading}
              className={cn(
                "self-start text-label-s transition-colors",
                confirmDelete ? "text-coral-500" : "text-ink-400 hover:text-coral-500",
              )}
            >
              {confirmDelete ? d.confirmDelete : d.delete}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
