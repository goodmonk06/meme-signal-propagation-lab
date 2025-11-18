const API_URL = process.env.API_URL || 'http://localhost:3000';

export interface MemeDefinition {
  id: string;
  key: string;
  phrase: string;
  descriptionMarkdown?: string;
  seedTs: string;
  metaJson?: any;
  createdAt: string;
  updatedAt: string;
  _count?: {
    occurrences: number;
    metrics: number;
  };
}

export interface MemeOccurrence {
  id: string;
  memeId: string;
  communityId?: string;
  sourceType: string;
  sourceRef?: string;
  ts: string;
  variantText: string;
  metaJson?: any;
  meme?: {
    key: string;
    phrase: string;
  };
}

export interface MemeMetricSnapshot {
  id: string;
  memeId: string;
  takenAt: string;
  totalOccurrences: number;
  activeMembersCount: number;
  diversityScore: number;
  metaJson?: any;
}

export interface RealtimeMetrics {
  memeId: string;
  totalOccurrences: number;
  activeCommunities: number;
  diversityScore: number;
  sourceTypeBreakdown: Array<{
    sourceType: string;
    count: number;
  }>;
  sampleSize: number;
}

export async function fetchMemes(): Promise<MemeDefinition[]> {
  const res = await fetch(`${API_URL}/api/memes`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch memes');
  return res.json();
}

export async function fetchMemeByKey(key: string): Promise<MemeDefinition> {
  const res = await fetch(`${API_URL}/api/memes/key/${key}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch meme');
  return res.json();
}

export async function fetchOccurrences(
  memeId: string,
  params?: { limit?: number; offset?: number }
): Promise<{ data: MemeOccurrence[]; pagination: any }> {
  const queryParams = new URLSearchParams({
    memeId,
    limit: String(params?.limit || 50),
    offset: String(params?.offset || 0),
  });

  const res = await fetch(`${API_URL}/api/occurrences?${queryParams}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch occurrences');
  return res.json();
}

export async function fetchRealtimeMetrics(memeId: string): Promise<RealtimeMetrics> {
  const res = await fetch(`${API_URL}/api/metrics/realtime/${memeId}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch realtime metrics');
  return res.json();
}

export async function fetchMetricSnapshots(
  memeId: string,
  params?: { limit?: number }
): Promise<MemeMetricSnapshot[]> {
  const queryParams = new URLSearchParams({
    memeId,
    limit: String(params?.limit || 30),
  });

  const res = await fetch(`${API_URL}/api/metrics/snapshots?${queryParams}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch metric snapshots');
  return res.json();
}
