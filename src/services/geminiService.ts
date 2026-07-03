// Client-side API proxy service targeting the secure server-side routes.
// Kept identical function signatures for seamless integration.

export const generateBios = async (data: {
  platform: string;
  name: string;
  niche: string;
  targetAudience: string;
  contentTopic: string;
  cta: string;
  style: string;
}) => {
  const response = await fetch("/api/generateBios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Gagal membuat bio.");
  }

  const resJson = await response.json();
  return resJson.data;
};

export const analyzeBio = async (imageBuffer: string, isRoast: boolean = false) => {
  const response = await fetch("/api/analyzeBio", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ imageBuffer, isRoast }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Gagal menganalisis bio.");
  }

  const resJson = await response.json();
  return resJson.data;
};

export const roastBioText = async (text: string) => {
  const response = await fetch("/api/roastBioText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Gagal melakukan roast.");
  }

  const resJson = await response.json();
  return resJson.data;
};

export const getViralBioIdeas = async (niche: string) => {
  const response = await fetch("/api/getViralBioIdeas", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ niche }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Gagal mengambil ide viral.");
  }

  const resJson = await response.json();
  return resJson.data;
};

export const generateUsernames = async (name: string, niche: string) => {
  const response = await fetch("/api/generateUsernames", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, niche }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Gagal membuat username.");
  }

  const resJson = await response.json();
  return resJson.data;
};

export const analyzeNichePositioning = async (data: {
  grandNiche: string;
  subNiche: string;
  targetAudience: string;
  targetAction: string;
  targetResult: string;
}) => {
  const response = await fetch("/api/analyzeNichePositioning", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Gagal menganalisis niche.");
  }

  const resJson = await response.json();
  return resJson.data;
};
