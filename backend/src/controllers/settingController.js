import * as settingService from '../services/settingService.js';

export async function get(req, res) {
  const settings = await settingService.get();
  res.json({ settings: settings.toJSON() });
}

export async function update(req, res) {
  const settings = await settingService.update(req.body);
  res.json({ settings: settings.toJSON() });
}
