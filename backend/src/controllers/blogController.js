import * as blogService from '../services/blogService.js';

export async function list(req, res) {
  const { q, status, categoryId, page, limit } = req.validatedQuery;
  const result = await blogService.list({ q, status, categoryId, page, limit });
  res.json({
    blogs: result.items.map((b) => b.toJSON()),
    pagination: { total: result.total, page: result.page, limit: result.limit, pages: result.pages },
  });
}

export async function recent(req, res) {
  const blogs = await blogService.recent(req.validatedQuery.limit);
  res.json({ blogs: blogs.map((b) => b.toJSON()) });
}

export async function getOne(req, res) {
  const blog = await blogService.getById(req.params.id);
  res.json({ blog: blog.toJSON() });
}

export async function create(req, res) {
  const blog = await blogService.create(req.body, req.user.id);
  res.status(201).json({ blog: blog.toJSON() });
}

export async function update(req, res) {
  const blog = await blogService.update(req.params.id, req.body);
  res.json({ blog: blog.toJSON() });
}

export async function remove(req, res) {
  await blogService.remove(req.params.id);
  res.status(204).end();
}
