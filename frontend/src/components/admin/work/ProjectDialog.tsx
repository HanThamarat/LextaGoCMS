"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dialog } from "@/components/ui/Dialog";
import { FolderIcon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/ToastProvider";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { workProjectSchema, type WorkProjectFormValues } from "@/lib/validation/work";
import {
  WORK_COLORS,
  WORK_COLOR_CLASSES,
  WORK_LIMITS,
  WORK_PROJECT_STATUSES,
  type WorkProject,
} from "@/store/work/types";
import {
  useCreateWorkProjectMutation,
  useDeleteWorkProjectMutation,
  useListWorkPeopleQuery,
  useUpdateWorkProjectMutation,
} from "@/store/work/workApi";

const FIELD_FOR_CODE: Partial<Record<string, keyof WorkProjectFormValues>> = {
  work_name_required: "name",
  work_key_invalid: "key",
  work_key_taken: "key",
  work_invalid_color: "color",
  work_invalid_status: "status",
  work_invalid_person: "leadId",
  work_invalid_date: "startDate",
  work_dates_order: "dueDate",
};

const toValues = (p: WorkProject | null): WorkProjectFormValues => ({
  name: p?.name ?? "",
  key: p?.key ?? "",
  description: p?.description ?? "",
  color: p?.color ?? "indigo",
  status: p?.status ?? "active",
  leadId: p?.leadId ?? "",
  startDate: p?.startDate ?? "",
  dueDate: p?.dueDate ?? "",
});

/** Derives a key from the name while the user hasn't typed one: "Lae Lay Grill" → "LLG". */
const suggestKey = (name: string) => {
  const words = name.toUpperCase().replace(/[^A-Z0-9 ]/g, "").split(/\s+/).filter(Boolean);
  const key = words.length > 1 ? words.map((w) => w[0]).join("") : (words[0] ?? "");
  return /^[A-Z]/.test(key) ? key.slice(0, 4) : "";
};

/** Create (project = null) or edit a work project. Mounted only while open → fresh form each time. */
export function ProjectDialog({
  open,
  project,
  canManage,
  locale,
  t,
  errors,
  onClose,
  onDeleted,
}: {
  open: boolean;
  project: WorkProject | null;
  canManage: boolean;
  locale: Locale;
  t: Dictionary["admin"]["work"];
  errors: Dictionary["admin"]["errors"];
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const d = t.dialog;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={project ? d.editTitle : d.createTitle}
      subtitle={project ? undefined : d.createSubtitle}
      icon={<FolderIcon size={22} />}
      closeLabel={d.close}
    >
      <ProjectForm project={project} canManage={canManage} locale={locale} t={t} errors={errors} onClose={onClose} onDeleted={onDeleted} />
    </Dialog>
  );
}

function ProjectForm({
  project,
  canManage,
  locale,
  t,
  errors,
  onClose,
  onDeleted,
}: {
  project: WorkProject | null;
  canManage: boolean;
  locale: Locale;
  t: Dictionary["admin"]["work"];
  errors: Dictionary["admin"]["errors"];
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const d = t.dialog;
  const toast = useToast();
  const schema = useMemo(() => workProjectSchema(t.validation), [t.validation]);
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors: formErrors, dirtyFields },
  } = useForm<WorkProjectFormValues>({ resolver: zodResolver(schema), defaultValues: toValues(project) });
  const startDate = useWatch({ control, name: "startDate" });
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { data: people = [] } = useListWorkPeopleQuery();
  const [createProject, createState] = useCreateWorkProjectMutation();
  const [updateProject, updateState] = useUpdateWorkProjectMutation();
  const [deleteProject, deleteState] = useDeleteWorkProjectMutation();
  const busy = createState.isLoading || updateState.isLoading;

  useEffect(() => {
    if (!confirmDelete) return;
    const timer = setTimeout(() => setConfirmDelete(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmDelete]);

  const showApiError = (err: unknown) => {
    const code = toApiError(err).code;
    const field = FIELD_FOR_CODE[code];
    const message = errorMessage(errors, code);
    if (field) setError(field, { message });
    else setApiError(message);
  };

  const onSubmit = handleSubmit(async (v) => {
    setApiError(null);
    const body = {
      name: v.name,
      description: v.description === "" ? null : v.description,
      color: v.color,
      status: v.status,
      leadId: v.leadId === "" ? null : v.leadId,
      startDate: v.startDate === "" ? null : v.startDate,
      dueDate: v.dueDate === "" ? null : v.dueDate,
    };
    if (!project) {
      const key = v.key || suggestKey(v.name);
      if (!/^[A-Z][A-Z0-9]{1,5}$/.test(key)) return setError("key", { message: t.validation.keyInvalid });
      const created = await createProject({ ...body, key });
      if ("error" in created) return showApiError(created.error);
      toast.show({ tone: "success", title: d.toast.created });
      return onClose();
    }
    const updated = await updateProject({ id: project.id, ...body });
    if ("error" in updated) return showApiError(updated.error);
    toast.show({ tone: "success", title: d.toast.saved });
    onClose();
  });

  const onDelete = async () => {
    if (!project) return;
    if (!confirmDelete) return setConfirmDelete(true);
    const result = await deleteProject(project.id);
    if ("error" in result) return showApiError(result.error);
    toast.show({ tone: "success", title: d.toast.deleted });
    onClose();
    onDeleted?.();
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6 compact:gap-4">
      <div className="flex flex-col gap-5 compact:gap-3.5">
        {!canManage && <Notice>{t.task.readOnly}</Notice>}
        <fieldset disabled={!canManage} className="flex min-w-0 flex-col gap-5 compact:gap-3.5">
          <Input
            label={d.name}
            placeholder={d.namePlaceholder}
            maxLength={WORK_LIMITS.name}
            error={formErrors.name?.message}
            data-autofocus
            {...register("name", {
              onChange: (e) => {
                // Follow the name until the key is typed by hand
                if (!project && !dirtyFields.key) setValue("key", suggestKey(e.target.value), { shouldDirty: false });
              },
            })}
          />
          <Input
            label={d.key}
            placeholder={d.keyPlaceholder}
            hint={d.keyHint}
            maxLength={WORK_LIMITS.key}
            disabled={!!project}
            autoCapitalize="characters"
            error={formErrors.key?.message}
            {...register("key")}
          />
          <Textarea label={d.description} rows={3} placeholder={d.descriptionPlaceholder} maxLength={WORK_LIMITS.description} error={formErrors.description?.message} {...register("description")} />
          <div className="grid gap-5 compact:gap-3 sm:grid-cols-2">
            <Controller
              control={control}
              name="leadId"
              render={({ field }) => (
                <Select
                  label={d.lead}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  options={[{ value: "", label: d.noLead }, ...people.map((p) => ({ value: p.id, label: p.name }))]}
                  error={formErrors.leadId?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select
                  label={d.status}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  options={WORK_PROJECT_STATUSES.map((value) => ({ value, label: t.projects.status[value] }))}
                />
              )}
            />
          </div>
          <div className="grid gap-5 compact:gap-3 sm:grid-cols-2">
            <Controller
              control={control}
              name="startDate"
              render={({ field }) => (
                <DatePicker label={d.start} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} locale={locale} labels={t.datePicker} error={formErrors.startDate?.message} />
              )}
            />
            <Controller
              control={control}
              name="dueDate"
              render={({ field }) => (
                <DatePicker label={d.due} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} locale={locale} labels={t.datePicker} min={startDate || undefined} error={formErrors.dueDate?.message} />
              )}
            />
          </div>
          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <div role="group" aria-label={d.color} className="flex flex-col gap-2">
                <span className="text-label-s text-ink-300">{d.color}</span>
                <div className="flex gap-3">
                  {WORK_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      title={t.colors[c]}
                      aria-label={t.colors[c]}
                      aria-pressed={field.value === c}
                      onClick={() => field.onChange(c)}
                      className={cn(
                        "grid size-9 place-items-center rounded-full border transition-colors",
                        field.value === c ? "border-paper-50" : "border-ink-600 hover:border-ink-400",
                      )}
                    >
                      <span className={cn("size-4 rounded-full", WORK_COLOR_CLASSES[c].dot)} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          />
        </fieldset>
        {apiError && <Notice tone="error">{apiError}</Notice>}
      </div>

      {canManage && (
        <div className="flex flex-col gap-3 border-t border-ink-700 pt-5">
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button variant="ghost" size="md" arrow={false} disabled={busy} onClick={onClose}>
              {d.cancel}
            </Button>
            <Button type="submit" variant="accent" size="md" disabled={busy} icon={busy ? <Spinner /> : undefined}>
              {busy ? d.saving : project ? d.save : d.create}
            </Button>
          </div>
          {project && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleteState.isLoading}
              className={cn("self-start text-label-s transition-colors", confirmDelete ? "text-coral-500" : "text-ink-400 hover:text-coral-500")}
            >
              {confirmDelete ? d.confirmDelete : d.delete}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
