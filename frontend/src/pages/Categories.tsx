import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '@/api/categories';
import { errorMessage } from '@/api/client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import type { Category } from '@/types';

const CategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});
type CategoryValues = z.infer<typeof CategorySchema>;

export default function Categories() {
  const list = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [editing, setEditing] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryValues>({ resolver: zodResolver(CategorySchema) });

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', description: '' });
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    reset({ name: category.name, description: category.description });
    setFormOpen(true);
  };

  const onSubmit = async (values: CategoryValues) => {
    try {
      if (editing) {
        await updateCategory.mutateAsync({ id: editing.id, ...values });
        toast.success('Category updated');
      } else {
        await createCategory.mutateAsync(values);
        toast.success('Category created');
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteCategory.mutateAsync(toDelete.id);
      toast.success('Category deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const saving = createCategory.isPending || updateCategory.isPending;

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Organize your blogs into categories."
        action={<Button onClick={openCreate}>+ New Category</Button>}
      />

      <Card>
        {list.isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : !list.data?.length ? (
          <EmptyState
            message="No categories yet."
            action={<Button onClick={openCreate}>Create a category</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Slug</th>
                  <th className="px-5 py-3">Posts</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                  >
                    <td className="px-5 py-3 font-medium">{category.name}</td>
                    <td className="px-5 py-3 text-gray-500">{category.slug}</td>
                    <td className="px-5 py-3 text-gray-500">{category.postCount}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="text-sm font-medium text-brand-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setToDelete(category)}
                          className="text-sm font-medium text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit category' : 'New category'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button form="category-form" type="submit" loading={saving}>
              {editing ? 'Save' : 'Create'}
            </Button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Name" error={errors.name?.message} required>
            <Input {...register('name')} />
          </Field>
          <Field label="Description">
            <Textarea {...register('description')} rows={3} />
          </Field>
        </form>
      </Modal>

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Delete category"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleteCategory.isPending} onClick={handleDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Delete <strong>{toDelete?.name}</strong>? Blogs in this category will become
          uncategorized.
        </p>
      </Modal>
    </div>
  );
}
