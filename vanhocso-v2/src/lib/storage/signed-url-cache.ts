/**
 * Short-lived, in-memory cache for private Supabase Storage signed URLs.
 *
 * Goals:
 * - deduplicate repeated paths within one request;
 * - use the batch createSignedUrls endpoint instead of sequential createSignedUrl calls;
 * - reuse still-valid URLs across rerenders/refreshes in the same browser session;
 * - never make a private bucket public or persist signed URLs in localStorage.
 *
 * This helper is intentionally not wired into the legacy Worker. It is for the
 * new VĂN HỌC SỐ app and must be integrated only after the Storage access tests pass.
 */

type SignedUrlRow = {
  path: string;
  signedUrl?: string | null;
  error?: string | null;
};

type SignedUrlResult = {
  data: SignedUrlRow[] | null;
  error: { message?: string } | null;
};

type StorageBucketClient = {
  createSignedUrls(
    paths: string[],
    expiresIn: number,
  ): Promise<SignedUrlResult>;
};

type StorageClient = {
  from(bucket: string): StorageBucketClient;
};

type CacheEntry = {
  url: string;
  expiresAt: number;
};

const signedUrlCache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<string | null>>();

/**
 * Resolve signed URLs for private objects.
 *
 * Returns a map keyed by the original object path. Missing/failed paths map to
 * null. The caller remains responsible for rendering a useful retry message.
 */
export async function getCachedSignedUrls(
  storage: StorageClient,
  bucket: string,
  inputPaths: readonly string[],
  expiresInSeconds = 3600,
  batchSize = 50,
): Promise<Map<string, string | null>> {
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
      const url = await pending;
      result.set(path, url);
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
      // Keep the resolver associated with the path for this batch.
      resolvers.set(key, resolvePending);
    }

    try {
      const { data, error } = await bucketClient.createSignedUrls(batch, expiresInSeconds);
      const rows = new Map((data ?? []).map((row) => [row.path, row]));
      const expiresAt = Date.now() + expiresInSeconds * 1000;

      for (const path of batch) {
        const key = `${bucket}:${path}`;
        const url = error ? null : rows.get(path)?.signedUrl ?? null;

        if (url) signedUrlCache.set(key, { url, expiresAt });
        resolvers.get(key)?.(url);
        result.set(path, url);
        inFlight.delete(key);
        resolvers.delete(key);
      }
    } catch {
      for (const path of batch) {
        const key = `${bucket}:${path}`;
        resolvers.get(key)?.(null);
        result.set(path, null);
        inFlight.delete(key);
        resolvers.delete(key);
      }
    }
  }

  return result;
}

const resolvers = new Map<string, (value: string | null) => void>();

/** Clear only the in-memory URL cache, e.g. on sign-out or account switch. */
export function clearSignedUrlCache(): void {
  signedUrlCache.clear();
  for (const resolve of resolvers.values()) resolve(null);
  resolvers.clear();
  inFlight.clear();
}
