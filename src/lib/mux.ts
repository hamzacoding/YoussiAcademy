/**
 * Mux Integration for video upload and management
 * Requires NEXT_PUBLIC_MUX_TOKEN_ID and NEXT_PUBLIC_MUX_TOKEN_SECRET environment variables
 */

const MUX_TOKEN_ID = process.env.NEXT_PUBLIC_MUX_TOKEN_ID;
const MUX_TOKEN_SECRET = process.env.NEXT_PUBLIC_MUX_TOKEN_SECRET;

const MUX_API_BASE = "https://api.mux.com";

interface MuxUploadResponse {
  data: {
    id: string;
    url: string;
    status: string;
    new_asset_settings?: {
      playback_policy: string[];
    };
  };
}

interface MuxAssetResponse {
  data: {
    id: string;
    playback_ids: Array<{
      id: string;
      policy: string;
    }>;
    duration?: number;
    status: string;
  };
}

/**
 * Create a direct upload URL for video files
 * @returns Upload URL and upload ID
 */
export async function createMuxDirectUpload(): Promise<{
  uploadUrl: string;
  uploadId: string;
}> {
  if (!MUX_TOKEN_ID || !MUX_TOKEN_SECRET) {
    throw new Error("Mux credentials not configured");
  }

  const credentials = Buffer.from(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`).toString(
    "base64"
  );

  const response = await fetch(`${MUX_API_BASE}/video/v1/uploads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${credentials}`,
    },
    body: JSON.stringify({
      new_asset_settings: {
        playback_policy: ["public"],
      },
      cors_origin: process.env.NEXT_PUBLIC_APP_URL || "*",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Mux upload creation failed: ${JSON.stringify(error)}`);
  }

  const data: MuxUploadResponse = await response.json();

  return {
    uploadUrl: data.data.url,
    uploadId: data.data.id,
  };
}

/**
 * Get asset details from Mux
 * @param assetId Mux asset ID
 * @returns Asset details including playback ID
 */
export async function getMuxAsset(assetId: string): Promise<{
  assetId: string;
  playbackId: string;
  duration?: number;
  status: string;
}> {
  if (!MUX_TOKEN_ID || !MUX_TOKEN_SECRET) {
    throw new Error("Mux credentials not configured");
  }

  const credentials = Buffer.from(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`).toString(
    "base64"
  );

  const response = await fetch(`${MUX_API_BASE}/video/v1/assets/${assetId}`, {
    headers: {
      Authorization: `Basic ${credentials}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Mux asset fetch failed: ${JSON.stringify(error)}`);
  }

  const data: MuxAssetResponse = await response.json();

  return {
    assetId: data.data.id,
    playbackId: data.data.playback_ids[0]?.id || "",
    duration: data.data.duration,
    status: data.data.status,
  };
}

/**
 * Delete a Mux asset
 * @param assetId Mux asset ID to delete
 */
export async function deleteMuxAsset(assetId: string): Promise<void> {
  if (!MUX_TOKEN_ID || !MUX_TOKEN_SECRET) {
    throw new Error("Mux credentials not configured");
  }

  const credentials = Buffer.from(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`).toString(
    "base64"
  );

  const response = await fetch(`${MUX_API_BASE}/video/v1/assets/${assetId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Basic ${credentials}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Mux asset deletion failed: ${JSON.stringify(error)}`);
  }
}

/**
 * Get Mux video player URL
 * @param playbackId Mux playback ID
 * @returns Full playback URL
 */
export function getMuxPlaybackUrl(playbackId: string): string {
  return `https://stream.mux.com/${playbackId}.m3u8`;
}

/**
 * Get Mux video thumbnail URL
 * @param playbackId Mux playback ID
 * @param options Thumbnail options (width, height, time)
 * @returns Thumbnail URL
 */
export function getMuxThumbnailUrl(
  playbackId: string,
  options?: { width?: number; height?: number; time?: number }
): string {
  const params = new URLSearchParams();
  if (options?.width) params.append("width", options.width.toString());
  if (options?.height) params.append("height", options.height.toString());
  if (options?.time) params.append("time", options.time.toString());

  const queryString = params.toString();
  return `https://image.mux.com/${playbackId}/thumbnail.jpg${
    queryString ? `?${queryString}` : ""
  }`;
}
