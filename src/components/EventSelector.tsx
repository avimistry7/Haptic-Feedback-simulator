import React from 'react';
import { PREDEFINED_PATTERNS, HapticPattern } from '../services/hapticService';
import { Play, Square } from 'lucide-react';

interface EventSelectorProps {
  onSelect: (patternKey: string, isUserPattern?: boolean) => void;
  activePatternKey: string | null;
  isPlaying: boolean;
  onStop: () => void;
  userPatterns: Record<string, HapticPattern>;
}

export const EventSelector: React.FC<EventSelectorProps> = ({ onSelect, activePatternKey, isPlaying, onStop, userPatterns }) => {
  const renderPatternButton = (key: string, pattern: HapticPattern, isUserPattern: boolean = false) => {
    const isActive = activePatternKey === key && isPlaying;
    
    return (
      <button
        key={key}
        onClick={() => isActive ? onStop() : onSelect(key, isUserPattern)}
        className={`
          flex items-center justify-between p-3 rounded-md border transition-all duration-200
          ${isActive 
            ? 'bg-red-500/10 border-red-500/50 text-red-400' 
            : 'bg-black/20 border-white/10 text-gray-300 hover:bg-white/5 hover:border-white/20'
          }
        `}
      >
        <div className="flex flex-col items-start text-left overflow-hidden">
          <span className="font-medium text-sm truncate w-full">{pattern.name}</span>
          <span className="text-xs opacity-50 font-mono">{pattern.duration}ms</span>
        </div>
        
        {isActive ? (
          <Square size={16} className="text-red-500 fill-current shrink-0 ml-2" />
        ) : (
          <Play size={16} className="opacity-50 group-hover:opacity-100 shrink-0 ml-2" />
        )}
      </button>
    );
  };

  return (
    <div className="w-full mt-8">
      <h3 className="status-label mb-4 text-gray-400">Predefined Events</h3>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {Object.entries(PREDEFINED_PATTERNS).map(([key, pattern]) => renderPatternButton(key, pattern, false))}
      </div>

      {Object.keys(userPatterns).length > 0 && (
        <>
          <h3 className="status-label mb-4 text-gray-400">Custom Events</h3>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(userPatterns).map(([key, pattern]) => renderPatternButton(key, pattern, true))}
          </div>
        </>
      )}
    </div>
  );
};

