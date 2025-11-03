'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface Stats {
  period: string;
  totalDuration: number;
  totalMinutes: number;
  totalHours: number;
  remainingMinutes: number;
  sessionCount: number;
  byPlatform: Record<string, { count: number; duration: number }>;
  byDate: Record<string, number>;
  byDateAndPlatform: Record<string, Record<string, number>>;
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

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      'youtube_shorts': 'bg-red-500',
      'tiktok': 'bg-pink-500',
      'instagram_reels': 'bg-purple-500'
    };
    return colors[platform] || 'bg-gray-500';
  };

  const getPlatformChartColor = (platform: string) => {
    // Use accent color with different opacities/variations for each platform
    const platformOrder = ['youtube_shorts', 'tiktok', 'instagram_reels'];
    const index = platformOrder.indexOf(platform);

    // Return accent color with different opacity levels
    if (index === 0) return 'hsl(var(--accent) / 1)'; // 100% opacity
    if (index === 1) return 'hsl(var(--accent) / 0.7)'; // 70% opacity
    if (index === 2) return 'hsl(var(--accent) / 0.4)'; // 40% opacity

    return 'hsl(var(--accent) / 0.5)';
  };

  const getPlatformIcon = (platform: string) => {
    const icons: Record<string, string> = {
      'youtube_shorts': '📺',
      'tiktok': '🎵',
      'instagram_reels': '📷'
    };
    return icons[platform] || '📱';
  };

  // Prepare chart data with platform breakdown
  const chartData = stats?.byDateAndPlatform ? Object.entries(stats.byDateAndPlatform).map(([date, platforms]) => {
    const dataPoint: any = {
      date: format(new Date(date), 'MM/dd')
    };
    // Add each platform's minutes to the data point
    Object.entries(platforms).forEach(([platform, duration]) => {
      dataPoint[platform] = Math.floor((duration as number) / 60);
    });
    return dataPoint;
  }).reverse() : [];

  // Get all platforms present in the data for rendering bars
  const platformsInData = stats?.byDateAndPlatform
    ? Array.from(new Set(
        Object.values(stats.byDateAndPlatform).flatMap(platforms => Object.keys(platforms))
      ))
    : [];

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
    <main className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Brain Rot Tracker</h1>
            <p className="text-muted-foreground mt-1">ショート動画の視聴を可視化</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/settings"
              className="text-sm text-muted-foreground hover:text-accent transition"
            >
              設定
            </a>
            <div className="flex gap-1 bg-muted p-1 rounded-lg">
              <button
                onClick={() => setPeriod('day')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition ${
                  period === 'day'
                    ? 'bg-accent text-accent-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                今日
              </button>
              <button
                onClick={() => setPeriod('week')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition ${
                  period === 'week'
                    ? 'bg-accent text-accent-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                今週
              </button>
              <button
                onClick={() => setPeriod('month')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition ${
                  period === 'month'
                    ? 'bg-accent text-accent-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                今月
              </button>
            </div>
          </div>
        </div>

        {/* Total Time Overview */}
        {stats && stats.totalMinutes > 0 && (
          <Card className="mb-8 border-none shadow-none bg-muted/50">
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">{getPeriodText()}の視聴時間</p>
                <p className="text-6xl font-bold tracking-tighter text-accent">{formatTime(stats.totalMinutes)}</p>
                <p className="text-sm text-muted-foreground">
                  {stats.sessionCount} セッション • 平均 {stats.sessionCount > 0 ? formatTime(Math.floor(stats.totalMinutes / stats.sessionCount)) : '0分'}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Platform Breakdown */}
        {stats?.byPlatform && Object.keys(stats.byPlatform).length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">プラットフォーム別</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(stats.byPlatform)
                .sort(([, a], [, b]) => b.duration - a.duration)
                .map(([platform, data]) => (
                  <Card key={platform} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{getPlatformName(platform)}</CardTitle>
                        <span className="text-3xl font-bold text-accent">{Math.floor(data.duration / 60)}<span className="text-base font-normal text-muted-foreground">分</span></span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Progress value={(data.duration / (stats.totalDuration || 1)) * 100} className="h-2" />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{data.count} セッション</span>
                        <span>{((data.duration / (stats.totalDuration || 1)) * 100).toFixed(0)}%</span>
                      </div>
                    </CardContent>
                  </Card>
              ))}
            </div>
          </div>
        )}

        {/* Chart */}
        {chartData.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-lg">視聴時間の推移</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} label={{ value: '分', angle: -90, position: 'insideLeft' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                    formatter={(value: number, name: string) => [
                      `${value}分`,
                      getPlatformName(name)
                    ]}
                  />
                  <Legend
                    formatter={(value: string) => getPlatformName(value)}
                    wrapperStyle={{ paddingTop: '20px' }}
                  />
                  {platformsInData.map((platform) => (
                    <Bar
                      key={platform}
                      dataKey={platform}
                      fill={getPlatformChartColor(platform)}
                      radius={[4, 4, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Recent Sessions */}
        {stats?.sessions && stats.sessions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">最近のセッション</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.sessions.slice(0, 10).map((session) => (
                  <div
                    key={session.id}
                    className="flex justify-between items-center py-3 border-b last:border-0"
                  >
                    <div className="space-y-1">
                      <div className="font-medium">{getPlatformName(session.platform)}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(session.start_time).toLocaleString('ja-JP')}
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {Math.floor(session.duration / 60)}分 {session.duration % 60}秒
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* No Data Message */}
        {stats && stats.sessionCount === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                {getPeriodText()}のデータはまだありません
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                ブラウザ拡張機能をインストールして、YouTube Shortsを視聴すると自動的に記録されます
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
