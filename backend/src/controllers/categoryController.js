import * as categoryService from '../services/categoryService.js';

export async function list(req, res) {
  const categories = await categoryService.list();
  res.json({ categories: categories.map((c) => c.toJSON()) });
}

export async function create(req, res) {
  const category = await categoryService.create(req.body);
  res.status(201).json({ category: category.toJSON() });
}

export async function update(req, res) {
  const category = await categoryService.update(req.params.id, req.body);
  res.json({ category: category.toJSON() });
}

export async function remove(req, res) {
  await categoryService.remove(req.params.id);
  res.status(204).end();
}
