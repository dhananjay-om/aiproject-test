/**
 * Seed a demo admin user, two categories, and three sample blogs.
 * Run with: npm run seed
 */
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Blog } from '../models/Blog.js';
import { Setting } from '../models/Setting.js';
import { slugify } from '../utils/slugify.js';

const DEMO_EMAIL = 'admin@example.com';
const DEMO_PASSWORD = 'password123';

async function run() {
  await connectDB();
  console.log('Seeding…');

  await Promise.all([
    Blog.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({ email: DEMO_EMAIL }),
  ]);

  const passwordHash = await User.hashPassword(DEMO_PASSWORD);
  const admin = await User.create({
    name: 'Demo Admin',
    email: DEMO_EMAIL,
    passwordHash,
    role: 'admin',
  });

  const [tech, life] = await Category.create([
    { name: 'Technology', slug: 'technology', description: 'Posts about tech' },
    { name: 'Lifestyle', slug: 'lifestyle', description: 'Posts about life' },
  ]);

  const samples = [
    {
      title: 'Welcome to the Admin Dashboard',
      excerpt: 'A quick tour of what you can do here.',
      content: '<h2>Welcome</h2><p>This is your first blog post. Edit or delete it to get started.</p>',
      categoryId: tech._id,
      status: 'published',
      tags: ['intro', 'guide'],
    },
    {
      title: 'Writing Great Content',
      excerpt: 'Tips for using the rich text editor.',
      content: '<p>Use the toolbar to format <strong>bold</strong>, add links, and embed images.</p>',
      categoryId: tech._id,
      status: 'draft',
      tags: ['writing'],
    },
    {
      title: 'Work-Life Balance for Creators',
      excerpt: 'Staying productive without burning out.',
      content: '<p>Take breaks, batch your work, and ship consistently.</p>',
      categoryId: life._id,
      status: 'published',
      tags: ['lifestyle'],
    },
  ];

  for (const s of samples) {
    await Blog.create({
      ...s,
      slug: slugify(s.title),
      authorId: admin._id,
      publishedAt: s.status === 'published' ? new Date() : null,
    });
  }

  // Recompute denormalized post counts.
  for (const cat of [tech, life]) {
    const count = await Blog.countDocuments({ categoryId: cat._id });
    await Category.updateOne({ _id: cat._id }, { $set: { postCount: count } });
  }

  await Setting.getGlobal();

  console.log('✅ Seed complete');
  console.log(`   Login with: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);

  await disconnectDB();
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
