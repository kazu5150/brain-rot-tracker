'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

interface Stats {
  period: string;
  totalDuration: number;
  totalMinutes: number;
  totalHours: number;
  remainingMinutes: number;
  sessionCount: number;
  byPlatform: Record<string, { count: number; duration: number }>;
  byDate: Record<string, number>;
  sessions: any[];
}

export default function Home() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('day');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [period]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/stats?period=${period}`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}時間 ${mins}分`;
    }
    return `${mins}分`;
  };

  const getPlatformName = (platform: string) => {
    const names: Record<string, string> = {
      'youtube_shorts': 'YouTube Shorts',
      'tiktok': 'TikTok',
      'instagram_reels': 'Instagram Reels'
    };
    return names[platform] || platform;
  };

  const getPeriodText = () => {
    switch (period) {
      case 'day': return '今日';
      case 'week': return '今週';
      case 'month': return '今月';
    }
  };

  // Prepare chart data
  const chartData = stats ? Object.entries(stats.byDate).map(([date, duration]) => ({
    date: format(new Date(date), 'MM/dd'),
    minutes: Math.floor((duration as number) / 60)
  })).reverse() : [];

  if (loading) {
    return (
      <main className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="text-gray-500">読み込み中...</div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">🧠 Brain Rot Tracker</h1>
          <div className="flex items-center gap-4">
            <a
              href="/settings"
              className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
            >
              ⚙️ 設定
            </a>
            <div className="flex gap-2">
            <button
              onClick={() => setPeriod('day')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                period === 'day'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              今日
            </button>
            <button
              onClick={() => setPeriod('week')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                period === 'week'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              今週
            </button>
            <button
              onClick={() => setPeriod('month')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                period === 'month'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              今月
            </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-sm font-medium text-gray-600 mb-2">
              {getPeriodText()}の視聴時間
            </h2>
            <p className="text-3xl font-bold text-blue-600">
              {formatTime(stats?.totalMinutes || 0)}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {stats?.sessionCount || 0} セッション
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-sm font-medium text-gray-600 mb-2">
              平均セッション時間
            </h2>
            <p className="text-3xl font-bold text-green-600">
              {stats?.sessionCount
                ? formatTime(Math.floor(stats.totalMinutes / stats.sessionCount))
                : '0分'}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-sm font-medium text-gray-600 mb-2">
              最も使用したプラットフォーム
            </h2>
            <p className="text-3xl font-bold text-purple-600">
              {stats?.byPlatform && Object.keys(stats.byPlatform).length > 0
                ? getPlatformName(
                    Object.entries(stats.byPlatform).sort(
                      ([, a], [, b]) => b.duration - a.duration
                    )[0][0]
                  )
                : 'データなし'}
            </p>
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
            <h2 className="text-lg font-semibold mb-4">視聴時間の推移</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis label={{ value: '分', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Bar dataKey="minutes" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Platform Breakdown */}
        {stats?.byPlatform && Object.keys(stats.byPlatform).length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
            <h2 className="text-lg font-semibold mb-4">プラットフォーム別</h2>
            <div className="space-y-4">
              {Object.entries(stats.byPlatform).map(([platform, data]) => (
                <div key={platform}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-gray-900">{getPlatformName(platform)}</span>
                    <span className="text-gray-700 font-medium">
                      {formatTime(Math.floor(data.duration / 60))} • {data.count} セッション
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${(data.duration / (stats.totalDuration || 1)) * 100}%`
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Sessions */}
        {stats?.sessions && stats.sessions.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold mb-4">最近のセッション</h2>
            <div className="space-y-3">
              {stats.sessions.slice(0, 10).map((session) => (
                <div
                  key={session.id}
                  className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                >
                  <div>
                    <span className="font-bold text-gray-900">{getPlatformName(session.platform)}</span>
                    <span className="text-sm text-gray-600 ml-2">
                      {new Date(session.start_time).toLocaleString('ja-JP')}
                    </span>
                  </div>
                  <span className="text-gray-900 font-semibold">
                    {Math.floor(session.duration / 60)}分 {session.duration % 60}秒
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Data Message */}
        {stats && stats.sessionCount === 0 && (
          <div className="bg-white p-12 rounded-lg shadow-sm border border-gray-200 text-center">
            <p className="text-gray-500 text-lg">
              {getPeriodText()}のデータはまだありません
            </p>
            <p className="text-gray-400 text-sm mt-2">
              ブラウザ拡張機能をインストールして、YouTube Shortsを視聴すると自動的に記録されます
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
