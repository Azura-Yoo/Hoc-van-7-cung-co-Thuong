/**
 * Short-lived, in-memory cache for private Supabase Storage signed URLs.
 *
 * - Deduplicates repeated paths.
 * - Uses batch createSignedUrls rather than sequential createSignedUrl calls.
 * - Reuses URLs until shortly before expiry.
 * - Never makes a private bucket public or persists signed URLs in browser storage.
 *
 * This helper is for the new app only. It is not wired into the legacy Worker.
 */

type SignedUrlRow = {
  path: string;
  signedUrl?: string | null;
};

type SignedUrlResult = {
  data: SignedUrlRow[] | null;
  error: { message?: string } | null;
};

type StorageBucketClient = {
  createSignedUrls(paths: string[], expiresIn: number): Promise<SignedUrlResult>;
};

type StorageClient = {
  from(bucket: string): StorageBucketClient;
};

type CacheEntry = { url: string; expiresAt: number };

const signedUrlCache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<string | null>>();
const resolvers = new Map<string, (value: string | null) => void>();
let cacheGeneration = 0;

export async function getCachedSignedUrls(
  storage: StorageClient,
  bucket: string,
  inputPaths: readonly string[],
  expiresInSeconds = 3600,
  batchSize = 50,
): Promise<Map<string, string | null>> {
  const generation = cacheGeneration;
  const paths = [...new Set(inputPaths.filter((path) => typeof path === "string" && path.length > 0))];
  const result = new Map<string, string | null>();
  const now = Date.now();
  const refreshMarginMs = 60_000;
  const missing: string[] = [];

  for (const path of paths) {
    const key = `${bucket}:${path}`;
    const cached = signedUrlCache.get(key);

    if (cached && cached.expiresAt - refreshMarginMs > now) {
      result.set(path, cached.url);
      continue;
    }

    const pending = inFlight.get(key);
    if (pending) {
      result.set(path, await pending);
      continue;
    }

    missing.push(path);
  }

  if (!missing.length) return result;

  const safeBatchSize = Math.max(1, Math.min(100, Math.floor(batchSize) || 50));
  const bucketClient = storage.from(bucket);

  for (let offset = 0; offset < missing.length; offset += safeBatchSize) {
    const batch = missing.slice(offset, offset + safeBatchSize);
    const pendingByPath = new Map<string, Promise<string | null>>();

    for (const path of batch) {
      const key = `${bucket}:${path}`;
      let resolvePending!: (value: string | null) => void;
      const pending = new Promise<string | null>((resolve) => {
        resolvePending = resolve;
      });
      inFlight.set(key, pending);
      pendingByPath.set(path, pending);
      resolvers.set(key, resolvePending);
    }

    try {
      const { data, error } = await bucketClient.createSignedUrls(batch, expiresInSeconds);
      const rows = new Map((data ?? []).map((row) => [row.path, row]));
      const expiresAt = Date.now() + expiresInSeconds * 1000;

      for (const path of batch) {
        const key = `${bucket}:${path}`;
        const url = error ? null : rows.get(path)?.signedUrl ?? null;
        const pending = pendingByPath.get(path);

        // A sign-out/account switch invalidates the generation. Do not cache
        // URLs returned by a request that began under the previous identity.
        if (generation === cacheGeneration && url) {
          signedUrlCache.set(key, { url, expiresAt });
        }

        if (inFlight.get(key) === pending) {
          resolvers.get(key)?.(generation === cacheGeneration ? url : null);
          inFlight.delete(key);
          resolvers.delete(key);
        }
        result.set(path, generation === cacheGeneration ? url : null);
      }
    } catch {
      for (const path of batch) {
        const key = `${bucket}:${path}`;
        const pending = pendingByPath.get(path);
        if (inFlight.get(key) === pending) {
          resolvers.get(key)?.(null);
          inFlight.delete(key);
          resolvers.delete(key);
        }
        result.set(path, null);
      }
    }
  }

  return result;
}

/** Clear in-memory URLs and invalidate outstanding requests on sign-out/account switch. */
export function clearSignedUrlCache(): void {
  cacheGeneration += 1;
  signedUrlCache.clear();
  for (const resolve of resolvers.values()) resolve(null);
  resolvers.clear();
  inFlight.clear();
}
