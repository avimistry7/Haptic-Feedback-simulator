import React, { useState } from 'react';
import { HapticPattern, SoundType } from '../services/hapticService';
import { Plus, Settings2 } from 'lucide-react';

interface ManualEventCreatorProps {
  onAddPattern: (key: string, pattern: HapticPattern) => void;
}

export const ManualEventCreator: React.FC<ManualEventCreatorProps> = ({ onAddPattern }) => {
  const [name, setName] = useState('');
  const [duration, setDuration] = useState(1000);
  const [curve, setCurve] = useState('impact');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const samples = Math.floor(duration / 50);
    let intensities: number[] = [];
    let soundType: SoundType = 'pulse';

    for (let i = 0; i < samples; i++) {
      const progress = i / samples;
      if (curve === 'impact') {
        intensities.push(Math.max(0, 1 - progress * 3)); // Sharp drop
      } else if (curve === 'rumble') {
        intensities.push(0.3 + Math.random() * 0.5); // Random noise
      } else if (curve === 'pulse') {
        intensities.push(Math.sin(progress * Math.PI * 6) * 0.5 + 0.5); // Sine wave
      } else if (curve === 'fade') {
        intensities.push(1 - progress); // Linear fade
      }
    }

    if (curve === 'impact') soundType = 'collision';
    else if (curve === 'rumble') soundType = 'engine';
    else if (curve === 'fade') soundType = 'brake';

    const newPattern: HapticPattern = {
      name: name.trim(),
      duration,
      intensities,
      soundType
    };

    const key = `custom_manual_${Date.now()}`;
    onAddPattern(key, newPattern);
    setName('');
  };

  return (
    <div className="w-full mt-8 pt-6 border-t border-white/10">
      <h3 className="status-label mb-4 text-gray-400 flex items-center gap-2">
        <Settings2 size={14} className="text-blue-400" />
        Define Custom Event
      </h3>
      <form onSubmit={handleAdd} className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Event Name (e.g., Laser Blast)"
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full bg-black/30 border border-white/10 rounded-md py-2 px-3 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50"
        />
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">Duration (ms)</label>
            <input
              type="number"
              min="100" max="5000" step="100"
              value={duration}
              onChange={e => setDuration(parseInt(e.target.value))}
              className="w-full bg-black/30 border border-white/10 rounded-md py-2 px-3 text-sm text-white focus:outline-none focus:border-blue-500/50"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">Curve Type</label>
            <select
              value={curve}
              onChange={e => setCurve(e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-md py-2 px-3 text-sm text-white focus:outline-none focus:border-blue-500/50"
            >
              <option value="impact">Sharp Impact</option>
              <option value="rumble">Low Rumble</option>
              <option value="pulse">Pulse</option>
              <option value="fade">Linear Fade</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full py-2 px-4 rounded-md bg-white/10 hover:bg-white/20 text-white font-medium text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
        >
          <Plus size={16} /> Add Event
        </button>
      </form>
    </div>
  );
};

