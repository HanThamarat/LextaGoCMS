"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { JSONContent } from "@tiptap/core";
import { useEffect, useId, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dialog } from "@/components/ui/Dialog";
import { CheckCircleIcon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { TagInput } from "@/components/ui/TagInput";
import { useToast } from "@/components/ui/ToastProvider";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { workTaskSchema, type WorkTaskFormValues } from "@/lib/validation/work";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  WORK_COLORS,
  WORK_COLOR_CLASSES,
  WORK_LIMITS,
  type TaskStatus,
  type WorkPerson,
  type WorkProjectSummary,
  type WorkTask,
} from "@/store/work/types";
import {
  useCreateWorkTaskMutation,
  useDeleteWorkTaskMutation,
  useMoveWorkTaskMutation,
  useUpdateWorkTaskMutation,
} from "@/store/work/workApi";

import { TaskDescriptionEditor } from "./TaskDescriptionEditor";

const FIELD_FOR_CODE: Partial<Record<string, keyof WorkTaskFormValues>> = {
  work_title_required: "title",
  work_invalid_priority: "priority",
  work_invalid_status: "status",
  work_invalid_person: "assigneeId",
  work_invalid_color: "color",
  work_invalid_date: "startDate",
  work_dates_order: "dueDate",
  work_invalid_labels: "labels",
  work_too_many_labels: "labels",
};

/** What the drawer opens with: an existing task, or a blank one with a column / due day / project preset. */
export interface TaskDraft {
  task: WorkTask | null;
  projectId: string;
  status?: TaskStatus;
  dueDate?: string;
}

/**
 * Create / edit a task — a Jira-style modal: title + rich-text description on the left, fields on the right.
 * `projects` lets a new task pick its project (calendar of all projects); on the board the project is fixed.
 * The Status select is the keyboard / touch way to move a card.
 */
export function TaskEditor({
  open,
  draft,
  projects,
  fixedProject,
  people,
  canManage,
  locale,
  t,
  errors,
  editorLabels,
  onClose,
}: {
  open: boolean;
  draft: TaskDraft | null;
  projects: WorkProjectSummary[];
  /** Hide the project select (board of one project). */
  fixedProject: boolean;
  people: WorkPerson[];
  canManage: boolean;
  locale: Locale;
  t: Dictionary["admin"]["work"];
  errors: Dictionary["admin"]["errors"];
  /** Toolbar + link labels of the rich-text editor (shared with the blog editor). */
  editorLabels: Dictionary["admin"]["blog"]["editor"];
  onClose: () => void;
}) {
  const d = t.task;
  const project = draft ? projects.find((p) => p.id === draft.projectId) : undefined;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="xl"
      title={draft?.task ? d.editTitle : d.createTitle}
      subtitle={draft?.task && project ? `${project.key}-${draft.task.number}` : undefined}
      icon={<CheckCircleIcon size={22} />}
      closeLabel={d.close}
    >
      {draft && (
        <TaskForm
          key={draft.task?.id ?? "new"}
          draft={draft}
          projects={projects}
          fixedProject={fixedProject}
          people={people}
          canManage={canManage}
          locale={locale}
          t={t}
          errors={errors}
          editorLabels={editorLabels}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

function TaskForm({
  draft,
  projects,
  fixedProject,
  people,
  canManage,
  locale,
  t,
  errors,
  editorLabels,
  onClose,
}: {
  draft: TaskDraft;
  projects: WorkProjectSummary[];
  fixedProject: boolean;
  people: WorkPerson[];
  canManage: boolean;
  locale: Locale;
  t: Dictionary["admin"]["work"];
  errors: Dictionary["admin"]["errors"];
  editorLabels: Dictionary["admin"]["blog"]["editor"];
  onClose: () => void;
}) {
  const d = t.task;
  const { task } = draft;
  const formId = useId();
  const toast = useToast();
  const schema = useMemo(() => workTaskSchema(t.validation), [t.validation]);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors: formErrors },
  } = useForm<WorkTaskFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      projectId: draft.projectId,
      title: task?.title ?? "",
      status: task?.status ?? draft.status ?? "todo",
      priority: task?.priority ?? "medium",
      assigneeId: task?.assigneeId ?? "",
      color: task?.color ?? "",
      labels: task?.labels ?? [],
      startDate: task?.startDate ?? "",
      dueDate: task?.dueDate ?? draft.dueDate ?? "",
    },
  });
  const startDate = useWatch({ control, name: "startDate" });
  const projectId = useWatch({ control, name: "projectId" });
  const projectColor = projects.find((p) => p.id === projectId)?.color ?? "indigo";
  const [description, setDescription] = useState<JSONContent | null>(task?.description ?? null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [createTask, createState] = useCreateWorkTaskMutation();
  const [updateTask, updateState] = useUpdateWorkTaskMutation();
  const [moveTask, moveState] = useMoveWorkTaskMutation();
  const [deleteTask, deleteState] = useDeleteWorkTaskMutation();
  const busy = createState.isLoading || updateState.isLoading || moveState.isLoading;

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
      title: v.title,
      description,
      priority: v.priority,
      assigneeId: v.assigneeId === "" ? null : v.assigneeId,
      color: v.color === "" ? null : v.color,
      labels: v.labels,
      startDate: v.startDate === "" ? null : v.startDate,
      dueDate: v.dueDate === "" ? null : v.dueDate,
    };
    if (!task) {
      const created = await createTask({ projectId: v.projectId, status: v.status, ...body });
      if ("error" in created) return showApiError(created.error);
      toast.show({ tone: "success", title: d.toast.created });
      return onClose();
    }
    const updated = await updateTask({ id: task.id, ...body });
    if ("error" in updated) return showApiError(updated.error);
    if (v.status !== task.status) {
      const moved = await moveTask({ id: task.id, status: v.status });
      if ("error" in moved) return showApiError(moved.error);
    }
    toast.show({ tone: "success", title: d.toast.saved });
    onClose();
  });

  const onDelete = async () => {
    if (!task) return;
    if (!confirmDelete) return setConfirmDelete(true);
    const result = await deleteTask(task.id);
    if ("error" in result) return showApiError(result.error);
    toast.show({ tone: "success", title: d.toast.deleted });
    onClose();
  };

  return (
    <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-6 compact:gap-4">
      {!canManage && <Notice>{d.readOnly}</Notice>}

      <fieldset disabled={!canManage} className="grid min-w-0 gap-8 compact:gap-5 lg:grid-cols-[minmax(0,1fr)_248px]">
        <div className="flex min-w-0 flex-col gap-6 compact:gap-4">
          {!task && !fixedProject && (
            <Controller
              control={control}
              name="projectId"
              render={({ field }) => (
                <Select
                  label={d.project}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  options={projects.map((p) => ({ value: p.id, label: `${p.key} · ${p.name}` }))}
                />
              )}
            />
          )}
          <Input label={d.title} placeholder={d.titlePlaceholder} maxLength={WORK_LIMITS.title} error={formErrors.title?.message} data-autofocus {...register("title")} />
          <TaskDescriptionEditor
            value={task?.description ?? null}
            editable={canManage}
            label={d.description}
            placeholder={d.descriptionPlaceholder}
            labels={editorLabels}
            onChange={setDescription}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-5 compact:gap-3.5 lg:border-l lg:border-ink-700 lg:pl-8 compact:lg:pl-5">
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                label={d.status}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                options={TASK_STATUSES.map((value) => ({ value, label: t.columns[value] }))}
              />
            )}
          />
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select
                label={d.priority}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                options={TASK_PRIORITIES.map((value) => ({ value, label: t.priorities[value] }))}
              />
            )}
          />
          <Controller
            control={control}
            name="assigneeId"
            render={({ field }) => (
              <Select
                label={d.assignee}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                options={[{ value: "", label: d.unassigned }, ...people.map((p) => ({ value: p.id, label: p.name }))]}
                error={formErrors.assigneeId?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <div role="group" aria-label={d.color} className="flex flex-col gap-2">
                <span className="text-label-s text-ink-300">{d.color}</span>
                <div className="flex flex-wrap gap-2">
                  {(["", ...WORK_COLORS] as const).map((c) => {
                    const selected = field.value === c;
                    const label = c === "" ? d.colorDefault : t.colors[c];
                    return (
                      <button
                        key={c || "default"}
                        type="button"
                        title={label}
                        aria-label={label}
                        aria-pressed={selected}
                        onClick={() => field.onChange(c)}
                        className={cn(
                          "grid size-8 place-items-center rounded-md border transition-colors compact:size-7",
                          c === "" && "border-dashed",
                          selected ? "border-paper-50" : "border-ink-600 hover:border-ink-400",
                        )}
                      >
                        <span className={cn("size-4 rounded-sm compact:size-3.5", WORK_COLOR_CLASSES[c === "" ? projectColor : c].dot)} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          />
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
          <Controller
            control={control}
            name="labels"
            render={({ field }) => (
              <TagInput
                label={d.labels}
                value={field.value}
                onChange={field.onChange}
                placeholder={d.labelsPlaceholder}
                removeLabel={(tag) => d.removeLabel.replace("{tag}", tag)}
                maxLength={WORK_LIMITS.label}
                error={formErrors.labels?.message}
              />
            )}
          />
        </div>
      </fieldset>

      {apiError && <Notice tone="error">{apiError}</Notice>}

      {canManage && (
        <div className="sticky -bottom-7 compact:-bottom-5 z-10 -mx-7 compact:-mx-5 -mb-7 compact:-mb-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink-700 bg-ink-950 px-7 compact:px-5 py-5 compact:py-3">
          {task ? (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleteState.isLoading}
              className={cn("text-label-s transition-colors", confirmDelete ? "text-coral-500" : "text-ink-400 hover:text-coral-500")}
            >
              {confirmDelete ? d.confirmDelete : d.delete}
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="md" arrow={false} disabled={busy} onClick={onClose}>
              {d.cancel}
            </Button>
            <Button type="submit" variant="accent" size="md" disabled={busy} icon={busy ? <Spinner /> : undefined}>
              {busy ? d.saving : task ? d.save : d.create}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
