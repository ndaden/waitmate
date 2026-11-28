import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Video, Play, RotateCcw, X, Flame, Music, Sparkles, Loader2, Volume2, VolumeX, AlertCircle, ExternalLink } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';

interface YouTubePlayerProps {
  onBack?: () => void;
}

const PRESET_TOPICS = [
  { label: 'Lo-Fi', query: 'lofi hip hop radio beats to relax study', icon: Music },
  { label: 'Shorts Fun', query: 'funny viral shorts compilation', icon: Flame },
  { label: 'Cats', query: 'funny cats compilation', icon: Sparkles },
  { label: 'Synthwave', query: 'synthwave chill mix', icon: Music },
  { label: 'Gaming', query: 'satisfying gaming moments highlights', icon: Play },
];

export const YouTubePlayer: React.FC<YouTubePlayerProps> = () => {
  const [query, setQuery] = useState(() => {
    return localStorage.getItem('waitmate_yt_query') || 'lofi beats';
  });
  const [activeQuery, setActiveQuery] = useState(() => {
    return localStorage.getItem('waitmate_yt_query') || 'lofi beats';
  });
  const [videoId, setVideoId] = useState<string>('jfKfPfyJRdk');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seenIdsRef = useRef<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('waitmate_yt_seen');
      if (saved) {
        seenIdsRef.current = JSON.parse(saved);
      }
    } catch {
      seenIdsRef.current = [];
    }
  }, []);

  const fetchRandomVideo = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setHasError(false);

    if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
    loadingTimerRef.current = setTimeout(() => {
      setIsLoading(false);
    }, 3500);

    try {
      const id = await invoke<string>('search_random_youtube_video', {
        query: searchQuery.trim(),
        excludedIds: seenIdsRef.current.slice(-40),
      });
      if (id) {
        setVideoId(id);
        const next = [...seenIdsRef.current.filter((item) => item !== id), id].slice(-50);
        seenIdsRef.current = next;
        localStorage.setItem('waitmate_yt_seen', JSON.stringify(next));
      }
    } catch (err) {
      console.warn('YouTube search error:', err);
      setVideoId('jfKfPfyJRdk');
    } finally {
      setIsLoading(false);
      if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (activeQuery) {
      localStorage.setItem('waitmate_yt_query', activeQuery);
      fetchRandomVideo(activeQuery);
    }
  }, [activeQuery, fetchRandomVideo]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data?.event === 'onError' || (data?.event === 'infoDelivery' && data?.info?.errorCode)) {
          setHasError(true);
          setTimeout(() => {
            fetchRandomVideo(activeQuery);
          }, 800);
        }
      } catch {
        // Ignore non-JSON iframe messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeQuery, fetchRandomVideo]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (query.trim()) {
      if (query.trim() === activeQuery) {
        fetchRandomVideo(query.trim());
      } else {
        setActiveQuery(query.trim());
      }
    }
  };

  const handleSelectPreset = (presetQuery: string) => {
    setQuery(presetQuery);
    if (presetQuery === activeQuery) {
      fetchRandomVideo(presetQuery);
    } else {
      setActiveQuery(presetQuery);
    }
  };

  const handleNextVideo = () => {
    fetchRandomVideo(activeQuery);
  };

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({
          event: 'command',
          func: nextMuted ? 'mute' : 'unMute',
          args: '',
        }),
        '*'
      );
    } catch (e) {
      console.warn('postMessage mute error:', e);
    }
  };

  const embedUrl = `http://127.0.0.1:9999/yt?v=${encodeURIComponent(videoId)}&mute=${isMuted ? 1 : 0}`;

  return (
    <div className="flex flex-col items-center w-full select-none animate-in fade-in duration-150">
      {/* Terminal Search Bar */}
      <form onSubmit={handleSearch} className="w-full mb-2">
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keyword (e.g. lofi, cats, gaming)..."
            className="w-full py-1.5 pl-8 pr-16 rounded-xl bg-[#11111b] border border-[#313244] focus:border-[#cba6f7] text-xs font-mono text-[#cdd6f4] placeholder:text-[#6c7086] focus:outline-none transition-colors"
          />
          <Search className="w-3.5 h-3.5 text-[#6c7086] absolute left-2.5 pointer-events-none" />

          <div className="absolute right-1.5 flex items-center space-x-1">
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="p-1 rounded-md text-[#6c7086] hover:text-[#cdd6f4] transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
            <button
              type="submit"
              className="px-2 py-0.5 rounded-lg bg-[#f38ba8] hover:bg-[#f59fb7] text-[#11111b] border border-[#f38ba8] border-b-[2.5px] border-b-[#a34865] active:translate-y-[1px] text-[11px] font-bold transition-all cursor-pointer flex items-center space-x-1"
            >
              {isLoading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <>
                  <Play className="w-2.5 h-2.5 fill-current" />
                  <span>Go</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Keycap Preset Topics */}
      <div className="w-full flex items-center space-x-1.5 mb-2 overflow-x-auto no-scrollbar py-0.5">
        {PRESET_TOPICS.map((preset) => {
          const isSelected = activeQuery === preset.query;
          const Icon = preset.icon;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleSelectPreset(preset.query)}
              className={`keycap-sm flex-shrink-0 flex items-center space-x-1 px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                isSelected ? 'keycap-sm-active' : ''
              }`}
            >
              <Icon className="w-2.5 h-2.5" />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>

      {/* CRT Framed YouTube Player */}
      <div className="w-full aspect-video rounded-xl overflow-hidden bg-[#11111b] border-2 border-[#313244] relative flex items-center justify-center">
        {videoId ? (
          <iframe
            ref={iframeRef}
            key={`${videoId}-${isMuted}`}
            src={embedUrl}
            title="YouTube Player"
            className="w-full h-full border-0 pointer-events-none"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            onLoad={() => setIsLoading(false)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-[#6c7086] space-y-1">
            <Video className="w-8 h-8" />
            <span className="text-xs">Type a keyword</span>
          </div>
        )}

        {isLoading && (
          <div className="absolute inset-0 bg-[#11111b]/70 flex items-center justify-center pointer-events-none">
            <Loader2 className="w-6 h-6 text-[#cba6f7] animate-spin" />
          </div>
        )}

        {hasError && !isLoading && (
          <div className="absolute inset-0 bg-[#11111b]/90 flex flex-col items-center justify-center text-[#9399b2] p-2 text-center space-y-1.5 z-10">
            <AlertCircle className="w-5 h-5 text-[#fab387]" />
            <span className="text-[11px] text-[#cdd6f4]">Video restricted on embed</span>
            <button
              onClick={handleNextVideo}
              className="keycap-sm px-2.5 py-1 text-[10px] font-semibold cursor-pointer"
            >
              Play another video
            </button>
          </div>
        )}

        {/* Keycap Sound Toggle */}
        <button
          onClick={toggleSound}
          className="keycap-sm absolute bottom-2 right-2 px-2 py-1 cursor-pointer flex items-center space-x-1 text-[10px] z-20"
          title={isMuted ? 'Unmute sound' : 'Mute sound'}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#9399b2]" />
              <span className="text-[9px] text-[#9399b2]">Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#a6e3a1]" />
              <span className="text-[9px] font-semibold text-[#a6e3a1]">Sound on</span>
            </>
          )}
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="w-full mt-2 flex items-center justify-between px-1 text-[10px] text-[#6c7086]">
        <span className="truncate max-w-[150px] text-[#9399b2] font-mono">
          {activeQuery}
        </span>

        <div className="flex items-center space-x-2.5">
          {videoId && (
            <button
              onClick={() => invoke('open_external_url', { url: `https://www.youtube.com/watch?v=${videoId}` })}
              className="flex items-center space-x-1 text-[#9399b2] hover:text-[#89dceb] transition-colors cursor-pointer"
              title="Open video on YouTube"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Watch</span>
            </button>
          )}

          <button
            onClick={handleNextVideo}
            disabled={isLoading}
            className="flex items-center space-x-1 text-[#9399b2] hover:text-[#f38ba8] transition-colors cursor-pointer disabled:opacity-50"
            title="Pick another random video"
          >
            <RotateCcw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Random video</span>
          </button>
        </div>
      </div>
    </div>
  );
};
