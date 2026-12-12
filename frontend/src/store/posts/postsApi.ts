import { api } from "../api";
import type { Post, PostInput, PostList, PostListArgs } from "./types";

type PostResponse = { post: Post };
const unwrap = (res: PostResponse) => res.post;

export const postsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Rows + tab counts + stat-card summary. Status tabs filter client-side; category/sort are server params. */
    listPosts: build.query<PostList, PostListArgs | void>({
      query: (args) => ({ url: "/posts", params: { ...(args ?? {}) } }),
      providesTags: ["Post"],
    }),
    /** The only read that includes `body`. */
    getPost: build.query<Post, string>({
      query: (id) => `/posts/${id}`,
      transformResponse: unwrap,
      providesTags: (_res, _err, id) => [{ type: "Post", id }],
      // The editor copies the post into its own state when it opens — never serve it from cache (stale body)
      keepUnusedDataFor: 0,
    }),
    createPost: build.mutation<Post, Partial<PostInput> & { title: string }>({
      query: (body) => ({ url: "/posts", method: "POST", body }),
      transformResponse: unwrap,
      invalidatesTags: [{ type: "Post", id: "LIST" }],
    }),
    /**
     * Autosave / publish / settings. Doesn't invalidate the post itself — the editor owns its live state and
     * re-reading would overwrite what is being typed. The list is refreshed.
     */
    updatePost: build.mutation<Post, { id: string } & Partial<PostInput>>({
      query: ({ id, ...body }) => ({ url: `/posts/${id}`, method: "PATCH", body }),
      transformResponse: unwrap,
      invalidatesTags: [{ type: "Post", id: "LIST" }],
    }),
    deletePost: build.mutation<void, string>({
      query: (id) => ({ url: `/posts/${id}`, method: "DELETE" }),
      invalidatesTags: ["Post"],
    }),
    /** multipart, field `file` — PNG/JPG ≤ 5 MB. Returns the URL for an `image` node. */
    uploadPostImage: build.mutation<{ url: string }, File>({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return { url: "/posts/images", method: "POST", body };
      },
    }),
    uploadPostCover: build.mutation<Post, { id: string; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData();
        body.append("file", file);
        return { url: `/posts/${id}/cover`, method: "POST", body };
      },
      transformResponse: unwrap,
      invalidatesTags: [{ type: "Post", id: "LIST" }],
    }),
    removePostCover: build.mutation<Post, string>({
      query: (id) => ({ url: `/posts/${id}/cover`, method: "DELETE" }),
      transformResponse: unwrap,
      invalidatesTags: [{ type: "Post", id: "LIST" }],
    }),
  }),
});

export const {
  useListPostsQuery,
  useGetPostQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
  useUploadPostImageMutation,
  useUploadPostCoverMutation,
  useRemovePostCoverMutation,
} = postsApi;
