import type { OpenAPIV3 as O } from "openapi-types";
import { POST_CATEGORIES, POST_DISPLAY_STATUSES } from "../../../../domain/post/Post";
import { errors, idParam, jsonBody, jsonResponse, noContent, ref, secured } from "../helpers";

const TAG = ["Blog"];
const one = (description: string) =>
  jsonResponse(description, { type: "object", properties: { post: ref("PostDetail") } });
const upload = {
  required: true,
  content: {
    "multipart/form-data": {
      schema: { type: "object", required: ["file"], properties: { file: { type: "string", format: "binary" } } },
    },
  },
} satisfies O.RequestBodyObject;

export const postPaths: Record<string, O.PathItemObject> = {
  "/api/posts": {
    get: {
      tags: TAG,
      summary: "List posts",
      description:
        "Requires permission `blog:view`. Rows have no `body`. `counts` (tab numbers) and `summary` (stat cards) cover all posts, not the current filter. " +
        "`views` and `leadsFromBlog` are `null` until tracking exists.",
      security: [{ cookieAuth: [] }],
      parameters: [
        { name: "status", in: "query", schema: { type: "string", enum: [...POST_DISPLAY_STATUSES] } },
        { name: "category", in: "query", schema: { type: "string", enum: [...POST_CATEGORIES] } },
        { name: "projectId", in: "query", description: "Only posts about this project", schema: { type: "string", format: "uuid" } },
        { name: "sort", in: "query", schema: { type: "string", enum: ["newest", "oldest"], default: "newest" } },
      ],
      responses: { "200": jsonResponse("Posts + counts + summary", ref("PostList")), ...errors(401, 403) },
    },
    post: {
      tags: TAG,
      summary: "Create a post",
      ...secured("blog:manage"),
      description: "Requires permission `blog:manage`. Only `title` is required; the author is the signed-in member.",
      requestBody: jsonBody(ref("PostInput")),
      responses: { "201": one("Created"), ...errors(400, 401, 403, 409) },
    },
  },
  "/api/posts/images": {
    post: {
      tags: TAG,
      summary: "Upload an image for the article body",
      description: "Requires permission `blog:manage`. PNG or JPG, max 5 MB (type checked from magic bytes). Returns the URL to put in an `image` node.",
      security: [{ cookieAuth: [] }],
      requestBody: upload,
      responses: {
        "201": jsonResponse("Stored", { type: "object", required: ["url"], properties: { url: { type: "string" } } }),
        ...errors(400, 401, 403, 413),
      },
    },
  },
  "/api/posts/{id}": {
    get: {
      tags: TAG,
      summary: "Get a post (with body)",
      ...secured("blog:view"),
      parameters: [idParam()],
      responses: { "200": one("The post"), ...errors(400, 401, 403, 404) },
    },
    patch: {
      tags: TAG,
      summary: "Update a post (partial) — autosave, publish, settings",
      description:
        "Requires permission `blog:manage`. `status` is `draft` or `published`; a published post with a future `publishedAt` is returned as `scheduled`. " +
        "Publishing without a date uses a planned future date if there is one, otherwise now.",
      security: [{ cookieAuth: [] }],
      parameters: [idParam()],
      requestBody: jsonBody(ref("PostInput")),
      responses: { "200": one("Updated"), ...errors(400, 401, 403, 404, 409) },
    },
    delete: {
      tags: TAG,
      summary: "Delete a post (and its cover and images)",
      ...secured("blog:manage"),
      parameters: [idParam()],
      responses: { "204": noContent("Deleted"), ...errors(400, 401, 403, 404) },
    },
  },
  "/api/posts/{id}/cover": {
    post: {
      tags: TAG,
      summary: "Upload the cover image",
      description: "Requires permission `blog:manage`. PNG or JPG, max 5 MB.",
      security: [{ cookieAuth: [] }],
      parameters: [idParam()],
      requestBody: upload,
      responses: { "200": one("Post with the new cover"), ...errors(400, 401, 403, 404, 413) },
    },
    delete: {
      tags: TAG,
      summary: "Remove the cover image",
      ...secured("blog:manage"),
      parameters: [idParam()],
      responses: { "200": one("Post without a cover"), ...errors(400, 401, 403, 404) },
    },
  },
};
