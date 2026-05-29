import mongoose from 'mongoose';

const socialSchema = new mongoose.Schema(
  {
    twitter: { type: String, default: '' },
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    linkedin: { type: String, default: '' },
  },
  { _id: false },
);

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true, index: true },
    identity: {
      siteName: { type: String, default: 'My Blog' },
      tagline: { type: String, default: '' },
      description: { type: String, default: '' },
      logoUrl: { type: String, default: null },
      faviconUrl: { type: String, default: null },
    },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      ogImageUrl: { type: String, default: null },
      social: { type: socialSchema, default: () => ({}) },
    },
    appearance: {
      defaultTheme: { type: String, enum: ['light', 'dark'], default: 'light' },
      brandColor: { type: String, default: '#d946ef' },
      postsPerPage: { type: Number, default: 10 },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

/** Fetch the single global settings document, creating it on first access. */
settingSchema.statics.getGlobal = async function getGlobal() {
  let doc = await this.findOne({ key: 'global' });
  if (!doc) doc = await this.create({ key: 'global' });
  return doc;
};

export const Setting = mongoose.model('Setting', settingSchema);
