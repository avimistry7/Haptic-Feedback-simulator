import React, { useState } from 'react';
import { generateCustomPattern, HapticPattern } from '../services/hapticService';
import { Loader2, Sparkles, AlertCircle } from 'lucide-react';

interface CustomEventInputProps {
  onPatternGenerated: (pattern: HapticPattern) => void;
}

export const CustomEventInput: React.FC<CustomEventInputProps> = ({ onPatternGenerated }) => {
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const pattern = await generateCustomPattern(description);
      onPatternGenerated(pattern);
      setDescription('');
    } catch (err) {
      console.error(err);
      setError('Failed to generate pattern. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full mt-8 pt-6 border-t border-white/10">
      <h3 className="status-label mb-4 text-gray-400 flex items-center gap-2">
        <Sparkles size={14} className="text-purple-400" />
        AI Pattern Generator
      </h3>
      
      <form onSubmit={handleGenerate} className="flex flex-col gap-3">
        <div className="relative">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., A heavy metal door slamming shut"
            className="w-full bg-black/30 border border-white/10 rounded-md py-3 px-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all"
            disabled={isGenerating}
          />
        </div>
        
        {error && (
          <div className="flex items-center gap-2 text-red-400 text-xs mt-1 bg-red-500/10 p-2 rounded">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}
        
        <button
          type="submit"
          disabled={!description.trim() || isGenerating}
          className="w-full py-3 px-4 rounded-md bg-purple-600 hover:bg-purple-500 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Generating Pattern...
            </>
          ) : (
            <>
              Generate & Play
            </>
          )}
        </button>
      </form>
    </div>
  );
};
