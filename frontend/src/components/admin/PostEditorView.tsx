"use client";

import type { JSONContent } from "@tiptap/core";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CategoryTag } from "@/components/ui/CategoryTag";
import { HeadlineInput } from "@/components/ui/HeadlineInput";
import { ArrowLeftIcon, CheckCircleIcon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/ToastProvider";
import { postStatusBadge } from "@/data/admin";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { formatLongDate, formatTime, fromLocalInputValue, toLocalInputValue } from "@/lib/date";
import { interpolate } from "@/lib/format";
import { adminPaths } from "@/lib/site";
import { slugify } from "@/lib/slug";
import { postImageProblem, postSettingsSchema, type PostSettingsValues } from "@/lib/validation/post";
import { countWords } from "@/lib/words";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { useListProjectsQuery } from "@/store/projects/projectsApi";
import {
  useDeletePostMutation,
  useGetPostQuery,
  useRemovePostCoverMutation,
  useUploadPostCoverMutation,
  useUploadPostImageMutation,
} from "@/store/posts/postsApi";
import type { Post, PostStatus } from "@/store/posts/types";
import { usePostAutosave } from "@/store/posts/usePostAutosave";
import { RichTextEditor } from "./editor/RichTextEditor";
import { PanelEmpty } from "./Panel";
import { PostCover } from "./PostCover";
import { PostSettings } from "./PostSettings";

type FieldName = keyof PostSettingsValues;

/** Figma: Admin · Blog editor (12:7563 / 12:8304). Loads the post, then hands it to `PostEditor`, which owns the live state. */
export function PostEditorView({ id, locale, t }: { id: string; locale: Locale; t: Dictionary["admin"] }) {
  const e = t.blog.editor;
  const { data: post, error, isLoading, refetch } = useGetPostQuery(id);

  if (post) return <PostEditor key={post.id} post={post} locale={locale} t={t} />;

  const code = error ? toApiError(error).code : null;
  return (
    <>
      <AdminTopbar title={e.title} />
      <main className="p-5 lg:p-8">
        {isLoading ? (
          <div className="grid place-items-center py-24">
            <Spinner className="size-6 text-indigo-ink" />
          </div>
        ) : code === "post_not_found" ? (
          <PanelEmpty action={<Button size="md" href={adminPaths.blog(locale)}>{e.backToList}</Button>}>{e.notFound}</PanelEmpty>
        ) : (
          <Notice tone="error" title={e.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {error ? errorMessage(t.errors, code ?? "") : null}
              <button type="button" onClick={refetch} className="text-label-s text-indigo-ink underline underline-offset-4">
                {t.retry}
              </button>
            </span>
          </Notice>
        )}
      </main>
    </>
  );
}

const pickMeta = (p: Post) => ({
  status: p.status,
  publishedAt: p.publishedAt,
  slug: p.slug,
  coverUrl: p.coverUrl,
  authorName: p.authorName,
  project: p.project,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

/** The slug follows the title only while it's still the auto-made one and the post was never live. */
function followsTitle(p: Post): boolean {
  const live = p.publishedAt !== null && new Date(p.publishedAt) <= new Date();
  if (p.status !== "draft" || live) return false;
  const base = slugify(p.title);
  return p.slug === base || new RegExp(`^${base}-\\d+$`).test(p.slug) || /^(untitled-post|post)(-\d+)?$/.test(p.slug);
}

/** Tomorrow 09:00 in the browser's time zone — the default when switching a post to "Scheduled". */
function tomorrowMorning(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}

function PostEditor({ post, locale, t }: { post: Post; locale: Locale; t: Dictionary["admin"] }) {
  const b = t.blog;
  const e = b.editor;
  const router = useRouter();
  const toast = useToast();
  const canManage = useAppSelector((s) => selectCan(s, "blog", "manage"));

  const [meta, setMeta] = useState(() => pickMeta(post));
  const [words, setWords] = useState(post.wordCount);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  /** The slug follows the title (server-derived) until the user types their own. */
  const [slugAuto, setSlugAuto] = useState(() => followsTitle(post));

  const schema = useMemo(() => postSettingsSchema(e.validation), [e.validation]);
  const {
    register,
    control,
    trigger,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<PostSettingsValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      category: post.category,
      projectId: post.projectId ?? "",
      tags: post.tags,
      publishDate: toLocalInputValue(post.publishedAt),
      showFastworkCta: post.showFastworkCta,
      featured: post.featured,
    },
  });
  const [title, category] = useWatch({ control, name: ["title", "category"] });

  const autosave = usePostAutosave(post.id, (saved) => {
    setMeta(pickMeta(saved));
    // the server derives the slug from the title (and avoids clashes) while it follows the title
    if (slugAuto && saved.slug !== getValues("slug")) setValue("slug", saved.slug);
    if (saved.status !== "draft") setSlugAuto(false);
    setValue("publishDate", toLocalInputValue(saved.publishedAt));
  });

  // Needs projects:view — without it the list is empty and only the current link is offered
  const { data: allProjects = [] } = useListProjectsQuery();
  const projectOptions = useMemo(() => {
    const options = allProjects.map((p) => ({ id: p.id, title: p.title }));
    return meta.project && !options.some((p) => p.id === meta.project!.id) ? [{ id: meta.project.id, title: meta.project.title }, ...options] : options;
  }, [allProjects, meta.project]);

  const [uploadCover, coverState] = useUploadPostCoverMutation();
  const [removeCover, removeState] = useRemovePostCoverMutation();
  const [uploadImage] = useUploadPostImageMutation();
  const [deletePost, deleteState] = useDeletePostMutation();

  useEffect(() => {
    if (!confirmDelete) return;
    const timer = setTimeout(() => setConfirmDelete(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmDelete]);

  const fail = (err: unknown) => setActionError(errorMessage(t.errors, toApiError(err).code));

  /** A settings field changed: validate it, then queue the matching patch. */
  const onFieldChange = async (name: FieldName) => {
    if (!(await trigger(name))) return;
    const v = getValues();
    switch (name) {
      case "title":
        autosave.queue(slugAuto ? { title: v.title.trim(), slug: "" } : { title: v.title.trim() });
        break;
      case "slug":
        setSlugAuto(v.slug.trim() === "" && meta.status === "draft");
        autosave.queue({ slug: v.slug.trim() });
        break;
      case "publishDate":
        autosave.queue({ publishedAt: fromLocalInputValue(v.publishDate) });
        break;
      case "excerpt":
        autosave.queue({ excerpt: v.excerpt.trim() });
        break;
      case "category":
        autosave.queue({ category: v.category });
        break;
      case "projectId":
        autosave.queue({ projectId: v.projectId || null });
        break;
      case "tags":
        autosave.queue({ tags: v.tags });
        break;
      case "showFastworkCta":
        autosave.queue({ showFastworkCta: v.showFastworkCta });
        break;
      case "featured":
        autosave.queue({ featured: v.featured });
        break;
    }
  };

  /** Status select + Publish button. Scheduled = published + a future date. */
  const changeStatus = async (next: PostStatus) => {
    if (next === meta.status || !canManage) return;
    setActionError(null);
    if (next === "draft") autosave.queue({ status: "draft" });
    else if (next === "published") autosave.queue({ status: "published", publishedAt: new Date().toISOString() });
    else {
      const planned = fromLocalInputValue(getValues("publishDate"));
      const when = planned && new Date(planned) > new Date() ? planned : tomorrowMorning();
      setValue("publishDate", toLocalInputValue(when));
      autosave.queue({ status: "published", publishedAt: when });
    }
    const saved = await autosave.flush();
    if (saved) toast.show({ tone: "success", title: e.toast[saved.status === "draft" ? "movedToDraft" : saved.status === "scheduled" ? "scheduled" : "published"] });
  };

  const planned = useWatch({ control, name: "publishDate" });
  const plannedInFuture = (() => {
    const iso = fromLocalInputValue(planned);
    return iso !== null && new Date(iso) > new Date();
  })();
  const onPublish = () => void changeStatus(meta.status === "draft" ? (plannedInFuture ? "scheduled" : "published") : "draft");

  const onDelete = async () => {
    if (!confirmDelete) return setConfirmDelete(true);
    autosave.discard();
    const result = await deletePost(post.id);
    if ("error" in result) return fail(result.error);
    toast.show({ tone: "success", title: e.toast.deleted });
    router.push(adminPaths.blog(locale));
  };

  const pickCover = async (file: File) => {
    const problem = postImageProblem(file, e.validation);
    setCoverError(problem);
    if (problem) return;
    const result = await uploadCover({ id: post.id, file });
    if ("error" in result) return setCoverError(errorMessage(t.errors, toApiError(result.error).code));
    setMeta((m) => ({ ...m, coverUrl: result.data.coverUrl }));
  };
  const dropCover = async () => {
    const result = await removeCover(post.id);
    if ("error" in result) return setCoverError(errorMessage(t.errors, toApiError(result.error).code));
    setCoverError(null);
    setMeta((m) => ({ ...m, coverUrl: null }));
  };

  /** Inline article images — validated + uploaded here, the editor gets the URL back. */
  const uploadBodyImage = async (file: File) => {
    const problem = postImageProblem(file, e.validation);
    if (problem) {
      toast.show({ tone: "error", title: problem });
      return null;
    }
    const result = await uploadImage(file);
    if ("error" in result) {
      toast.show({ tone: "error", title: errorMessage(t.errors, toApiError(result.error).code) });
      return null;
    }
    return result.data.url;
  };

  const onBodyChange = (doc: JSONContent, text: string) => {
    setWords(countWords(text));
    autosave.queue({ body: doc });
  };

  const readMinutes = Math.max(1, Math.ceil(words / 200));
  const saveLabel =
    autosave.state === "saving"
      ? e.saving
      : autosave.state === "error"
        ? e.saveFailed
        : interpolate(e.saved, { time: formatTime(autosave.savedAt ?? meta.updatedAt, locale) });
  const publishLabel = meta.status === "draft" ? (plannedInFuture ? e.schedule : e.publish) : e.moveToDraft;
  const when = meta.publishedAt ?? meta.createdAt;

  return (
    <>
      <AdminTopbar
        title={e.title}
        subtitle={
          <nav aria-label={e.breadcrumbRoot} className="flex min-w-0 items-center gap-2">
            <Link href={adminPaths.blog(locale)} className="shrink-0 transition-colors hover:text-paper-50">
              {e.breadcrumbRoot}
            </Link>
            <span aria-hidden>›</span>
            <span className="truncate" aria-current="page">
              {title || b.untitled}
            </span>
          </nav>
        }
        actions={
          canManage && (
            <Button
              size="md"
              variant={meta.status === "draft" ? "primary" : "secondary"}
              disabled={autosave.state === "saving"}
              icon={autosave.state === "saving" ? <Spinner /> : undefined}
              onClick={onPublish}
            >
              {publishLabel}
            </Button>
          )
        }
      />
      <main className="grid items-start gap-6 p-5 lg:p-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          {!canManage && <Notice>{e.readOnly}</Notice>}
          {actionError && <Notice tone="error">{actionError}</Notice>}
          <section className="min-h-144 rounded-lg border border-ink-700 bg-ink-900">
            <RichTextEditor
              content={post.body}
              editable={canManage}
              labels={e}
              uploadImage={uploadBodyImage}
              onChange={onBodyChange}
              header={
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ink-700 px-5 py-3">
                  <Link
                    href={adminPaths.blog(locale)}
                    className="inline-flex items-center gap-2 text-label-s text-ink-300 transition-colors hover:text-paper-50"
                  >
                    <ArrowLeftIcon size={14} />
                    {e.back}
                  </Link>
                  <Badge status={postStatusBadge[meta.status]}>{b.status[meta.status]}</Badge>
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1.5 text-label-s ${autosave.state === "error" ? "text-coral-500" : "text-mint-500"}`}
                  >
                    {autosave.state === "saving" ? <Spinner className="size-3.5" /> : autosave.state === "error" ? null : <CheckCircleIcon size={14} />}
                    {saveLabel}
                  </span>
                  <span className="ml-auto text-label-s text-ink-400">{interpolate(e.wordsRead, { words, minutes: readMinutes })}</span>
                </div>
              }
            >
              <div className="flex flex-col gap-5">
                <PostCover
                  coverUrl={meta.coverUrl}
                  busy={coverState.isLoading || removeState.isLoading}
                  disabled={!canManage}
                  error={coverError}
                  labels={e.cover}
                  onPick={(file) => void pickCover(file)}
                  onRemove={() => void dropCover()}
                />
                <div className="flex flex-wrap items-center gap-3 text-body-s text-ink-400">
                  <CategoryTag label={b.categories[category]} highlight={category === "fastwork"} />
                  <span>
                    {meta.authorName} · {formatLongDate(when, locale)}
                    {meta.project ? ` · ${meta.project.title}` : ""}
                  </span>
                </div>
                <HeadlineInput
                  label={e.titleLabel}
                  placeholder={e.titlePlaceholder}
                  maxLength={150}
                  readOnly={!canManage}
                  error={errors.title?.message}
                  onFocus={(ev) => {
                    if (ev.currentTarget.value === b.untitled) ev.currentTarget.select();
                  }}
                  {...register("title", { onChange: () => void onFieldChange("title") })}
                />
              </div>
              <div className="h-6" />
            </RichTextEditor>
          </section>
        </div>

        <PostSettings
          t={b}
          status={meta.status}
          projects={projectOptions}
          disabled={!canManage}
          register={register}
          control={control}
          errors={errors}
          onFieldChange={(name) => void onFieldChange(name)}
          onStatusChange={(next) => void changeStatus(next)}
          confirmDelete={confirmDelete}
          deleting={deleteState.isLoading}
          onDelete={() => void onDelete()}
        />
      </main>
    </>
  );
}
