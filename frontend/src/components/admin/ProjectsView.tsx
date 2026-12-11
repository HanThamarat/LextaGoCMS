"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { Tabs } from "@/components/ui/Tabs";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { useListProjectsQuery, useReorderProjectsMutation, useUpdateProjectMutation } from "@/store/projects/projectsApi";
import type { Project, ProjectStatus } from "@/store/projects/types";
import { PanelEmpty } from "./Panel";
import { ProjectEditor } from "./ProjectEditor";
import { ProjectTable } from "./ProjectTable";

type Tab = "all" | ProjectStatus;
/** null = drawer closed, "new" = create, otherwise the project id being edited. */
type Editing = null | "new" | string;

/** Render inside <Suspense> (uses useSearchParams). */

/** Figma: Admin · Projects (CMS) (6:2146). */
export function ProjectsView({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  const p = t.projects;
  const canManage = useAppSelector((s) => selectCan(s, "projects", "manage"));
  const { data: projects = [], error, isLoading, refetch } = useListProjectsQuery();
  const [updateProject, updateState] = useUpdateProjectMutation();
  const [reorderProjects, reorderState] = useReorderProjectsMutation();
  const [tab, setTab] = useState<Tab>("all");
  // undefined = untouched → follow the URL (Dashboard "New project" links here with ?new=1)
  const [picked, setPicked] = useState<Editing | undefined>(undefined);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const requestedNew = canManage && searchParams.get("new") === "1";
  const editing: Editing = picked === undefined ? (requestedNew ? "new" : null) : picked;
  const setEditing = (next: Editing) => {
    setPicked(next);
    if (searchParams.has("new")) router.replace(pathname, { scroll: false });
  };

  const counts = {
    all: projects.length,
    published: projects.filter((x) => x.status === "published").length,
    draft: projects.filter((x) => x.status === "draft").length,
  };
  const visible = tab === "all" ? projects : projects.filter((x) => x.status === tab);
  const editingProject = editing && editing !== "new" ? (projects.find((x) => x.id === editing) ?? null) : null;
  const actionError = updateState.error ?? reorderState.error;

  return (
    <>
      <AdminTopbar
        title={p.title}
        subtitle={p.subtitle}
        actions={
          canManage && (
            <Button size="md" onClick={() => setEditing("new")}>
              {p.new}
            </Button>
          )
        }
      />
      <main className="flex flex-col gap-6 p-5 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Tabs
            label={p.tabsLabel}
            value={tab}
            onChange={setTab}
            items={(["all", "published", "draft"] as const).map((value) => ({ value, label: p.tabs[value], count: counts[value] }))}
          />
          {canManage && tab !== "all" && <p className="text-body-s text-ink-400">{p.reorderHint}</p>}
        </div>

        {actionError ? <Notice tone="error">{errorMessage(t.errors, toApiError(actionError).code)}</Notice> : null}

        {isLoading ? (
          <div className="grid place-items-center py-20">
            <Spinner className="size-6 text-indigo-400" />
          </div>
        ) : error ? (
          <Notice tone="error" title={p.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {errorMessage(t.errors, toApiError(error).code)}
              <button type="button" onClick={refetch} className="text-label-s text-indigo-300 underline underline-offset-4">
                {t.retry}
              </button>
            </span>
          </Notice>
        ) : visible.length === 0 ? (
          <PanelEmpty
            action={
              canManage && tab === "all" ? (
                <Button size="md" onClick={() => setEditing("new")}>
                  {p.new}
                </Button>
              ) : undefined
            }
          >
            {tab === "all" ? p.empty : p.emptyFiltered}
          </PanelEmpty>
        ) : (
          <ProjectTable
            projects={visible}
            reorderable={tab === "all"}
            canManage={canManage}
            selectedId={editing !== "new" ? editing : null}
            locale={locale}
            t={p}
            onOpen={(project: Project) => setEditing(project.id)}
            onToggleFeatured={(project, featured) => updateProject({ id: project.id, featured })}
            onReorder={(ids) => reorderProjects(ids)}
          />
        )}
      </main>

      <ProjectEditor
        open={editing !== null && (editing === "new" || editingProject !== null)}
        project={editingProject}
        canManage={canManage}
        locale={locale}
        t={t}
        onClose={() => setEditing(null)}
        onCreated={(project) => setEditing(project.id)}
      />
    </>
  );
}
