'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { COLOR_THEMES, type ColorTheme } from '@/lib/colors';
import { setColorTheme, getColorTheme } from '@/components/theme-provider';

interface DailyLimit {
  id: string;
  platform: string;
  limit_minutes: number;
  created_at: string;
  updated_at: string;
}

export default function SettingsPage() {
  const [limits, setLimits] = useState<DailyLimit[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<ColorTheme>('teal');

  useEffect(() => {
    fetchLimits();
    setSelectedColor(getColorTheme());
  }, []);

  const fetchLimits = async () => {
    try {
      const response = await fetch('/api/limits');
      const data = await response.json();
      setLimits(data);
    } catch (error) {
      console.error('Failed to fetch limits:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLimit = async (platform: string, minutes: number) => {
    setSaving(platform);
    try {
      const response = await fetch('/api/limits', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, limit_minutes: minutes })
      });

      if (response.ok) {
        await fetchLimits();
      }
    } catch (error) {
      console.error('Failed to update limit:', error);
    } finally {
      setSaving(null);
    }
  };

  const getPlatformName = (platform: string) => {
    const names: Record<string, string> = {
      'youtube_shorts': 'YouTube Shorts',
      'tiktok': 'TikTok',
      'instagram_reels': 'Instagram Reels'
    };
    return names[platform] || platform;
  };

  const handleColorChange = (color: ColorTheme) => {
    setSelectedColor(color);
    setColorTheme(color);
  };

  if (loading) {
    return (
      <main className="min-h-screen p-8 bg-background">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="text-muted-foreground">読み込み中...</div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 bg-background">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-accent hover:underline mb-4 inline-block">
            ← ダッシュボードに戻る
          </Link>
          <h1 className="text-4xl font-bold">⚙️ 設定</h1>
        </div>

        {/* Color Theme Selection */}
        <div className="bg-card p-6 rounded-lg shadow-sm border mb-6">
          <h2 className="text-xl font-semibold mb-3">🎨 アクセントカラー</h2>
          <p className="text-muted-foreground mb-6 text-sm">
            お好みのカラーテーマを選択してください。変更は即座に反映されます。
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(COLOR_THEMES).map(([key, theme]) => (
              <button
                key={key}
                onClick={() => handleColorChange(key as ColorTheme)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedColor === key
                    ? 'border-accent scale-105 shadow-lg'
                    : 'border-border hover:border-muted-foreground'
                }`}
              >
                <div
                  className="w-full h-16 rounded-md mb-3"
                  style={{ backgroundColor: theme.preview }}
                />
                <div className="text-sm font-medium text-center">{theme.name}</div>
                {selectedColor === key && (
                  <div className="text-xs text-accent text-center mt-1">✓ 選択中</div>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-6">日次制限時間</h2>
          <p className="text-muted-foreground mb-6">
            各プラットフォームの1日あたりの視聴時間制限を設定します。制限時間に達すると、ブラウザ拡張機能が通知を表示します。
          </p>

          <div className="space-y-6">
            {limits.map((limit) => (
              <div key={limit.id} className="border-b pb-6 last:border-0">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-lg font-medium">
                    {getPlatformName(limit.platform)}
                  </label>
                  <span className="text-sm text-muted-foreground">
                    現在: <span className="text-accent font-semibold">{limit.limit_minutes}分</span>
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="5"
                    max="180"
                    step="5"
                    value={limit.limit_minutes}
                    onChange={(e) => {
                      const newMinutes = parseInt(e.target.value);
                      setLimits(limits.map(l =>
                        l.platform === limit.platform
                          ? { ...l, limit_minutes: newMinutes }
                          : l
                      ));
                    }}
                    onMouseUp={(e) => {
                      const newMinutes = parseInt((e.target as HTMLInputElement).value);
                      updateLimit(limit.platform, newMinutes);
                    }}
                    onTouchEnd={(e) => {
                      const newMinutes = parseInt((e.target as HTMLInputElement).value);
                      updateLimit(limit.platform, newMinutes);
                    }}
                    className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                  <div className="flex items-center gap-2 min-w-[120px]">
                    <input
                      type="number"
                      min="5"
                      max="180"
                      value={limit.limit_minutes}
                      onChange={(e) => {
                        const newMinutes = parseInt(e.target.value) || 5;
                        setLimits(limits.map(l =>
                          l.platform === limit.platform
                            ? { ...l, limit_minutes: newMinutes }
                            : l
                        ));
                      }}
                      onBlur={(e) => {
                        const newMinutes = parseInt(e.target.value) || 5;
                        updateLimit(limit.platform, newMinutes);
                      }}
                      className="w-16 px-2 py-1 border rounded text-center"
                    />
                    <span className="text-muted-foreground">分</span>
                    {saving === limit.platform && (
                      <span className="text-sm text-muted-foreground">保存中...</span>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>5分</span>
                  <span>90分</span>
                  <span>180分 (3時間)</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 bg-accent/10 border border-accent/20 rounded-lg">
            <h3 className="font-semibold mb-2 text-accent">💡 ヒント</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• 制限時間に達すると、ブラウザ拡張機能がアラートを表示します</li>
              <li>• 健康的な視聴習慣のために、1日30分以下を推奨します</li>
              <li>• 設定は自動的に保存されます</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 bg-card p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">ブラウザ拡張機能</h2>
          <p className="text-muted-foreground mb-4">
            視聴時間の自動トラッキングには、ブラウザ拡張機能のインストールが必要です。
          </p>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>インストール方法:</strong></p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Chrome/Edgeで <code className="bg-muted px-2 py-1 rounded">chrome://extensions/</code> を開く</li>
              <li>右上の「デベロッパーモード」を有効化</li>
              <li>「パッケージ化されていない拡張機能を読み込む」をクリック</li>
              <li>プロジェクトの <code className="bg-muted px-2 py-1 rounded">extension</code> フォルダを選択</li>
            </ol>
          </div>
        </div>
      </div>
    </main>
  );
}
