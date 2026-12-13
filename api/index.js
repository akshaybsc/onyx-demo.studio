import { createApp } from '../server/index.js';

let cachedApp;

export default function handler(req, res) {
  if (!cachedApp) {
    const { app } = createApp();
    cachedApp = app;
  }
  return cachedApp(req, res);
}
