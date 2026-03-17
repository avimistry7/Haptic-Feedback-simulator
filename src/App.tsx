import React, { useState } from 'react';
import { HapticVisualizer } from './components/HapticVisualizer';
import { EventSelector } from './components/EventSelector';
import { CustomEventInput } from './components/CustomEventInput';
import { PatternControls } from './components/PatternControls';
import { ManualEventCreator } from './components/ManualEventCreator';
import { PREDEFINED_PATTERNS, HapticPattern } from './services/hapticService';
import { Activity } from 'lucide-react';

export default function App() {
  const [activePattern, setActivePattern] = useState<HapticPattern | null>(null);
  const [activePatternKey, setActivePatternKey] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userPatterns, setUserPatterns] = useState<Record<string, HapticPattern>>({});
  
  const [intensityScale, setIntensityScale] = useState(1.0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);

  const handleSelectPattern = (key: string, isUserPattern: boolean = false) => {
    const pattern = isUserPattern ? userPatterns[key] : PREDEFINED_PATTERNS[key];
    if (pattern) {
      setActivePattern(pattern);
      setActivePatternKey(key);
      setIsPlaying(true);
    }
  };

  const handleCustomPattern = (pattern: HapticPattern) => {
    const key = `custom_ai_${Date.now()}`;
    setUserPatterns(prev => ({ ...prev, [key]: pattern }));
    setActivePattern(pattern);
    setActivePatternKey(key);
    setIsPlaying(true);
  };

  const handleAddManualPattern = (key: string, pattern: HapticPattern) => {
    setUserPatterns(prev => ({ ...prev, [key]: pattern }));
    setActivePattern(pattern);
    setActivePatternKey(key);
    setIsPlaying(true);
  };

  const handleStop = () => {
    setIsPlaying(false);
  };

  const handlePlaybackComplete = () => {
    setIsPlaying(false);
    setActivePatternKey(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md widget-container p-6 sm:p-8">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 border-b border-white/10 pb-6">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
            <Activity size={20} className="text-gray-300" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white">Haptic Simulator</h1>
            <p className="text-xs text-gray-400 font-mono mt-1">v1.1.0 // TACTILE_ENGINE</p>
          </div>
        </div>

        {/* Visualizer */}
        <HapticVisualizer 
          pattern={activePattern} 
          isPlaying={isPlaying} 
          onPlaybackComplete={handlePlaybackComplete}
          intensityScale={intensityScale}
          playbackSpeed={playbackSpeed}
        />

        {/* Pattern Modifiers */}
        <PatternControls 
          intensityScale={intensityScale}
          setIntensityScale={setIntensityScale}
          playbackSpeed={playbackSpeed}
          setPlaybackSpeed={setPlaybackSpeed}
        />

        {/* Predefined & Custom Events */}
        <EventSelector 
          onSelect={handleSelectPattern} 
          activePatternKey={activePatternKey} 
          isPlaying={isPlaying} 
          onStop={handleStop}
          userPatterns={userPatterns}
        />

        {/* Manual Event Creator */}
        <ManualEventCreator onAddPattern={handleAddManualPattern} />

        {/* AI Generator */}
        <CustomEventInput onPatternGenerated={handleCustomPattern} />

      </div>
    </div>
  );
}

