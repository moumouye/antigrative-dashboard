// Real-time model pricing and exchange rate service with single-file cache and 24h sync throttle.
import { readFile, writeFile, mkdir, rename, unlink, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { platformPaths } from '../../compat/platform.mjs';

// Sync interval: 24 hours (rates and model prices are stable)
export const SYNC_INTERVAL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_BYTES = 1024 * 1024;
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const validRate = value => Number.isFinite(value) && value > 0 && value < 1000;
const validPrice = value => Number.isFinite(value) && value >= 0 && value < 1;
const safeModelKey = key => typeof key === 'string' && key.length > 0 && key.length <= 120 && !UNSAFE_KEYS.has(key);
function sanitizePricingEntry(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
  const prompt = Number(entry.prompt), completion = Number(entry.completion);
  const cacheRead = entry.cacheRead === undefined ? 0 : Number(entry.cacheRead);
  const cacheWrite = entry.cacheWrite === undefined ? 0 : Number(entry.cacheWrite);
  if (!validPrice(prompt) || !validPrice(completion) || !validPrice(cacheRead) || !validPrice(cacheWrite)) return null;
  return { prompt, completion, cacheRead, cacheWrite };
}

export const BUILTIN_EXCHANGE_RATE = 6.705;

// Lightweight core modern models fallback (only modern flagship models)
export const BUILTIN_MODELS = {
  'google/gemini-4-argon': { prompt: 0.000002, completion: 0.00001, cacheRead: 0.0000001, cacheWrite: 0.0000001875 },
  'google/gemini-3.8-flash': { prompt: 0.00000075, completion: 0.00000375, cacheRead: 0.000000075, cacheWrite: 0.0000000416666666666667 },
  'google/gemini-3.8-pro': { prompt: 0.00000125, completion: 0.000005, cacheRead: 0.0000003125, cacheWrite: 0.00000125 },
  'anthropic/claude-opus-5.5': { prompt: 0.000004, completion: 0.00002, cacheRead: 0.0000002, cacheWrite: 0.000005 },
  'anthropic/claude-opus-4.6': { prompt: 0.000005, completion: 0.000025, cacheRead: 0.0000005, cacheWrite: 0.00000625 },
  'anthropic/claude-sonnet-5.5': { prompt: 0.000002, completion: 0.00001, cacheRead: 0.0000001, cacheWrite: 0.0000025 },
  'anthropic/claude-sonnet-5': { prompt: 0.000003, completion: 0.000015, cacheRead: 0.0000003, cacheWrite: 0.00000375 },
  'anthropic/claude-haiku-5.5': { prompt: 0.0000001, completion: 0.0000005, cacheRead: 0.00000001, cacheWrite: 0.000000125 },
  'openai/gpt-4o': { prompt: 0.0000025, completion: 0.00001, cacheRead: 0.00000125, cacheWrite: 0 }
};

export function normalizeKey(str) {
  if (!str || typeof str !== 'string') return '';
  return str.toLowerCase().trim()
    .replace(/^https?:\/\/[^\/]+\//, '')
    .replace(/^[~@]/, '')
    .replace(/^(?:google|anthropic|openai)\//, '')
    .replace(/:batch$/, '')
    .replace(/-n$/, '')
    .replace(/(?:\s*\((?:high|medium|low|thinking)\)|-(?:high|medium|low|thinking))+$/i, '')
    .replace(/-(?:preview|latest)$/, '')
    .replace(/\s+/g, '-');
}

export function resolveModelPricing(modelName, catalog = BUILTIN_MODELS) {
  if (!modelName) return null;
  const raw = String(modelName).trim().toLowerCase();
  if (catalog[raw]) return catalog[raw];

  // Try provider prefixed
  for (const prefix of ['google/', 'anthropic/', 'openai/']) {
    if (catalog[prefix + raw]) return catalog[prefix + raw];
  }

  const norm = normalizeKey(raw);
  if (!norm) return null;

  // Exact match on normalized keys
  for (const [key, p] of Object.entries(catalog)) {
    if (normalizeKey(key) === norm) return p;
  }

  // Handle version variations like 4-6 <-> 4.6, 3-8 <-> 3.8
  const dotNorm = norm.replace(/-(\d+)-(\d+)/g, '-$1.$2');
  const dashNorm = norm.replace(/\./g, '-');
  for (const [key, p] of Object.entries(catalog)) {
    const kNorm = normalizeKey(key);
    if (kNorm === dotNorm || kNorm === dashNorm) return p;
  }

  // Prefix matching
  for (const [key, p] of Object.entries(catalog)) {
    const kNorm = normalizeKey(key);
    if (kNorm.startsWith(norm) || norm.startsWith(kNorm)) return p;
  }

  // Model family fallback
  if (norm.startsWith('gemini-4')) {
    const candidate = Object.entries(catalog).find(([k]) => normalizeKey(k).startsWith('gemini-4'));
    if (candidate) return candidate[1];
  }
  if (norm.includes('opus')) {
    const candidate = Object.entries(catalog).find(([k]) => normalizeKey(k).includes('opus'));
    if (candidate) return candidate[1];
  }
  if (norm.includes('sonnet')) {
    const candidate = Object.entries(catalog).find(([k]) => normalizeKey(k).includes('sonnet'));
    if (candidate) return candidate[1];
  }
  if (norm.includes('flash')) {
    const candidate = Object.entries(catalog).find(([k]) => normalizeKey(k).includes('flash'));
    if (candidate) return candidate[1];
  }

  return null;
}

export function computeCost(counts, pricing, { currency = 'zh-CN', exchangeRate = BUILTIN_EXCHANGE_RATE } = {}) {
  if (!counts || !pricing) return null;
  const uncached = Number(counts.uncached || 0);
  const read = Number(counts.cacheRead || 0);
  const write = Number(counts.cacheWrite || 0);
  const output = Number(counts.output || 0);

  const usd = (uncached * (pricing.prompt || 0)) +
              (read * (pricing.cacheRead || 0)) +
              (write * (pricing.cacheWrite || 0)) +
              (output * (pricing.completion || 0));

  const isZh = currency === 'zh-CN';
  const rate = Number(exchangeRate) > 0 ? Number(exchangeRate) : BUILTIN_EXCHANGE_RATE;
  const amount = isZh ? usd * rate : usd;
  const symbol = isZh ? '¥' : '$';

  return { usd, amount, symbol, currency, rate };
}

export function formatCostValue(amount, symbol = '¥') {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  if (amount === 0) return `${symbol}0.00`;
  if (amount > 0 && amount < 0.01) return `< ${symbol}0.01`;
  return `${symbol}${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export class PricingService {
  constructor(directory = platformPaths().data) {
    this.directory = directory;
    this.file = join(directory, 'pricing-cache.json');
    this.models = { ...BUILTIN_MODELS };
    this.exchangeRate = BUILTIN_EXCHANGE_RATE;
    this.lastSyncedAt = null;
    this.exchangeRateUpdatedAt = null;
    this.syncing = false;
    this.disposed = false;
    this.activeController = null;
  }

  async init(activeModels = []) {
    await this.loadCache();
    // Background check: only triggers network fetch if 24h passed
    if (!this.disposed) void this.fetchCloud(activeModels, false);
  }

  async loadCache() {
    try {
      const info = await stat(this.file);
      if (!info.isFile() || info.size > MAX_CACHE_BYTES) return;
      const text = await readFile(this.file, 'utf8');
      const data = JSON.parse(text);
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        const rate = Number(data.lastExchangeRate);
        if (validRate(rate)) {
          this.exchangeRate = rate;
          this.exchangeRateUpdatedAt = typeof data.exchangeRateUpdatedAt === 'string' ? data.exchangeRateUpdatedAt : null;
        }
        if (data.models && typeof data.models === 'object' && !Array.isArray(data.models)) {
          const sanitized = {};
          for (const [k, v] of Object.entries(data.models)) {
            if (!safeModelKey(k)) continue;
            const entry = sanitizePricingEntry(v);
            if (entry) sanitized[k] = entry;
          }
          if (Object.keys(sanitized).length > 0) {
            this.models = { ...BUILTIN_MODELS, ...sanitized };
          }
        }
        if (typeof data.lastSyncedAt === 'string') this.lastSyncedAt = data.lastSyncedAt;
      }
    } catch {
      // Safe fallback to defaults if file is missing or unreadable
    }
  }

  async saveCache() {
    if (this.disposed) return;
    const temp = this.file + '.' + randomUUID() + '.tmp';
    try {
      await mkdir(this.directory, { recursive: true });
      // Only keep a single atomic file with the latest exchange rate and user's model pricing
      const payload = {
        lastExchangeRate: this.exchangeRate,
        exchangeRateUpdatedAt: this.exchangeRateUpdatedAt,
        lastSyncedAt: this.lastSyncedAt,
        models: this.models
      };
      await writeFile(temp, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: 0o600 });
      if (!this.disposed) await rename(temp, this.file);
    } catch {
      // Fail silently without disrupting runtime
    } finally {
      await unlink(temp).catch(() => {});
    }
  }

  async fetchCloud(activeModels = [], force = false) {
    if (this.disposed) return;
    const now = Date.now();
    const lastSyncTime = this.lastSyncedAt ? Date.parse(this.lastSyncedAt) : 0;

    // Throttle to at most once every 24 hours unless explicitly forced by user
    if (!force && lastSyncTime && Number.isFinite(lastSyncTime) && (now - lastSyncTime < SYNC_INTERVAL_MS)) {
      return;
    }

    if (this.syncing) return;
    this.syncing = true;
    const controller = new AbortController();
    this.activeController = controller;
    const timeout = setTimeout(() => controller.abort(), 6000);
    timeout.unref?.();

    try {
      const erPromise = fetch('https://open.er-api.com/v6/latest/USD', {
        signal: controller.signal,
        headers: { 'User-Agent': 'AntigrativeDashboard/0.8.22' }
      }).then(r => r.ok ? r.json() : null).catch(() => null);

      const orPromise = fetch('https://openrouter.ai/api/v1/models', {
        signal: controller.signal,
        headers: { 'User-Agent': 'AntigrativeDashboard/0.8.22' }
      }).then(r => r.ok ? r.json() : null).catch(() => null);

      const [erData, orData] = await Promise.all([erPromise, orPromise]);
      if (this.disposed) return;

      let updated = false;

      // Update exchange rate: only keep the single newest valid value
      const remoteRate = Number(erData?.rates?.CNY);
      if (erData?.result === 'success' && validRate(remoteRate)) {
        this.exchangeRate = remoteRate;
        this.exchangeRateUpdatedAt = new Date().toISOString();
        updated = true;
      }

      // Filter and only retain models that the user actually uses or core flagships!
      // This prevents dumping hundreds of unrelated models into memory and local storage.
      if (Array.isArray(orData?.data)) {
        const fullCloudCatalog = {};
        for (const m of orData.data) {
          if (!safeModelKey(m?.id) || !m.pricing) continue;
          const p = m.pricing;
          const entry = sanitizePricingEntry({
            prompt: p.prompt,
            completion: p.completion,
            cacheRead: p.input_cache_read ?? 0,
            cacheWrite: p.input_cache_write ?? 0
          });
          if (entry) fullCloudCatalog[m.id] = entry;
        }

        // Only target models that the user actually uses in their ledger
        const targets = Array.isArray(activeModels) && activeModels.length > 0
          ? new Set(activeModels)
          : new Set(Object.keys(BUILTIN_MODELS));
        const extracted = {};

        for (const target of targets) {
          if (!safeModelKey(target)) continue;
          const matched = resolveModelPricing(target, fullCloudCatalog);
          const valid = sanitizePricingEntry(matched);
          if (valid) extracted[target] = valid;
        }

        if (Object.keys(extracted).length > 0) {
          this.models = { ...this.models, ...extracted };
          this.lastSyncedAt = new Date().toISOString();
          updated = true;
        }
      }

      if (updated && !this.disposed) {
        await this.saveCache();
      }
    } catch {
      // Offline: keep existing models and last successful exchange rate intact
    } finally {
      clearTimeout(timeout);
      if (this.activeController === controller) this.activeController = null;
      this.syncing = false;
    }
  }

  dispose() {
    this.disposed = true;
    this.activeController?.abort();
    this.activeController = null;
  }

  snapshot(activeModels = []) {
    let resultModels = {};
    const targets = Array.isArray(activeModels) && activeModels.length > 0
      ? activeModels
      : Object.keys(this.models);

    for (const m of targets) {
      const p = resolveModelPricing(m, this.models) || resolveModelPricing(m, BUILTIN_MODELS);
      if (p) resultModels[m] = p;
    }

    return {
      exchangeRate: this.exchangeRate,
      exchangeRateUpdatedAt: this.exchangeRateUpdatedAt,
      lastSyncedAt: this.lastSyncedAt,
      models: resultModels,
      syncing: this.syncing
    };
  }
}
