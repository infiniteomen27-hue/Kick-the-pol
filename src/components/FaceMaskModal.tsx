import React, { useRef } from 'react';
import { Smile, Upload, RotateCcw, X, Check, Image, Sparkles } from 'lucide-react';
import { DEFAULT_FACE_MASK_DATA_URL } from '../utils/faceMask';

interface FaceMaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFaceMask: string;
  onUpdateFaceMask: (dataUrl: string) => void;
  onResetToDefault: () => void;
  isMaskEnabled: boolean;
  onToggleMaskEnabled: () => void;
}

export const FaceMaskModal: React.FC<FaceMaskModalProps> = ({
  isOpen,
  onClose,
  currentFaceMask,
  onUpdateFaceMask,
  onResetToDefault,
  isMaskEnabled,
  onToggleMaskEnabled,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        onUpdateFaceMask(result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in font-['Plus_Jakarta_Sans']">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col gap-5 text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/20 rounded-2xl border border-purple-500/30 text-purple-400">
              <Smile className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black font-['Fredoka'] text-white">Doll Face Mask</h2>
              <p className="text-xs text-slate-400">Custom photo face mask for Buddy</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 rounded-2xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mask Toggle */}
        <div className="flex items-center justify-between p-3.5 bg-slate-950/60 border border-slate-800 rounded-2xl">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold font-['Fredoka']">Enable Face Mask</span>
          </div>
          <button
            onClick={onToggleMaskEnabled}
            className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors ${
              isMaskEnabled ? 'bg-purple-600 justify-end' : 'bg-slate-700 justify-start'
            }`}
          >
            <div className="w-5 h-5 bg-white rounded-full shadow-md" />
          </button>
        </div>

        {/* Current Face Preview */}
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="relative w-36 h-36 rounded-full p-1.5 bg-gradient-to-tr from-purple-500 via-indigo-500 to-amber-500 shadow-2xl shadow-purple-500/20">
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center border-2 border-slate-900">
              <img
                src={currentFaceMask}
                alt="Doll Face Mask"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-400">Current Mask Overlay</span>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm rounded-2xl shadow-xl shadow-purple-600/25 transition-all flex items-center justify-center gap-2 active:scale-98 font-['Fredoka']"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Photo from Device</span>
          </button>

          <button
            onClick={onResetToDefault}
            className="w-full py-3 px-4 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white font-bold text-xs rounded-2xl border border-slate-700 transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reset to Default Photo Mask</span>
          </button>
        </div>

        {/* Footer info */}
        <div className="text-center text-[11px] text-slate-500 font-medium pt-1">
          The face mask wraps seamlessly onto Buddy's head physics body in real-time.
        </div>
      </div>
    </div>
  );
};
