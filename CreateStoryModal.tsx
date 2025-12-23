
import React, { useState } from 'react';
import { User, StoryPrivacy } from './types';
import CloseIcon from './components/icons/CloseIcon';
import ImageIcon from './components/icons/ImageIcon';
import SendIcon from './components/icons/SendIcon';

// Integrated user's Cloudinary details
const CLOUDINARY_CLOUD_NAME = "dgz0hwuyo"; 
const CLOUDINARY_UPLOAD_PRESET = "chithi-plus-app";

const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        throw new Error('Image upload failed');
    }

    const data = await response.json();
    return data.secure_url;
};

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onCreateStory: (type: 'text' | 'image', content: string, styles?: any, privacy?: StoryPrivacy) => void;
}

const CreateStoryModal: React.FC<CreateStoryModalProps> = ({ isOpen, onClose, currentUser, onCreateStory }) => {
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [textContent, setTextContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedBg, setSelectedBg] = useState('linear-gradient(45deg, #FF9A9E 0%, #FECFEF 99%, #FECFEF 100%)');
  const [privacy, setPrivacy] = useState<StoryPrivacy>('public');
  const [isUploading, setIsUploading] = useState(false);
  
  const backgroundOptions = [
      'linear-gradient(45deg, #FF9A9E 0%, #FECFEF 99%, #FECFEF 100%)',
      'linear-gradient(to top, #a18cd1 0%, #fbc2eb 100%)',
      'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(to top, #fbc2eb 0%, #a6c1ee 100%)',
      'linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)',
  ];

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
            setMode('image');
        };
        reader.readAsDataURL(file);
    }
  };

  const resetState = () => {
    setTextContent('');
    setImageFile(null);
    setImagePreview(null);
    setMode('text');
  };

  const handleSubmit = async () => {
      if (isUploading) return;

      if (mode === 'text' && textContent.trim()) {
          onCreateStory('text', textContent, { background: selectedBg, fontFamily: 'Outfit', textColor: '#ffffff' }, privacy);
          resetState();
          onClose();
      } else if (mode === 'image' && imageFile) {
          setIsUploading(true);
          try {
              const imageUrl = await uploadToCloudinary(imageFile);
              onCreateStory('image', imageUrl, undefined, privacy);
              resetState();
              onClose();
          } catch (error) {
              console.error("Failed to upload story image:", error);
              alert("Sorry, the story image could not be uploaded.");
          } finally {
              setIsUploading(false);
          }
      }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in">
        <div className="relative w-full h-full md:w-[450px] md:h-[800px] bg-black md:rounded-3xl overflow-hidden flex flex-col">
            
            <div className="absolute top-0 left-0 w-full p-4 z-20 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent">
                <button onClick={() => { onClose(); resetState(); }} className="p-2 rounded-full bg-black/20 hover:bg-black/40 text-white backdrop-blur-md">
                    <CloseIcon className="w-6 h-6" />
                </button>
            </div>

            <div className="flex-1 relative flex items-center justify-center">
                {mode === 'text' ? (
                    <div className="w-full h-full flex items-center justify-center p-8 text-center" style={{ background: selectedBg }}>
                        <textarea
                            value={textContent}
                            onChange={(e) => setTextContent(e.target.value)}
                            placeholder="Type something..."
                            className="bg-transparent border-none outline-none text-white text-3xl font-bold font-display text-center w-full resize-none placeholder-white/50"
                            rows={4} autoFocus
                        />
                    </div>
                ) : (
                    <div className="w-full h-full bg-black flex items-center justify-center">
                        {imagePreview ? (
                             <img src={imagePreview} className="w-full h-full object-contain" />
                        ) : (
                            <div className="text-white/50 flex flex-col items-center">
                                <ImageIcon className="w-12 h-12 mb-2" />
                                <span>Upload an image</span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="bg-black p-5 space-y-4">
                {mode === 'text' && (
                    <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
                        {backgroundOptions.map((bg, idx) => (
                            <button key={idx} onClick={() => setSelectedBg(bg)} className={`w-8 h-8 rounded-full border-2 ${selectedBg === bg ? 'border-white' : 'border-transparent'}`} style={{ background: bg }} />
                        ))}
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <div className="flex gap-4">
                        <button onClick={() => setMode('text')} className={`px-4 py-2 rounded-full font-bold text-sm transition-colors ${mode === 'text' ? 'bg-white text-black' : 'text-white hover:bg-white/10'}`}>
                            Aa
                        </button>
                        <label className={`px-4 py-2 rounded-full font-bold text-sm transition-colors cursor-pointer flex items-center gap-2 ${mode === 'image' ? 'bg-white text-black' : 'text-white hover:bg-white/10'}`}>
                            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                            <ImageIcon className="w-4 h-4" />
                            <span>Photo</span>
                        </label>
                    </div>

                    <button 
                        onClick={handleSubmit}
                        disabled={isUploading || (mode === 'text' && !textContent) || (mode === 'image' && !imageFile)}
                        className="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all"
                    >
                        {isUploading ? '...' : <SendIcon className="w-5 h-5 -ml-1 mt-1" />}
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default CreateStoryModal;
