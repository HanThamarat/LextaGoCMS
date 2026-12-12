"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/ToastProvider";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { leadSchema, type LeadFormValues } from "@/lib/validation/lead";
import { useAddLeadMutation, useDeleteLeadMutation, useMoveLeadMutation, useUpdateLeadMutation } from "@/store/leads/leadsApi";
import { LEAD_LIMITS, LEAD_SOURCES, LEAD_STAGES, type Lead, type LeadStage } from "@/store/leads/types";
import { EditDrawer } from "./EditDrawer";

/** Field the backend blames for an error code → shown under that field instead of the banner. */
const FIELD_FOR_CODE: Partial<Record<string, keyof LeadFormValues>> = {
  lead_name_required: "name",
  invalid_email: "email",
  lead_scope_required: "scope",
  invalid_source: "source",
  invalid_stage: "stage",
  invalid_budget: "budget",
};

function toFormValues(lead: Lead | null, stage: LeadStage): LeadFormValues {
  return {
    name: lead?.name ?? "",
    email: lead?.email ?? "",
    scope: lead?.scope ?? "",
    source: lead?.source ?? "website",
    stage: lead?.stage ?? stage,
    budget: lead?.budget != null ? String(lead.budget) : "",
    notes: lead?.notes ?? "",
  };
}

/**
 * Add / edit drawer for a lead (no Figma frame — built from the Edit project drawer pattern).
 * `lead = null` creates in `initialStage`. Read-only without leads:manage. The Stage select is the
 * keyboard / touch way to move a card between columns.
 */
export function LeadEditor({
  open,
  lead,
  initialStage,
  canManage,
  t,
  onClose,
}: {
  open: boolean;
  lead: Lead | null;
  initialStage: LeadStage;
  canManage: boolean;
  t: Dictionary["admin"];
  onClose: () => void;
}) {
  const d = t.leads.drawer;
  return (
    <EditDrawer open={open} onClose={onClose} title={lead ? d.editTitle : d.createTitle} closeLabel={d.close}>
      {/* key: fresh form state per lead */}
      <LeadForm key={lead?.id ?? "new"} lead={lead} initialStage={initialStage} canManage={canManage} t={t} onClose={onClose} />
    </EditDrawer>
  );
}

function LeadForm({
  lead,
  initialStage,
  canManage,
  t,
  onClose,
}: {
  lead: Lead | null;
  initialStage: LeadStage;
  canManage: boolean;
  t: Dictionary["admin"];
  onClose: () => void;
}) {
  const d = t.leads.drawer;
  const formId = useId();
  const toast = useToast();
  const schema = useMemo(() => leadSchema(t.leads.validation), [t.leads.validation]);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LeadFormValues>({ resolver: zodResolver(schema), defaultValues: toFormValues(lead, initialStage) });
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [addLead, addState] = useAddLeadMutation();
  const [updateLead, updateState] = useUpdateLeadMutation();
  const [moveLead, moveState] = useMoveLeadMutation();
  const [deleteLead, deleteState] = useDeleteLeadMutation();
  const busy = addState.isLoading || updateState.isLoading || moveState.isLoading;

  useEffect(() => {
    if (!confirmDelete) return;
    const timer = setTimeout(() => setConfirmDelete(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmDelete]);

  const showApiError = (err: unknown) => {
    const code = toApiError(err).code;
    const field = FIELD_FOR_CODE[code];
    const message = errorMessage(t.errors, code);
    if (field) setError(field, { message });
    else setApiError(message);
  };

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);
    const body = {
      name: values.name,
      email: values.email,
      scope: values.scope,
      source: values.source,
      budget: values.budget === "" ? null : Number(values.budget),
      notes: values.notes === "" ? null : values.notes,
    };
    if (!lead) {
      const added = await addLead({ ...body, stage: values.stage });
      if ("error" in added) return showApiError(added.error);
      toast.show({ tone: "success", title: d.toast.added });
      return onClose();
    }
    const updated = await updateLead({ id: lead.id, ...body });
    if ("error" in updated) return showApiError(updated.error);
    if (values.stage !== lead.stage) {
      const moved = await moveLead({ id: lead.id, stage: values.stage });
      if ("error" in moved) return showApiError(moved.error);
    }
    toast.show({ tone: "success", title: d.toast.saved });
    onClose();
  });

  const onDelete = async () => {
    if (!lead) return;
    if (!confirmDelete) return setConfirmDelete(true);
    const result = await deleteLead(lead.id);
    if ("error" in result) return showApiError(result.error);
    toast.show({ tone: "success", title: d.toast.deleted });
    onClose();
  };

  return (
    <form id={formId} noValidate onSubmit={onSubmit} className={cn("flex flex-col gap-6", !canManage && "pb-6")}>
      {!canManage && <Notice>{d.readOnly}</Notice>}

      <fieldset disabled={!canManage} className="flex min-w-0 flex-col gap-6">
        <Input label={d.name} placeholder={d.namePlaceholder} maxLength={LEAD_LIMITS.name} error={errors.name?.message} data-autofocus {...register("name")} />
        <Input
          label={d.email}
          type="email"
          autoComplete="off"
          placeholder={d.emailPlaceholder}
          maxLength={LEAD_LIMITS.email}
          error={errors.email?.message}
          {...register("email")}
        />
        <Textarea label={d.scope} rows={3} placeholder={d.scopePlaceholder} maxLength={LEAD_LIMITS.scope} error={errors.scope?.message} {...register("scope")} />
        <div className="grid gap-6 sm:grid-cols-2">
          <Controller
            control={control}
            name="source"
            render={({ field }) => (
              <Select
                label={d.source}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                options={LEAD_SOURCES.map((value) => ({ value, label: t.sources[value] }))}
                error={errors.source?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="stage"
            render={({ field }) => (
              <Select
                label={d.stage}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                options={LEAD_STAGES.map((value) => ({ value, label: t.leads.columns[value] }))}
                error={errors.stage?.message}
              />
            )}
          />
        </div>
        <Input
          label={d.budget}
          inputMode="numeric"
          placeholder={d.budgetPlaceholder}
          hint={d.budgetHint}
          error={errors.budget?.message}
          {...register("budget")}
        />
        <Textarea label={d.notes} rows={4} placeholder={d.notesPlaceholder} hint={d.notesHint} maxLength={LEAD_LIMITS.notes} error={errors.notes?.message} {...register("notes")} />
      </fieldset>

      {apiError && <Notice tone="error">{apiError}</Notice>}

      {canManage && (
        <div className="sticky bottom-0 z-10 -mx-7 flex flex-col gap-3 border-t border-ink-700 bg-ink-950 px-7 pt-5 pb-5">
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button variant="ghost" size="md" arrow={false} disabled={busy} onClick={onClose}>
              {d.cancel}
            </Button>
            <Button type="submit" variant="accent" size="md" disabled={busy} icon={busy ? <Spinner /> : undefined}>
              {busy ? d.saving : lead ? d.save : d.create}
            </Button>
          </div>
          {lead && (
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
