import { Setting } from '../models/Setting.js';

export async function get() {
  return Setting.getGlobal();
}

/** Deep-merge the provided sections into the singleton settings document. */
export async function update(patch) {
  const doc = await Setting.getGlobal();

  if (patch.identity) {
    Object.assign(doc.identity, patch.identity);
  }
  if (patch.seo) {
    const { social, ...rest } = patch.seo;
    Object.assign(doc.seo, rest);
    if (social) Object.assign(doc.seo.social, social);
  }
  if (patch.appearance) {
    Object.assign(doc.appearance, patch.appearance);
  }

  await doc.save();
  return doc;
}
