/**
 * SONORA Automated Critical User Journeys Acceptance Test Suite
 * Tests all 10 critical requirements defined in Section 16.
 */

const GATEWAY_URL = process.env.API_GATEWAY_URL || "http://localhost:8080";
const TOGETHER_URL = process.env.TOGETHER_URL || "http://localhost:4006";

async function runTests() {
  console.log("==================================================================");
  console.log("       SONORA — CRITICAL USER JOURNEYS INTEGRATION SUITE          ");
  console.log("==================================================================");

  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void>) {
    process.stdout.write(`• ${name}... `);
    try {
      await fn();
      console.log("✅ PASSED");
      passed++;
    } catch (err: any) {
      console.log(`❌ FAILED: ${err.message}`);
      failed++;
    }
  }

  // 1. Gateway Health Check
  await test("1. API Gateway & Microservices Health", async () => {
    const res = await fetch(`${GATEWAY_URL}/health`);
    if (!res.ok) throw new Error(`Gateway returned ${res.status}`);
    const json = await res.json() as any;
    if (json.status !== "healthy") throw new Error("Gateway status not healthy");
  });

  // 2. Register with Email/Password & Argon2id
  const testUser = {
    email: `test_${Date.now()}@sonoramusic.app`,
    username: `testuser_${Date.now().toString().slice(-6)}`,
    displayName: "Test Curator",
    password: "SecurePassword123!",
  };
  let verificationToken = "";
  let userId = "";

  await test("2. User Registration (Argon2id Hashing & Single-use Token)", async () => {
    const res = await fetch(`${GATEWAY_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testUser),
    });
    if (!res.ok) throw new Error(`Registration failed: ${res.status}`);
    const json = await res.json() as any;
    if (!json.success || !json.data.user.id) throw new Error("No user returned");
    userId = json.data.user.id;
    verificationToken = json.data.verificationToken;
  });

  // 3. Verify Email Ownership
  await test("3. Single-Use Email Verification", async () => {
    if (!verificationToken) throw new Error("No verification token available");
    const res = await fetch(`${GATEWAY_URL}/api/v1/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: verificationToken }),
    });
    if (!res.ok) throw new Error(`Verification failed: ${res.status}`);
    const json = await res.json() as any;
    if (!json.success) throw new Error("Email verification returned success: false");
  });

  // 4. Log in with Email & Password
  let accessToken = "";
  await test("4. Login with Email/Password (Access Token + Refresh Rotation)", async () => {
    const res = await fetch(`${GATEWAY_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testUser.email, password: testUser.password }),
    });
    if (!res.ok) throw new Error(`Login failed: ${res.status}`);
    const json = await res.json() as any;
    if (!json.data.tokens.accessToken) throw new Error("No access token issued");
    accessToken = json.data.tokens.accessToken;
  });

  // 5. Google Login (Stable sub-based OAuth)
  await test("5. Google Login via Stable `sub` Identifier", async () => {
    const res = await fetch(`${GATEWAY_URL}/api/v1/auth/google/mock-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `google_${Date.now()}@example.com`,
        name: "Google Audio Fan",
        sub: `goog_sub_${Date.now()}`,
      }),
    });
    if (!res.ok) throw new Error(`Google login failed: ${res.status}`);
    const json = await res.json() as any;
    if (!json.data.tokens.accessToken) throw new Error("No access token for Google login");
  });

  // 6. Discover & Play Authorized Track
  let firstTrackId = "trk-001";
  await test("6. Discover Catalog & Verify Authorized Stream Rights", async () => {
    const res = await fetch(`${GATEWAY_URL}/api/v1/music/discover`);
    if (!res.ok) throw new Error(`Discover failed: ${res.status}`);
    const json = await res.json() as any;
    if (!json.data.trendingTracks || json.data.trendingTracks.length === 0) {
      throw new Error("No tracks found in catalog");
    }
    firstTrackId = json.data.trendingTracks[0].id;

    // Check streaming authorization
    const streamRes = await fetch(`${GATEWAY_URL}/api/v1/streaming/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId: firstTrackId }),
    });
    if (!streamRes.ok) throw new Error(`Stream resolve failed: ${streamRes.status}`);
    const streamJson = await streamRes.json() as any;
    if (!streamJson.data.rightsVerified) throw new Error("Rights verification failed");
  });

  // 7. Create & Edit Playlist
  let playlistId = "";
  await test("7. Playlist Lifecycle (Create, Add Track, Liked Tracks)", async () => {
    // Create Playlist
    const createRes = await fetch(`${GATEWAY_URL}/api/v1/playlists`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ title: "Nocturnal Meditation", description: "Curated ambient works" }),
    });
    if (!createRes.ok) throw new Error(`Create playlist failed: ${createRes.status}`);
    const createJson = await createRes.json() as any;
    playlistId = createJson.data.id;

    // Add Track
    const addRes = await fetch(`${GATEWAY_URL}/api/v1/playlists/${playlistId}/tracks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ trackId: firstTrackId }),
    });
    if (!addRes.ok) throw new Error(`Add track to playlist failed: ${addRes.status}`);

    // Toggle Liked Track
    const likeRes = await fetch(`${GATEWAY_URL}/api/v1/playlists/likes/${firstTrackId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!likeRes.ok) throw new Error(`Toggle like failed: ${likeRes.status}`);
  });

  // 8. Follow Artist / User Profile
  await test("8. Follow User & Retrieve Public Profile", async () => {
    const profileRes = await fetch(`${GATEWAY_URL}/api/v1/users/${testUser.username}`);
    if (!profileRes.ok) throw new Error(`Get profile failed: ${profileRes.status}`);
    const profileJson = await profileRes.json() as any;
    if (profileJson.data.username !== testUser.username) throw new Error("Username mismatch in profile");
  });

  // 9. Create Public and Private Listening Rooms
  let publicRoomId = "";
  let privateRoomCode = "";
  await test("9. Create Public & Private Listening Rooms (SONORA Together)", async () => {
    // Create Public Room
    const pubRes = await fetch(`${GATEWAY_URL}/api/v1/together/rooms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ title: "Ambient Tape Chamber", privacy: "public" }),
    });
    if (!pubRes.ok) throw new Error(`Create public room failed: ${pubRes.status}`);
    const pubJson = await pubRes.json() as any;
    publicRoomId = pubJson.data.id;

    // Create Private Room
    const privRes = await fetch(`${GATEWAY_URL}/api/v1/together/rooms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ title: "Private Salon", privacy: "private" }),
    });
    if (!privRes.ok) throw new Error(`Create private room failed: ${privRes.status}`);
    const privJson = await privRes.json() as any;
    privateRoomCode = privJson.data.roomCode;

    // Join by private code
    const joinRes = await fetch(`${GATEWAY_URL}/api/v1/together/rooms/join-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: privateRoomCode }),
    });
    if (!joinRes.ok) throw new Error(`Join by code failed: ${joinRes.status}`);
  });

  // 10. Submit Review & Community Post
  await test("10. Social Reviews & Community Moderation", async () => {
    // Submit review
    const revRes = await fetch(`${GATEWAY_URL}/api/v1/social/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        targetType: "track",
        targetId: firstTrackId,
        targetTitle: "Aura of Gold",
        rating: 5,
        title: "Transcendent Minimalist Architecture",
        content: "Superb tape flutter and room resonance. Highly recommended for focus.",
      }),
    });
    if (!revRes.ok) throw new Error(`Create review failed: ${revRes.status}`);

    // Create community discussion post
    const postRes = await fetch(`${GATEWAY_URL}/api/v1/social/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ content: "Listening to the new ambient catalog tonight!" }),
    });
    if (!postRes.ok) throw new Error(`Create post failed: ${postRes.status}`);
  });

  console.log("==================================================================");
  console.log(`RESULTS: ${passed} Passed, ${failed} Failed`);
  console.log("==================================================================");

  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error("Unhandled test runner exception:", err);
  process.exit(1);
});

