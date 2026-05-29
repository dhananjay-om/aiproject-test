import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useBlog, useCreateBlog, useUpdateBlog } from '@/api/blogs';
import { useCategories } from '@/api/categories';
import { useUploadImage } from '@/api/settings';
import { errorMessage } from '@/api/client';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { PageSpinner } from '@/components/ui/Spinner';
import { RichTextEditor } from '@/components/editor/RichTextEditor';
import type { BlogStatus, CategoryRef } from '@/types';

const BlogFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().optional(),
  excerpt: z.string().optional(),
  categoryId: z.string().optional(),
  status: z.enum(['draft', 'published']),
  tags: z.string().optional(),
});
type BlogFormValues = z.infer<typeof BlogFormSchema>;

export default function BlogEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const categories = useCategories();
  const existing = useBlog(id);
  const createBlog = useCreateBlog();
  const updateBlog = useUpdateBlog();
  const uploadImage = useUploadImage();

  const [content, setContent] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(BlogFormSchema),
    defaultValues: { status: 'draft' },
  });

  // Populate the form once an existing blog loads.
  useEffect(() => {
    if (!existing.data) return;
    const b = existing.data;
    reset({
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt,
      categoryId: typeof b.categoryId === 'object' && b.categoryId ? (b.categoryId as CategoryRef).id : '',
      status: b.status,
      tags: b.tags.join(', '),
    });
    setContent(b.content);
    setCoverImageUrl(b.coverImageUrl);
  }, [existing.data, reset]);

  const onCoverUpload = async (file: File) => {
    try {
      const url = await uploadImage.mutateAsync(file);
      setCoverImageUrl(url);
    } catch (err) {
      toast.error(errorMessage(err, 'Upload failed'));
    }
  };

  const onSubmit = async (values: BlogFormValues) => {
    const payload = {
      title: values.title,
      slug: values.slug || undefined,
      excerpt: values.excerpt || undefined,
      content,
      coverImageUrl,
      categoryId: values.categoryId || null,
      status: values.status as BlogStatus,
      tags: values.tags
        ? values.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
    };

    try {
      if (isEdit && id) {
        await updateBlog.mutateAsync({ id, ...payload });
        toast.success('Blog updated');
      } else {
        await createBlog.mutateAsync(payload);
        toast.success('Blog created');
      }
      navigate('/blogs');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save blog'));
    }
  };

  if (isEdit && existing.isLoading) return <PageSpinner />;

  const saving = createBlog.isPending || updateBlog.isPending;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={isEdit ? 'Edit Blog' : 'New Blog'}
        action={
          <Button variant="secondary" onClick={() => navigate('/blogs')}>
            Cancel
          </Button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Card>
          <CardBody className="space-y-4">
            <Field label="Title" error={errors.title?.message} required>
              <Input {...register('title')} placeholder="An interesting title" />
            </Field>

            <Field label="Slug" hint="Leave blank to auto-generate from the title.">
              <Input {...register('slug')} placeholder="my-blog-post" />
            </Field>

            <Field label="Excerpt" hint="Short summary shown in listings.">
              <Textarea {...register('excerpt')} rows={2} />
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-2">
            <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Content
            </span>
            <RichTextEditor value={content} onChange={setContent} />
          </CardBody>
        </Card>

        <Card>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <Select {...register('categoryId')}>
                <option value="">Uncategorized</option>
                {categories.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Status">
              <Select {...register('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>

            <Field label="Tags" hint="Comma-separated, e.g. react, tutorial">
              <Input {...register('tags')} placeholder="react, tutorial" />
            </Field>

            <Field label="Cover image">
              <div className="flex items-center gap-3">
                {coverImageUrl && (
                  <img
                    src={coverImageUrl}
                    alt="Cover preview"
                    className="h-12 w-12 rounded object-cover"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onCoverUpload(file);
                  }}
                  className="text-sm"
                />
                {coverImageUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverImageUrl(null)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </Field>
          </CardBody>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" type="button" onClick={() => navigate('/blogs')}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {isEdit ? 'Save changes' : 'Create blog'}
          </Button>
        </div>
      </form>
    </div>
  );
}
