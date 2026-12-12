import type { OpenAPIV3 as O } from "openapi-types";
import { LEAD_SOURCES, LEAD_STAGES } from "../../../domain/lead/Lead";
import { POST_CATEGORIES, POST_DISPLAY_STATUSES, POST_LIMITS } from "../../../domain/post/Post";
import { PROJECT_ACCENTS, PROJECT_STATUSES } from "../../../domain/project/Project";
import { TEAM_ACTIONS } from "../../../domain/team/TeamActivity";
import { AREAS, SCOPABLE_AREAS } from "../../../domain/user/permissions";
import { ASSIGNABLE_ROLES, USER_ROLES, USER_STATUSES } from "../../../domain/user/User";
import { SESSION_COOKIE } from "../auth/session";
import { ref } from "./helpers";

const uuid: O.SchemaObject = { type: "string", format: "uuid" };
const dateTime: O.SchemaObject = { type: "string", format: "date-time" };
const nullable = (s: O.SchemaObject): O.SchemaObject => ({ ...s, nullable: true });
const localized = (description: string): O.SchemaObject => ({
  type: "object",
  description,
  required: ["en", "th", "ru"],
  properties: { en: { type: "string" }, th: { type: "string" }, ru: { type: "string" } },
});
const ok: O.SchemaObject = { type: "object", required: ["ok"], properties: { ok: { type: "boolean", enum: [true] } } };

export const securitySchemes: Record<string, O.SecuritySchemeObject> = {
  cookieAuth: {
    type: "apiKey",
    in: "cookie",
    name: SESSION_COOKIE,
    description: "Session cookie set by `POST /api/auth/login` (httpOnly). Sign in first, then use *Try it out*.",
  },
};

export const schemas: Record<string, O.SchemaObject> = {
  // ── shared
  Error: {
    type: "object",
    required: ["error", "code"],
    description: "Every error. The frontend translates by `code`; `error` is English, for logs.",
    properties: { error: { type: "string" }, code: { type: "string", example: "invalid_credentials" } },
  },
  LockedError: {
    type: "object",
    required: ["error", "code", "lockedUntil"],
    properties: {
      error: { type: "string" },
      code: { type: "string", enum: ["account_locked"] },
      lockedUntil: dateTime,
    },
  },
  Ok: ok,
  Health: {
    type: "object",
    required: ["ok", "db"],
    properties: { ok: { type: "boolean" }, db: { type: "boolean", description: "Database connection is up" } },
  },
  Localized: localized("Translated text. `en` is required, missing locales fall back to `en`."),

  // ── users / auth / permissions
  Role: { type: "string", enum: [...USER_ROLES] },
  AssignableRole: { type: "string", enum: [...ASSIGNABLE_ROLES], description: "Owner is created at setup and never handed out." },
  Area: { type: "string", enum: [...AREAS] },
  Access: { type: "string", enum: ["view", "manage"], description: "`manage` implies `view`." },
  Permissions: {
    type: "object",
    description: "Area → access. Areas the member can't use are missing.",
    additionalProperties: ref("Access"),
    example: { dashboard: "view", projects: "manage" },
  },
  Scope: {
    type: "array",
    nullable: true,
    items: { type: "string", enum: [...SCOPABLE_AREAS] },
    description: "Editors only: narrows the role's content access. `null` = the role's default.",
  },
  User: {
    type: "object",
    required: ["id", "name", "email", "role", "scope", "status", "lastLoginAt", "lastSeenAt", "createdAt"],
    properties: {
      id: uuid,
      name: { type: "string" },
      email: { type: "string", format: "email" },
      role: ref("Role"),
      scope: ref("Scope"),
      status: { type: "string", enum: [...USER_STATUSES] },
      lastLoginAt: nullable(dateTime),
      lastSeenAt: nullable(dateTime),
      createdAt: dateTime,
    },
  },
  Session: {
    type: "object",
    required: ["user", "permissions"],
    properties: { user: ref("User"), permissions: ref("Permissions") },
  },

  // ── leads
  Lead: {
    type: "object",
    required: ["id", "name", "email", "scope", "source", "stage", "budget", "notes", "position", "createdAt", "updatedAt"],
    properties: {
      id: uuid,
      name: { type: "string" },
      email: { type: "string", format: "email" },
      scope: { type: "string", description: "What the client wants built" },
      source: { type: "string", enum: [...LEAD_SOURCES] },
      stage: { type: "string", enum: [...LEAD_STAGES] },
      budget: nullable({ type: "integer", description: "THB" }),
      notes: nullable({ type: "string" }),
      position: { type: "integer", description: "Order inside its column (ascending)" },
      createdAt: dateTime,
      updatedAt: dateTime,
    },
  },

  // ── projects
  Project: {
    type: "object",
    required: ["id", "slug", "title", "subtitle", "category", "summary", "tags", "link", "coverUrl", "accent", "status", "featured", "sortOrder", "publishedAt", "createdAt", "updatedAt"],
    properties: {
      id: uuid,
      slug: { type: "string", example: "lae-lay-grill" },
      title: { type: "string", description: "Brand / product name — same in every locale" },
      subtitle: ref("Localized"),
      category: ref("Localized"),
      summary: ref("Localized"),
      tags: { type: "array", items: { type: "string" } },
      link: nullable({ type: "string" }),
      coverUrl: nullable({ type: "string", description: "Full public URL (R2) or `/api/uploads/…` in dev" }),
      accent: { type: "string", enum: [...PROJECT_ACCENTS], description: "Fallback cover colour when there is no image" },
      status: { type: "string", enum: [...PROJECT_STATUSES] },
      featured: { type: "boolean" },
      sortOrder: { type: "integer" },
      publishedAt: nullable(dateTime),
      createdAt: dateTime,
      updatedAt: dateTime,
    },
  },
  ProjectInput: {
    type: "object",
    description: "Create: `title`, `subtitle.en`, `category.en` required. Update: send only what changes.",
    properties: {
      title: { type: "string", maxLength: 120 },
      slug: { type: "string", maxLength: 80, description: "Derived from the title when empty" },
      subtitle: ref("Localized"),
      category: ref("Localized"),
      summary: ref("Localized"),
      tags: { type: "array", maxItems: 12, items: { type: "string", maxLength: 32 } },
      link: { type: "string", nullable: true, maxLength: 500 },
      accent: { type: "string", enum: [...PROJECT_ACCENTS] },
      status: { type: "string", enum: [...PROJECT_STATUSES] },
      featured: { type: "boolean" },
    },
  },

  // ── blog
  PostSummary: {
    type: "object",
    required: ["id", "slug", "title", "excerpt", "category", "tags", "coverUrl", "status", "publishedAt", "wordCount", "readMinutes", "showFastworkCta", "featured", "projectId", "project", "authorId", "authorName", "createdAt", "updatedAt"],
    properties: {
      id: uuid,
      slug: { type: "string", example: "lae-lay-grill-booking-system" },
      title: { type: "string" },
      excerpt: { type: "string" },
      category: { type: "string", enum: [...POST_CATEGORIES] },
      tags: { type: "array", items: { type: "string" } },
      coverUrl: nullable({ type: "string", description: "Full public URL (R2) or `/api/uploads/…` in dev" }),
      status: { type: "string", enum: [...POST_DISPLAY_STATUSES], description: "`scheduled` = published with a future `publishedAt` (derived)" },
      publishedAt: nullable(dateTime),
      wordCount: { type: "integer" },
      readMinutes: { type: "integer", description: "Derived from the word count (200 words/min), at least 1" },
      showFastworkCta: { type: "boolean" },
      featured: { type: "boolean" },
      projectId: nullable(uuid),
      project: nullable({
        type: "object",
        description: "The project this post is about (null = none)",
        required: ["id", "title", "slug"],
        properties: { id: uuid, title: { type: "string" }, slug: { type: "string" } },
      }),
      authorId: nullable(uuid),
      authorName: { type: "string" },
      createdAt: dateTime,
      updatedAt: dateTime,
    },
  },
  PostBody: {
    type: "object",
    required: ["type", "content"],
    description:
      "Editor document (TipTap/ProseMirror JSON). Allowed nodes: paragraph, heading (1–3), bulletList, orderedList, listItem, blockquote, codeBlock (`language`), horizontalRule, image (`src`, `alt`, `caption`, `full`), hardBreak, text. " +
      "Marks: bold, italic, underline, code, link (`href`, http/https/mailto). Anything else is rejected with `invalid_body`.",
    properties: { type: { type: "string", enum: ["doc"] }, content: { type: "array", items: { type: "object" } } },
  },
  PostDetail: {
    allOf: [ref("PostSummary"), { type: "object", required: ["body"], properties: { body: ref("PostBody") } }],
  },
  PostList: {
    type: "object",
    required: ["posts", "counts", "summary"],
    properties: {
      posts: { type: "array", items: ref("PostSummary") },
      counts: {
        type: "object",
        description: "Tab numbers across all posts",
        required: ["all", "published", "draft", "scheduled"],
        properties: {
          all: { type: "integer" },
          published: { type: "integer" },
          draft: { type: "integer" },
          scheduled: { type: "integer" },
        },
      },
      summary: {
        type: "object",
        required: ["publishedThisQuarter", "avgReadSeconds", "views", "leadsFromBlog"],
        properties: {
          publishedThisQuarter: { type: "integer" },
          avgReadSeconds: nullable({ type: "integer" }),
          views: nullable({ type: "integer", description: "Always null for now — not tracked" }),
          leadsFromBlog: nullable({ type: "integer", description: "Always null for now — not tracked" }),
        },
      },
    },
  },
  PostInput: {
    type: "object",
    description: "Create: `title` required. Update: send only what changes.",
    properties: {
      title: { type: "string", maxLength: POST_LIMITS.title },
      slug: { type: "string", maxLength: POST_LIMITS.slug, description: "Derived from the title when empty; a leading `/blog/` is accepted" },
      excerpt: { type: "string", maxLength: POST_LIMITS.excerpt },
      body: ref("PostBody"),
      category: { type: "string", enum: [...POST_CATEGORIES] },
      tags: { type: "array", maxItems: POST_LIMITS.tags, items: { type: "string", maxLength: POST_LIMITS.tag } },
      status: { type: "string", enum: ["draft", "published"] },
      publishedAt: { type: "string", format: "date-time", nullable: true },
      showFastworkCta: { type: "boolean" },
      featured: { type: "boolean" },
      projectId: { type: "string", format: "uuid", nullable: true, description: "Link to a project; null/empty clears it. Unknown id → `invalid_project`" },
    },
  },

  // ── clients
  Client: {
    type: "object",
    required: ["id", "name", "link", "logoUrl", "visible", "sortOrder", "createdAt", "updatedAt"],
    properties: {
      id: uuid,
      name: { type: "string", description: "Brand name — same in every locale; shown as text when there is no logo" },
      link: nullable({ type: "string" }),
      logoUrl: nullable({ type: "string", description: "Full public URL (R2) or `/api/uploads/…` in dev" }),
      visible: { type: "boolean", description: "Hidden clients are not shown in the strip" },
      sortOrder: { type: "integer" },
      createdAt: dateTime,
      updatedAt: dateTime,
    },
  },
  ClientInput: {
    type: "object",
    description: "Create: `name` required. Update: send only what changes.",
    properties: {
      name: { type: "string", maxLength: 80 },
      link: { type: "string", nullable: true, maxLength: 500 },
      visible: { type: "boolean" },
    },
  },

  // ── dashboard
  Dashboard: {
    type: "object",
    required: ["range", "leads", "sources", "series", "recentLeads"],
    properties: {
      range: {
        type: "object",
        properties: { days: { type: "integer", enum: [7, 30, 90] }, from: { type: "string", format: "date" }, to: { type: "string", format: "date" }, timeZone: { type: "string", example: "Asia/Bangkok" } },
      },
      leads: {
        type: "object",
        properties: {
          total: { type: "integer" },
          previous: { type: "integer", description: "Same-length range just before" },
          deltaPct: nullable({ type: "integer", description: "% change vs previous; null when previous is 0" }),
          awaitingReply: { type: "integer", description: "Leads still in the `new` stage" },
        },
      },
      sources: {
        type: "array",
        items: { type: "object", properties: { source: { type: "string", enum: [...LEAD_SOURCES] }, count: { type: "integer" }, pct: { type: "integer" } } },
      },
      series: {
        type: "array",
        description: "One entry per Bangkok calendar day",
        items: { type: "object", properties: { day: { type: "string", format: "date" }, leads: { type: "integer" } } },
      },
      recentLeads: { type: "array", nullable: true, items: ref("Lead"), description: "`null` unless the role can view leads" },
    },
  },

  // ── team & roles
  Seats: {
    type: "object",
    required: ["used", "pending", "max"],
    description: "\"Seats used: 4 of 10\". Invites that are still valid also hold a seat.",
    properties: { used: { type: "integer", description: "Active members" }, pending: { type: "integer", description: "Valid, unaccepted invites" }, max: { type: "integer" } },
  },
  Member: {
    allOf: [ref("User"), { type: "object", required: ["permissions"], properties: { permissions: ref("Permissions") } }],
    description: "A user plus their effective permissions (derive the Scope column from these).",
  },
  Invite: {
    type: "object",
    required: ["id", "email", "role", "scope", "invitedByName", "expiresAt", "createdAt", "status"],
    properties: {
      id: uuid,
      email: { type: "string", format: "email" },
      role: ref("AssignableRole"),
      scope: ref("Scope"),
      invitedByName: { type: "string" },
      expiresAt: dateTime,
      createdAt: dateTime,
      status: { type: "string", enum: ["pending", "expired"] },
    },
  },
  RolesMatrix: {
    type: "object",
    required: ["roles", "areas", "scope"],
    properties: {
      roles: { type: "array", items: { type: "object", properties: { role: ref("Role"), assignable: { type: "boolean" } } } },
      areas: {
        type: "array",
        description: "Rows of the Roles & permissions table, in display order",
        items: {
          type: "object",
          properties: {
            area: ref("Area"),
            access: { type: "object", description: "Role → access (`null` = none)", additionalProperties: { type: "string", enum: ["view", "manage"], nullable: true } },
          },
        },
      },
      scope: { type: "object", properties: { role: ref("Role"), areas: { type: "array", items: { type: "string", enum: [...SCOPABLE_AREAS] } } } },
    },
  },
  TeamActivity: {
    type: "object",
    required: ["id", "actorId", "actorName", "action", "targetEmail", "targetName", "meta", "createdAt"],
    properties: {
      id: uuid,
      actorId: nullable({ type: "string", format: "uuid" }),
      actorName: { type: "string", description: "Snapshot — stays correct after the actor is removed" },
      action: { type: "string", enum: [...TEAM_ACTIONS] },
      targetEmail: nullable({ type: "string" }),
      targetName: nullable({ type: "string" }),
      meta: { type: "object", nullable: true, description: "e.g. `{ from: \"editor\", to: \"admin\" }`", additionalProperties: true },
      createdAt: dateTime,
    },
  },
};
