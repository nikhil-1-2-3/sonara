import { TrackRights, TrackSummary, StreamingResolveResponse } from "@sonora/contracts";
import { config } from "../config/index.js";

export class StreamingResolver {
  async verifyAndResolve(trackId: string): Promise<StreamingResolveResponse> {
    // 1. Fetch Track Metadata
    const trackRes = await fetch(`${config.MUSIC_SVC_URL}/api/v1/music/tracks/${trackId}`);
    if (!trackRes.ok) {
      throw new Error("TRACK_NOT_FOUND");
    }
    const trackJson = await trackRes.json() as { success: boolean; data: TrackSummary };
    const track = trackJson.data;

    // 2. Fetch and Validate Track Rights
    const rightsRes = await fetch(`${config.MUSIC_SVC_URL}/api/v1/music/internal/tracks/${trackId}/rights`);
    if (!rightsRes.ok) {
      throw new Error("UNLICENSED_TRACK");
    }
    const rightsJson = await rightsRes.json() as { success: boolean; data: TrackRights };
    const rights = rightsJson.data;

    if (!rights.canStreamOnDemand) {
      throw new Error("STREAMING_RIGHTS_RESTRICTED");
    }

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour token

    return {
      trackId: track.id,
      streamUrl: track.audioUrl || "",
      format: "audio/mpeg",
      bitrate: 320,
      expiresAt,
      rightsVerified: true,
    };
  }

  async checkAvailability(trackId: string): Promise<{ available: boolean; canTogetherStream: boolean; rightsHolder: string }> {
    try {
      const rightsRes = await fetch(`${config.MUSIC_SVC_URL}/api/v1/music/internal/tracks/${trackId}/rights`);
      if (!rightsRes.ok) {
        return { available: false, canTogetherStream: false, rightsHolder: "Unknown" };
      }
      const rightsJson = await rightsRes.json() as { success: boolean; data: TrackRights };
      const rights = rightsJson.data;

      return {
        available: rights.canStreamOnDemand,
        canTogetherStream: rights.canTogetherStream,
        rightsHolder: rights.rightsHolder,
      };
    } catch {
      return { available: false, canTogetherStream: false, rightsHolder: "Unknown" };
    }
  }
}

export const streamingResolver = new StreamingResolver();

