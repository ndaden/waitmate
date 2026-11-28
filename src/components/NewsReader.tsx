import React, { useState, useEffect, useCallback } from 'react';
import { Globe, Cpu, TrendingUp, Sparkles, RotateCcw, ExternalLink, Loader2, AlertCircle, Newspaper, ArrowLeft } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';

interface NewsArticle {
  title: string;
  source: string;
  link: string;
  pub_date: string;
}

type NewsCategory = 'top' | 'world' | 'tech' | 'business';

const CATEGORIES: { id: NewsCategory; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'top', label: 'Top', icon: Sparkles },
  { id: 'world', label: 'World', icon: Globe },
  { id: 'tech', label: 'Tech', icon: Cpu },
  { id: 'business', label: 'Business', icon: TrendingUp },
];

interface NewsReaderProps {
  onBack?: () => void;
}

export const NewsReader: React.FC<NewsReaderProps> = ({ onBack }) => {
  const [category, setCategory] = useState<NewsCategory>('top');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNews = useCallback(async (cat: NewsCategory) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await invoke<NewsArticle[]>('fetch_latest_news', { category: cat });
      if (data && data.length > 0) {
        setArticles(data);
      } else {
        setError('No news articles found');
      }
    } catch (err) {
      console.warn('fetch_latest_news error:', err);
      setError('Failed to load news');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews(category);
  }, [category, loadNews]);

  const handleSelectCategory = (cat: NewsCategory) => {
    if (cat !== category) {
      setCategory(cat);
      setArticles([]);
      loadNews(cat);
    }
  };

  const handleOpenArticle = async (url: string) => {
    try {
      await invoke('open_external_url', { url });
    } catch (e) {
      console.warn('open_external_url error:', e);
      window.open(url, '_blank');
    }
  };

  return (
    <div className="flex flex-col w-full select-none animate-in fade-in duration-150">
      {/* Keycap Category Tabs & Refresh */}
      <div className="w-full flex items-center justify-between gap-1 mb-2 pb-1.5 border-b border-dashed border-[#313244]">
        <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-0.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="keycap-sm flex items-center space-x-1 px-2 py-0.5 text-[10px] font-semibold cursor-pointer mr-0.5"
              title="Back to Hub menu"
            >
              <ArrowLeft className="w-2.5 h-2.5" />
              <span>Hub</span>
            </button>
          )}

          {CATEGORIES.map((cat) => {
            const isSelected = category === cat.id;
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`keycap-sm flex items-center space-x-1 px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                  isSelected ? 'keycap-sm-active' : ''
                }`}
              >
                <Icon className="w-2.5 h-2.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setArticles([]);
            loadNews(category);
          }}
          disabled={isLoading}
          className="keycap-sm p-1 cursor-pointer disabled:opacity-50 flex-shrink-0"
          title="Refresh headlines"
        >
          <RotateCcw className={`w-3 h-3 ${isLoading ? 'animate-spin text-[#cba6f7]' : ''}`} />
        </button>
      </div>

      {/* Scrollable News List capped at 220px to fit 460px window height */}
      <div className="w-full max-h-[220px] overflow-y-auto space-y-1.5 pr-0.5 scrollbar-thin">
        {isLoading && articles.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-[#9399b2] space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#89dceb]" />
            <span className="text-xs font-mono">Fetching {category} wire...</span>
          </div>
        ) : error && articles.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center p-3 space-y-2">
            <AlertCircle className="w-6 h-6 text-[#fab387]" />
            <span className="text-xs text-[#cdd6f4]">{error}</span>
            <button
              onClick={() => loadNews(category)}
              className="keycap-sm px-3 py-1 text-xs font-semibold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          articles.map((item, idx) => (
            <div
              key={idx}
              onClick={() => handleOpenArticle(item.link)}
              className="group p-2.5 keycap-row cursor-pointer relative"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="px-1.5 py-0.5 rounded bg-[#313244] text-[9px] font-mono font-semibold text-[#89dceb] truncate max-w-[170px]">
                  {item.source}
                </span>

                <div className="flex items-center space-x-1 text-[10px] font-mono text-[#6c7086]">
                  <span>{item.pub_date}</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#89dceb]" />
                </div>
              </div>

              <h4 className="text-[11px] font-semibold leading-snug text-[#cdd6f4] group-hover:text-[#f5e0dc] transition-colors line-clamp-2">
                {item.title}
              </h4>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-2 flex items-center justify-between w-full px-1 text-[10px] font-mono text-[#6c7086]">
        {onBack ? (
          <button
            onClick={onBack}
            className="flex items-center space-x-1 text-[#9399b2] hover:text-[#89dceb] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-2.5 h-2.5" />
            <span>Back to Menu</span>
          </button>
        ) : (
          <span className="flex items-center space-x-1">
            <Newspaper className="w-2.5 h-2.5" />
            <span>Real-time feeds</span>
          </span>
        )}
        <span>Tap article to open</span>
      </div>
    </div>
  );
};
