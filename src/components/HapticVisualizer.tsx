import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { HapticPattern } from '../services/hapticService';
import { audioEngine } from '../services/audioService';

interface HapticVisualizerProps {
  pattern: HapticPattern | null;
  isPlaying: boolean;
  onPlaybackComplete: () => void;
  intensityScale: number;
  playbackSpeed: number;
}

const HISTORY_LENGTH = 40; // Number of bars to show

export const HapticVisualizer: React.FC<HapticVisualizerProps> = ({ 
  pattern, isPlaying, onPlaybackComplete, intensityScale, playbackSpeed 
}) => {
  const [history, setHistory] = useState<number[]>(Array(HISTORY_LENGTH).fill(0));
  const [currentIntensity, setCurrentIntensity] = useState(0);
  const [timecode, setTimecode] = useState("00:00:000");
  
  const timeoutRef = useRef<number | null>(null);
  const playbackIndexRef = useRef(0);
  const elapsedRef = useRef(0);

  // Refs for real-time updates without restarting the effect
  const intensityScaleRef = useRef(intensityScale);
  const playbackSpeedRef = useRef(playbackSpeed);
  const patternRef = useRef(pattern);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => { intensityScaleRef.current = intensityScale; }, [intensityScale]);
  useEffect(() => { playbackSpeedRef.current = playbackSpeed; }, [playbackSpeed]);
  useEffect(() => { patternRef.current = pattern; }, [pattern]);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  useEffect(() => {
    if (isPlaying && pattern) {
      playbackIndexRef.current = 0;
      elapsedRef.current = 0;
      setHistory(Array(HISTORY_LENGTH).fill(0));
      
      // Start audio engine
      audioEngine.start(pattern.soundType || 'pulse');
      
      const tick = () => {
        if (!isPlayingRef.current || !patternRef.current) return;

        const currentPattern = patternRef.current;
        const idx = playbackIndexRef.current;

        if (idx < currentPattern.intensities.length) {
          const rawIntensity = currentPattern.intensities[idx];
          const scaledIntensity = Math.min(1, Math.max(0, rawIntensity * intensityScaleRef.current));
          
          setCurrentIntensity(scaledIntensity);
          setHistory(prev => [...prev.slice(1), scaledIntensity]);
          
          // Try to vibrate if supported
          if (scaledIntensity > 0.2 && navigator.vibrate) {
            navigator.vibrate(50);
          }

          // Update audio
          audioEngine.update(scaledIntensity, currentPattern.soundType || 'pulse');

          // Update timecode
          elapsedRef.current += (50 / playbackSpeedRef.current);
          const displayElapsed = elapsedRef.current;
          
          const mins = Math.floor(displayElapsed / 60000).toString().padStart(2, '0');
          const secs = Math.floor((displayElapsed % 60000) / 1000).toString().padStart(2, '0');
          const ms = Math.floor(displayElapsed % 1000).toString().padStart(3, '0');
          setTimecode(`${mins}:${secs}:${ms}`);

          playbackIndexRef.current++;
          
          const nextTickDelay = 50 / playbackSpeedRef.current;
          timeoutRef.current = window.setTimeout(tick, nextTickDelay);
        } else {
          // Playback finished
          setCurrentIntensity(0);
          audioEngine.stop();
          onPlaybackComplete();
        }
      };

      timeoutRef.current = window.setTimeout(tick, 50 / playbackSpeedRef.current);
    } else {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setCurrentIntensity(0);
      audioEngine.stop();
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      audioEngine.stop();
    };
  }, [isPlaying, pattern, onPlaybackComplete]);

  return (
    <div className="flex flex-col items-center w-full">
      {/* Main Visualizer Area */}
      <div className="relative w-full h-48 bg-black/40 rounded-lg border border-white/10 overflow-hidden flex items-end p-4 gap-1">
        {history.map((val, i) => {
          // Calculate color based on intensity
          const hue = 120 - (val * 120); // 120 is green, 0 is red
          const color = `hsl(${hue}, 100%, 50%)`;
          
          return (
            <motion.div
              key={i}
              className="flex-1 rounded-t-sm"
              style={{
                backgroundColor: val > 0 ? color : '#333',
                opacity: val > 0 ? 0.8 + (val * 0.2) : 0.3,
              }}
              animate={{
                height: `${Math.max(2, val * 100)}%`
              }}
              transition={{ type: 'tween', duration: 0.05 }}
            />
          );
        })}
        
        {/* Overlay for current intensity glow */}
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-75"
          style={{
            background: `radial-gradient(circle at center, rgba(255,${Math.max(0, 255 - currentIntensity*255)},0,${Math.min(1, currentIntensity * 0.15)}) 0%, transparent 70%)`
          }}
        />
      </div>

      {/* Info Bar */}
      <div className="flex justify-between items-center w-full mt-4 px-2">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isPlaying ? 'bg-red-500 animate-pulse shadow-[0_0_10px_rgba(255,0,0,0.8)]' : 'bg-gray-600'}`} />
          <span className="status-label">{isPlaying ? 'SIMULATING' : 'READY'}</span>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="timer-display text-white">{timecode}</span>
          <span className="status-label text-xs mt-1">
            {pattern ? pattern.name : 'NO PATTERN'}
          </span>
        </div>
      </div>
    </div>
  );
};

