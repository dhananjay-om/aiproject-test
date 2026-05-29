import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useBlogs, useDeleteBlog } from '@/api/blogs';
import { useCategories } from '@/api/categories';
import { errorMessage } from '@/api/client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { formatDate } from '@/lib/date';
import type { Blog, BlogStatus, CategoryRef } from '@/types';

function categoryName(blog: Blog): string {
  const c = blog.categoryId;
  return c && typeof c === 'object' ? (c as CategoryRef).name : '—';
}

export default function Blogs() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<BlogStatus | ''>('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Blog | null>(null);

  const categories = useCategories();
  const blogs = useBlogs({
    q: q || undefined,
    status: status || undefined,
    categoryId: categoryId || undefined,
    page,
    limit: 10,
  });
  const deleteBlog = useDeleteBlog();

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteBlog.mutateAsync(toDelete.id);
      toast.success('Blog deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const pagination = blogs.data?.pagination;

  return (
    <div>
      <PageHeader
        title="Blogs"
        subtitle="Create, edit, and manage your blog posts."
        action={<Button onClick={() => navigate('/blogs/new')}>+ New Blog</Button>}
      />

      <Card className="mb-4">
        <div className="flex flex-wrap items-end gap-3 p-4">
          <div className="min-w-[200px] flex-1">
            <Input
              placeholder="Search by title…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            className="w-40"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as BlogStatus | '');
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
          <Select
            className="w-48"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card>
        {blogs.isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : !blogs.data?.blogs.length ? (
          <EmptyState
            message="No blogs match your filters."
            action={<Button onClick={() => navigate('/blogs/new')}>Create a blog</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {blogs.data.blogs.map((blog) => (
                  <tr
                    key={blog.id}
                    className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                  >
                    <td className="px-5 py-3 font-medium">{blog.title}</td>
                    <td className="px-5 py-3 text-gray-500">{categoryName(blog)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={blog.status} />
                    </td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(blog.createdAt)}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-3">
                        <Link
                          to={`/blogs/${blog.id}/edit`}
                          className="text-sm font-medium text-brand-600 hover:underline"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(blog)}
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

      {pagination && pagination.pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-gray-500">
            Page {pagination.page} of {pagination.pages} · {pagination.total} total
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Delete blog"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleteBlog.isPending} onClick={handleDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Are you sure you want to delete <strong>{toDelete?.title}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
