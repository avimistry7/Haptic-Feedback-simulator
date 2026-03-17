import React from 'react';
import { SlidersHorizontal, FastForward } from 'lucide-react';

interface PatternControlsProps {
  intensityScale: number;
  setIntensityScale: (val: number) => void;
  playbackSpeed: number;
  setPlaybackSpeed: (val: number) => void;
}

export const PatternControls: React.FC<PatternControlsProps> = ({
  intensityScale, setIntensityScale, playbackSpeed, setPlaybackSpeed
}) => {
  return (
    <div className="w-full mt-6 p-4 bg-black/20 rounded-md border border-white/10 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-mono text-gray-400 flex items-center gap-2">
            <SlidersHorizontal size={14} /> INTENSITY (AMPLITUDE)
          </label>
          <span className="text-xs font-mono text-white">{intensityScale.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min="0.1" max="3.0" step="0.1"
          value={intensityScale}
          onChange={(e) => setIntensityScale(parseFloat(e.target.value))}
          className="w-full accent-red-500"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-mono text-gray-400 flex items-center gap-2">
            <FastForward size={14} /> PLAYBACK SPEED
          </label>
          <span className="text-xs font-mono text-white">{playbackSpeed.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min="0.25" max="4.0" step="0.25"
          value={playbackSpeed}
          onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
          className="w-full accent-red-500"
        />
      </div>
    </div>
  );
};
