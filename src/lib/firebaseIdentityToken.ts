type FirebaseLookupResponse = {
  users?: Array<{
    localId?: string;
    email?: string;
    displayName?: string;
  }>;
  error?: {
    message?: string;
  };
};

type VerifyFirebaseIdentityTokenOptions = {
  apiKey?: string;
  fetchImpl?: typeof fetch;
};

export type VerifiedFirebaseIdentity = {
  uid: string;
  email: string;
  displayName: string;
};

export async function verifyFirebaseIdentityToken(
  idToken: string,
  options: VerifyFirebaseIdentityTokenOptions = {}
): Promise<VerifiedFirebaseIdentity> {
  if (!idToken) throw new Error("INVALID_ID_TOKEN");

  const apiKey = options.apiKey ?? getFirebaseApiKey();
  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(10_000)
    }
  );
  const result = await response.json() as FirebaseLookupResponse;

  if (!response.ok) {
    throw new Error(result.error?.message || `FIREBASE_AUTH_${response.status}`);
  }

  const user = result.users?.[0];
  const uid = String(user?.localId ?? "");
  if (!uid) throw new Error("INVALID_ID_TOKEN");

  return {
    uid,
    email: String(user?.email ?? ""),
    displayName: String(user?.displayName ?? "")
  };
}

function getFirebaseApiKey() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || process.env.FIREBASE_API_KEY || "";
  if (!apiKey) throw new Error("FIREBASE_API_KEY_MISSING");
  return apiKey;
}
