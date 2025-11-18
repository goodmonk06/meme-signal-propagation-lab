'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { MemeMetricSnapshot } from '@/lib/api';

interface Props {
  snapshots: MemeMetricSnapshot[];
}

export default function MetricsChart({ snapshots }: Props) {
  const data = snapshots.map((snapshot) => ({
    date: new Date(snapshot.takenAt).toLocaleDateString(),
    occurrences: snapshot.totalOccurrences,
    members: snapshot.activeMembersCount,
    diversity: (snapshot.diversityScore * 100).toFixed(1),
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Metrics Over Time
      </h2>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="occurrences"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Total Occurrences"
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="members"
            stroke="#8b5cf6"
            strokeWidth={2}
            name="Active Members"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="diversity"
            stroke="#10b981"
            strokeWidth={2}
            name="Diversity %"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
