import type { DataSource, Repository, SelectQueryBuilder } from "typeorm";
import type { NewPost, Post, PostChanges, PostStatus, PostSummary } from "../../domain/post/Post";
import type { PostFilter, PostRepository, PostStats } from "../../domain/post/PostRepository";
import { STUDIO_TIME_ZONE } from "../../domain/shared/DayRange";
import { PostSchema } from "../database/schemas/PostSchema";

/** Derived status in SQL: scheduled = published with a future date. */
const STATUS_SQL: Record<PostStatus, string> = {
  draft: `post.status = 'draft'`,
  published: `post.status = 'published' AND post.published_at <= now()`,
  scheduled: `post.status = 'published' AND post.published_at > now()`,
};

export class TypeOrmPostRepository implements PostRepository {
  private readonly repo: Repository<Post>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(PostSchema);
  }

  async create(data: NewPost): Promise<Post> {
    const saved = await this.repo.save(this.repo.create(data));
    return (await this.findById(saved.id))!; // re-read: `body` is select:false
  }

  findById(id: string): Promise<Post | null> {
    return this.repo.createQueryBuilder("post").addSelect("post.body").where("post.id = :id", { id }).getOne();
  }

  findBySlug(slug: string): Promise<PostSummary | null> {
    return this.repo.findOneBy({ slug });
  }

  findMany(filter: PostFilter = {}): Promise<PostSummary[]> {
    const qb: SelectQueryBuilder<Post> = this.repo.createQueryBuilder("post");
    if (filter.status) qb.where(STATUS_SQL[filter.status]);
    if (filter.category) qb.andWhere("post.category = :category", { category: filter.category });
    if (filter.projectId) qb.andWhere("post.project_id = :projectId", { projectId: filter.projectId });
    // drafts have no date yet → fall back to when they were created
    const order = filter.sort === "oldest" ? "ASC" : "DESC";
    qb.orderBy("COALESCE(post.published_at, post.created_at)", order).addOrderBy("post.created_at", order);
    return qb.getMany();
  }

  async stats(): Promise<PostStats> {
    const row = await this.repo
      .createQueryBuilder("post")
      .select("COUNT(*)", "all")
      .addSelect(`COUNT(*) FILTER (WHERE ${STATUS_SQL.published})`, "published")
      .addSelect(`COUNT(*) FILTER (WHERE ${STATUS_SQL.draft})`, "draft")
      .addSelect(`COUNT(*) FILTER (WHERE ${STATUS_SQL.scheduled})`, "scheduled")
      .addSelect(
        `COUNT(*) FILTER (WHERE ${STATUS_SQL.published}
           AND post.published_at >= date_trunc('quarter', now() AT TIME ZONE :tz) AT TIME ZONE :tz)`,
        "quarter",
      )
      .addSelect(`AVG(post.word_count) FILTER (WHERE ${STATUS_SQL.published})`, "avgWords")
      .setParameter("tz", STUDIO_TIME_ZONE)
      .getRawOne<Record<"all" | "published" | "draft" | "scheduled" | "quarter" | "avgWords", string | null>>();

    return {
      counts: {
        all: Number(row?.all ?? 0),
        published: Number(row?.published ?? 0),
        draft: Number(row?.draft ?? 0),
        scheduled: Number(row?.scheduled ?? 0),
      },
      publishedThisQuarter: Number(row?.quarter ?? 0),
      avgWordCount: row?.avgWords == null ? null : Number(row.avgWords),
    };
  }

  async update(id: string, changes: PostChanges): Promise<Post | null> {
    if (Object.keys(changes).length > 0) {
      const { affected } = await this.repo.update({ id }, changes);
      if (!affected) return null;
    }
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const { affected } = await this.repo.delete({ id });
    return Boolean(affected);
  }
}
