import { Category } from '../models/Category.js';
import { Blog } from '../models/Blog.js';
import { AppError } from '../utils/AppError.js';
import { uniqueSlug } from '../utils/slugify.js';

export async function list() {
  return Category.find().sort({ name: 1 });
}

export async function getById(id) {
  const category = await Category.findById(id);
  if (!category) throw AppError.notFound('Category not found');
  return category;
}

export async function create({ name, description }) {
  const slug = await uniqueSlug(name, async (s) => Boolean(await Category.exists({ slug: s })));
  return Category.create({ name, description: description ?? '', slug });
}

export async function update(id, { name, description }) {
  const category = await getById(id);
  if (name !== undefined && name !== category.name) {
    category.name = name;
    category.slug = await uniqueSlug(name, async (s) =>
      Boolean(await Category.exists({ slug: s, _id: { $ne: category._id } })),
    );
  }
  if (description !== undefined) category.description = description;
  await category.save();
  return category;
}

export async function remove(id) {
  const category = await getById(id);
  // Detach blogs that referenced this category rather than deleting them.
  await Blog.updateMany({ categoryId: category._id }, { $set: { categoryId: null } });
  await category.deleteOne();
}
