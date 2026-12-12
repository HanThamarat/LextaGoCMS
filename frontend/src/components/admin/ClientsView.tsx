"use client";

import { useState } from "react";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { useListClientsQuery, useReorderClientsMutation, useUpdateClientMutation } from "@/store/clients/clientsApi";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { ClientEditor } from "./ClientEditor";
import { ClientStripPreview } from "./ClientStripPreview";
import { ClientTable } from "./ClientTable";
import { PanelEmpty } from "./Panel";

/** null = drawer closed, "new" = add, otherwise the client id being edited. */
type Editing = null | "new" | string;

/** Admin · Clients — the logos and names in the website's "Trusted by teams at" strip. */
export function ClientsView({ t }: { t: Dictionary["admin"] }) {
  const c = t.clients;
  const canManage = useAppSelector((s) => selectCan(s, "projects", "manage"));
  const { data: clients = [], error, isLoading, refetch } = useListClientsQuery();
  const [updateClient, updateState] = useUpdateClientMutation();
  const [reorderClients, reorderState] = useReorderClientsMutation();
  const [editing, setEditing] = useState<Editing>(null);

  const editingClient = editing && editing !== "new" ? (clients.find((x) => x.id === editing) ?? null) : null;
  const actionError = updateState.error ?? reorderState.error;

  return (
    <>
      <AdminTopbar
        title={c.title}
        subtitle={c.subtitle}
        actions={
          canManage && (
            <Button size="md" onClick={() => setEditing("new")}>
              {c.new}
            </Button>
          )
        }
      />
      <main className="flex flex-col gap-6 p-5 lg:p-8">
        {actionError ? <Notice tone="error">{errorMessage(t.errors, toApiError(actionError).code)}</Notice> : null}

        {isLoading ? (
          <div className="grid place-items-center py-20">
            <Spinner className="size-6 text-indigo-400" />
          </div>
        ) : error ? (
          <Notice tone="error" title={c.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {errorMessage(t.errors, toApiError(error).code)}
              <button type="button" onClick={refetch} className="text-label-s text-indigo-300 underline underline-offset-4">
                {t.retry}
              </button>
            </span>
          </Notice>
        ) : (
          <>
            <ClientStripPreview clients={clients} t={c} />
            {clients.length === 0 ? (
              <PanelEmpty
                action={
                  canManage ? (
                    <Button size="md" onClick={() => setEditing("new")}>
                      {c.new}
                    </Button>
                  ) : undefined
                }
              >
                {c.empty}
              </PanelEmpty>
            ) : (
              <ClientTable
                clients={clients}
                canManage={canManage}
                selectedId={editing !== "new" ? editing : null}
                t={c}
                onOpen={(client) => setEditing(client.id)}
                onToggleVisible={(client, visible) => updateClient({ id: client.id, visible })}
                onReorder={(ids) => reorderClients(ids)}
              />
            )}
          </>
        )}
      </main>

      <ClientEditor
        open={editing !== null && (editing === "new" || editingClient !== null)}
        client={editingClient}
        canManage={canManage}
        t={t}
        onClose={() => setEditing(null)}
        onCreated={(client) => setEditing(client.id)}
      />
    </>
  );
}
