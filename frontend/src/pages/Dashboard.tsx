import { Link, useNavigate } from 'react-router-dom';
import { useStats } from '@/api/stats';
import { useRecentBlogs } from '@/api/blogs';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { formatDate } from '@/lib/date';
import type { Blog, CategoryRef } from '@/types';

const STAT_CARDS: { key: keyof import('@/types').DashboardStats; label: string; icon: string }[] = [
  { key: 'totalBlogs', label: 'Total Blogs', icon: '📚' },
  { key: 'published', label: 'Published', icon: '✅' },
  { key: 'drafts', label: 'Drafts', icon: '📝' },
  { key: 'categories', label: 'Categories', icon: '🏷️' },
];

function categoryName(blog: Blog): string {
  const c = blog.categoryId;
  if (c && typeof c === 'object') return (c as CategoryRef).name;
  return '—';
}

export default function Dashboard() {
  const navigate = useNavigate();
  const stats = useStats();
  const recent = useRecentBlogs(5);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your blog content."
        action={<Button onClick={() => navigate('/blogs/new')}>+ New Blog</Button>}
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STAT_CARDS.map(({ key, label, icon }) => (
          <Card key={key}>
            <CardBody className="flex items-center gap-4">
              <span className="text-2xl" aria-hidden="true">
                {icon}
              </span>
              <div>
                <div className="text-2xl font-bold">
                  {stats.isLoading ? '—' : (stats.data?.[key] ?? 0)}
                </div>
                <div className="text-sm text-gray-500">{label}</div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent Blogs</h2>
        <Link to="/blogs" className="text-sm font-medium text-brand-600 hover:underline">
          View all
        </Link>
      </div>

      <Card>
        {recent.isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : !recent.data?.length ? (
          <EmptyState
            message="No blogs yet."
            action={<Button onClick={() => navigate('/blogs/new')}>Write your first blog</Button>}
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
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {recent.data.map((blog) => (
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
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/blogs/${blog.id}/edit`}
                        className="text-sm font-medium text-brand-600 hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
