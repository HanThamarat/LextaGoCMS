"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/ToastProvider";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { clientSchema, logoProblem, type ClientFormValues } from "@/lib/validation/client";
import {
  useCreateClientMutation,
  useDeleteClientMutation,
  useRemoveClientLogoMutation,
  useUpdateClientMutation,
  useUploadClientLogoMutation,
} from "@/store/clients/clientsApi";
import { CLIENT_LIMITS, type Client } from "@/store/clients/types";
import { EditDrawer } from "./EditDrawer";
import { ImageUpload } from "./ImageUpload";

const toFormValues = (c: Client | null): ClientFormValues => ({
  name: c?.name ?? "",
  link: c?.link ?? "",
  visible: c?.visible ?? true,
});

/** Field the backend blames for an error code → shown under that field instead of the banner. */
const FIELD_FOR_CODE: Partial<Record<string, keyof ClientFormValues>> = {
  client_name_required: "name",
  invalid_link: "link",
};

/** Add / edit drawer — saves the details, then the staged logo. After adding it stays open on the new client. */
export function ClientEditor({
  open,
  client,
  canManage,
  t,
  onClose,
  onCreated,
}: {
  open: boolean;
  client: Client | null;
  canManage: boolean;
  t: Dictionary["admin"];
  onClose: () => void;
  onCreated: (client: Client) => void;
}) {
  const d = t.clients.drawer;
  return (
    <EditDrawer open={open} onClose={onClose} title={client ? d.editTitle : d.createTitle} closeLabel={d.close}>
      <ClientForm key={client?.id ?? "new"} client={client} canManage={canManage} t={t} onClose={onClose} onCreated={onCreated} />
    </EditDrawer>
  );
}

function ClientForm({
  client,
  canManage,
  t,
  onClose,
  onCreated,
}: {
  client: Client | null;
  canManage: boolean;
  t: Dictionary["admin"];
  onClose: () => void;
  onCreated: (client: Client) => void;
}) {
  const d = t.clients.drawer;
  const v = t.clients.validation;
  const formId = useId();
  const toast = useToast();
  const schema = useMemo(() => clientSchema(v), [v]);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ClientFormValues>({ resolver: zodResolver(schema), defaultValues: toFormValues(client) });

  const [pendingLogo, setPendingLogo] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [createClient, createState] = useCreateClientMutation();
  const [updateClient, updateState] = useUpdateClientMutation();
  const [uploadLogo, uploadState] = useUploadClientLogoMutation();
  const [deleteLogo, deleteLogoState] = useRemoveClientLogoMutation();
  const [deleteClient, deleteState] = useDeleteClientMutation();
  const busy = createState.isLoading || updateState.isLoading || uploadState.isLoading || deleteLogoState.isLoading;
  const readOnly = !canManage;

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

  const save = handleSubmit(async (values) => {
    setApiError(null);
    const result = client ? await updateClient({ id: client.id, ...values }) : await createClient(values);
    if ("error" in result) return showApiError(result.error);
    const saved = result.data;

    let logoFailed = false;
    if (pendingLogo) {
      const up = await uploadLogo({ id: saved.id, file: pendingLogo });
      if ("error" in up) {
        logoFailed = true;
        showApiError(up.error);
      } else setPendingLogo(null);
    } else if (removeLogo && saved.logoUrl) {
      const rm = await deleteLogo(saved.id);
      if ("error" in rm) {
        logoFailed = true;
        showApiError(rm.error);
      } else setRemoveLogo(false);
    }
    if (!logoFailed) toast.show({ tone: "success", title: client ? d.toast.saved : d.toast.added });
    if (!client) onCreated(saved);
  });

  const onDelete = async () => {
    if (!client) return;
    if (!confirmDelete) return setConfirmDelete(true);
    const result = await deleteClient(client.id);
    if ("error" in result) return showApiError(result.error);
    toast.show({ tone: "success", title: d.toast.deleted });
    onClose();
  };

  return (
    <form
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className={cn("flex flex-col gap-6", !canManage && "pb-6")}
    >
      {readOnly && <Notice>{d.readOnly}</Notice>}

      <ImageUpload
        currentUrl={removeLogo ? null : (client?.logoUrl ?? null)}
        fit="contain"
        aspectClassName="aspect-[2/1]"
        pendingFile={pendingLogo}
        disabled={readOnly}
        error={logoError}
        labels={{ upload: d.logoUpload, replace: d.logoReplace, remove: d.logoRemove, hint: d.logoHint, pending: d.logoPending }}
        onPick={(file) => {
          const problem = logoProblem(file, v);
          setLogoError(problem);
          if (!problem) {
            setPendingLogo(file);
            setRemoveLogo(false);
          }
        }}
        onRemove={() => {
          setPendingLogo(null);
          setRemoveLogo(true);
        }}
      />
      <p className="-mt-3 text-body-s text-ink-400">{d.noLogoHint}</p>

      <fieldset disabled={readOnly} className="flex flex-col gap-6">
        <Input label={d.name} placeholder={d.namePlaceholder} maxLength={CLIENT_LIMITS.name} error={errors.name?.message} {...register("name")} />
        <Input
          label={d.link}
          placeholder={d.linkPlaceholder}
          inputMode="url"
          maxLength={CLIENT_LIMITS.link}
          error={errors.link?.message}
          {...register("link")}
        />
        <Toggle label={d.visible} {...register("visible")} />
      </fieldset>

      {apiError && <Notice tone="error">{apiError}</Notice>}

      {canManage && (
        <div className="sticky bottom-0 z-10 -mx-7 flex flex-col gap-3 border-t border-ink-700 bg-ink-950 px-7 pt-5 pb-5">
          <div className="flex justify-end">
            <Button type="submit" variant="accent" size="md" disabled={busy} icon={busy ? <Spinner /> : undefined}>
              {busy ? d.saving : client ? d.save : d.add}
            </Button>
          </div>
          {client && (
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
