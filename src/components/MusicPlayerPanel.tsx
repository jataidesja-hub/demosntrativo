import { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  ExternalLink,
  Link2,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { BRAND_INFO, type AlbumItem, type TrackItem } from '../data/showcaseData';
import { parseExternalMusicEmbed } from '../services/driveSync';

interface MusicPlayerPanelProps {
  albums: AlbumItem[];
  activeAlbumIndex: number;
  isPlaying: boolean;
  onSelectAlbum: (index: number) => void;
  onPlayingChange: (playing: boolean) => void;
  driveAlbumsCount: number;
}

export function MusicPlayerPanel({
  albums,
  activeAlbumIndex,
  isPlaying,
  onSelectAlbum,
  onPlayingChange,
  driveAlbumsCount,
}: MusicPlayerPanelProps) {
  const safeAlbumIdx = Math.min(Math.max(0, activeAlbumIndex), Math.max(0, albums.length - 1));
  const activeAlbum = albums[safeAlbumIdx] ?? albums[0];

  const [mode, setMode] = useState<'drive' | 'embed'>('drive');
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [currentTimeStr, setCurrentTimeStr] = useState('0:00');
  const [durationStr, setDurationStr] = useState('0:00');

  // Spotify / YouTube link embed state
  const [externalUrl, setExternalUrl] = useState('');
  const [appliedEmbed, setAppliedEmbed] = useState<{
    provider: 'spotify' | 'youtube' | null;
    embedUrl: string | null;
    label: string;
  }>({ provider: null, embedUrl: null, label: '' });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const activeTrack: TrackItem | undefined =
    activeAlbum?.tracks[activeTrackIndex] ?? activeAlbum?.tracks[0];

  // Reset track index when switching album
  useEffect(() => {
    setActiveTrackIndex(0);
    setProgressPct(0);
  }, [safeAlbumIdx]);

  const stopDemoSynth = () => {
    if (synthTimerRef.current) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  };

  // Subtle pleasant ambient synth preview when playing demo tracks (before user uploads MP3s)
  const startDemoSynth = (freqs: number[], bpm: number) => {
    stopDemoSynth();
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      let step = 0;
      const playNote = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freqs[step % freqs.length];
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
        step += 1;
        setProgressPct((prev) => (prev >= 98 ? 0 : prev + 2.5));
      };
      playNote();
      const intervalMs = Math.max(260, Math.round((60 / Math.max(80, bpm)) * 1000));
      synthTimerRef.current = window.setInterval(playNote, intervalMs);
    } catch {
      // ignore audio context block
    }
  };

  useEffect(() => {
    return () => {
      stopDemoSynth();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const playTrack = (track: TrackItem, idx: number) => {
    setActiveTrackIndex(idx);
    stopDemoSynth();

    if (track.streamUrl && audioRef.current) {
      audioRef.current.src = track.streamUrl;
      audioRef.current
        .play()
        .then(() => onPlayingChange(true))
        .catch(() => onPlayingChange(false));
    } else if (track.demoFreqs) {
      if (audioRef.current) audioRef.current.pause();
      startDemoSynth(track.demoFreqs, activeAlbum.bpm);
      setDurationStr(track.duration || '03:30');
      onPlayingChange(true);
    }
  };

  const togglePlayPause = () => {
    if (!activeTrack) return;
    if (isPlaying) {
      stopDemoSynth();
      if (audioRef.current) audioRef.current.pause();
      onPlayingChange(false);
    } else {
      playTrack(activeTrack, activeTrackIndex);
    }
  };

  const handleNext = () => {
    if (!activeAlbum.tracks.length) return;
    const nextIdx = (activeTrackIndex + 1) % activeAlbum.tracks.length;
    playTrack(activeAlbum.tracks[nextIdx], nextIdx);
  };

  const handlePrev = () => {
    if (!activeAlbum.tracks.length) return;
    const prevIdx =
      (activeTrackIndex - 1 + activeAlbum.tracks.length) % activeAlbum.tracks.length;
    playTrack(activeAlbum.tracks[prevIdx], prevIdx);
  };

  const handleApplyExternalLink = () => {
    const parsed = parseExternalMusicEmbed(externalUrl);
    if (parsed.embedUrl) {
      stopDemoSynth();
      if (audioRef.current) audioRef.current.pause();
      setAppliedEmbed(parsed);
      onPlayingChange(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Hidden Real HTML5 Audio Element for Google Drive MP3 Streaming */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setCurrentTimeStr(formatTime(el.currentTime));
          setDurationStr(formatTime(el.duration));
          if (el.duration > 0) {
            setProgressPct((el.currentTime / el.duration) * 100);
          }
        }}
        onEnded={handleNext}
      />

      {/* Source Tabs: Google Drive Discs vs Spotify/YouTube Embed */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-xl bg-black/50 border border-white/10">
          <button
            type="button"
            onClick={() => setMode('drive')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
              mode === 'drive'
                ? 'bg-pink-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Discos & Drive ({driveAlbumsCount > 0 ? `${driveAlbumsCount} reais` : 'Demo'})
          </button>
          <button
            type="button"
            onClick={() => setMode('embed')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
              mode === 'embed'
                ? 'bg-emerald-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Spotify / YouTube
          </button>
        </div>

        <a
          href={BRAND_INFO.driveFolders.musicas}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[10px] font-mono-num text-pink-300 hover:text-pink-200"
        >
          <span>Pasta Drive</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {mode === 'drive' ? (
        <>
          {/* Disc-Format Album Selector */}
          <div className="grid grid-cols-2 gap-2">
            {albums.map((album, idx) => {
              const active = idx === safeAlbumIdx;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => {
                    stopDemoSynth();
                    if (audioRef.current) audioRef.current.pause();
                    onPlayingChange(false);
                    onSelectAlbum(idx);
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                    active
                      ? 'bg-white/12 border-pink-400/60 shadow-lg'
                      : 'bg-black/35 border-white/10 hover:bg-white/6'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full shrink-0 border border-white/30 flex items-center justify-center relative ${
                      active && isPlaying ? 'animate-spin' : ''
                    }`}
                    style={{
                      animationDuration: '3.2s',
                      background: `radial-gradient(circle, ${album.color} 0%, #090d18 68%)`,
                    }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-white/50" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{album.title}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {album.tracks.length} faixas
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Open Album Tracklist (Clickable to Play!) */}
          <div className="rounded-2xl bg-black/50 border border-white/10 p-3 space-y-1.5 max-h-40 overflow-y-auto">
            <div className="flex items-center justify-between text-[10px] font-mono-num uppercase text-slate-400 px-1 pb-1">
              <span>Faixas em · {activeAlbum.title}</span>
              <span>Clique para tocar</span>
            </div>
            {activeAlbum.tracks.map((track, idx) => {
              const isCurrent = idx === activeTrackIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => playTrack(track, idx)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-pink-500/20 text-pink-100 border border-pink-400/40'
                      : 'hover:bg-white/6 text-slate-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isCurrent && isPlaying ? (
                      <Volume2 className="w-3.5 h-3.5 text-pink-400 shrink-0 animate-pulse" />
                    ) : (
                      <Music2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    <span className="truncate font-medium">{track.title}</span>
                  </div>
                  <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                    {track.duration || 'MP3'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Real Audio Transport Controls */}
          <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {activeTrack?.title || 'Selecione uma faixa'}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {activeTrack?.artist || activeAlbum.artist}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="w-9 h-9 rounded-xl bg-pink-500 hover:bg-pink-400 text-slate-950 flex items-center justify-center shadow-lg shadow-pink-500/30 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${Math.min(100, progressPct)}%`,
                    backgroundColor: activeAlbum.color,
                  }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono-num text-slate-500">
                <span>{currentTimeStr}</span>
                <span>{durationStr}</span>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Spotify & YouTube Live Embed Mode */
        <div className="space-y-3">
          <p className="text-xs text-slate-300 leading-relaxed">
            Sim! Podemos tocar direto da sua pasta <strong>musicas</strong> no Google Drive{' '}
            <strong>ou</strong> conectar qualquer playlist/álbum do{' '}
            <strong className="text-emerald-300">Spotify</strong> ou{' '}
            <strong className="text-rose-300">YouTube</strong> aqui no player 3D:
          </p>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="Cole link do Spotify ou YouTube..."
                className="w-full rounded-xl bg-black/55 border border-white/15 pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/60"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyExternalLink}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer shrink-0"
            >
              Carregar
            </button>
          </div>

          {appliedEmbed.embedUrl ? (
            <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
              <iframe
                src={appliedEmbed.embedUrl}
                title={appliedEmbed.label}
                width="100%"
                height={appliedEmbed.provider === 'spotify' ? '152' : '200'}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="border-0"
              />
            </div>
          ) : (
            <div className="rounded-2xl bg-black/45 border border-dashed border-white/15 p-4 text-center space-y-2">
              <Disc3 className="w-6 h-6 text-emerald-400 mx-auto" />
              <div className="text-xs text-slate-300">
                Cole um link de playlist/álbum do Spotify ou vídeo/playlist do YouTube acima para
                tocar integrado ao disco 3D.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
