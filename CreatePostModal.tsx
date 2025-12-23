
import React, { useState, useEffect } from 'react';
import { Post, User } from './types';
import ImageIcon from './components/icons/ImageIcon';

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


interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onCreatePost: (content: string, imageUrl?: string) => void;
  onUpdatePost?: (id: string, content: string, imageUrl?: string) => void;
  editPostData?: Post | null;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ 
    isOpen, 
    onClose, 
    currentUser, 
    onCreatePost,
    onUpdatePost,
    editPostData 
}) => {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (editPostData) {
        setContent(editPostData.content);
        setImagePreview(editPostData.imageUrl || null);
        setImageFile(null);
    } else {
        setContent('');
        setImageFile(null);
        setImagePreview(null);
    }
  }, [editPostData, isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
        setIsClosing(false);
        onClose();
        setContent('');
        setImageFile(null);
        setImagePreview(null);
    }, 300);
  };

  const handleSubmit = async () => {
    if ((!content.trim() && !imageFile && !imagePreview) || isUploading) return;
    
    setIsUploading(true);
    try {
        let imageUrl = editPostData?.imageUrl;
        if (imageFile) {
            imageUrl = await uploadToCloudinary(imageFile);
        } else if (!imagePreview) {
            // If the preview was removed, clear the URL
            imageUrl = undefined;
        }

        if (editPostData && onUpdatePost) {
            onUpdatePost(editPostData.id, content, imageUrl);
        } else {
            onCreatePost(content, imageUrl);
        }
        handleClose();
    } catch (error) {
        console.error("Failed to upload image:", error);
        alert("Sorry, the image could not be uploaded. Please try again.");
    } finally {
        setIsUploading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setImageFile(file);
          const reader = new FileReader();
          reader.onloadend = () => {
              setImagePreview(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  if (!isOpen && !isClosing) return null;

  return (
    <div className={`fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`}>
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-md transition-opacity" 
        onClick={handleClose}
      />

      <div 
        className={`
            bg-surface w-full max-w-lg md:rounded-[28px] rounded-t-[28px] shadow-2xl overflow-hidden border border-white/20 relative flex flex-col max-h-[85vh]
            transform transition-transform duration-300 ease-out
            ${isOpen && !isClosing ? 'translate-y-0 scale-100' : 'translate-y-full md:translate-y-10 md:scale-95'}
        `}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-border/50 bg-surface/50 backdrop-blur-sm sticky top-0 z-10">
            <h2 className="text-base font-bold text-textMain">{editPostData ? 'Edit Post' : 'Create Post'}</h2>
            <button 
                onClick={handleClose} 
                className="p-1.5 bg-surfaceHighlight rounded-full text-textMuted hover:text-textMain transition-colors hover:bg-border"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto scroll-smooth">
            <div className="flex gap-3 mb-4">
                <img src={currentUser.avatarUrl} className="w-10 h-10 rounded-full object-cover border border-border" />
                <div className="flex-1">
                     <p className="font-semibold text-sm text-textMain">{currentUser.name}</p>
                </div>
            </div>

            <textarea 
                className="w-full bg-transparent text-base text-textMain placeholder-textMuted/70 resize-none focus:outline-none min-h-[120px] leading-relaxed"
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                autoFocus
            />

            {imagePreview && (
                <div className="relative mt-4 rounded-xl overflow-hidden group border border-border bg-black/5">
                    <img src={imagePreview} className="w-full max-h-[400px] object-contain" />
                    <button 
                        onClick={removeImage}
                        className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full backdrop-blur-md hover:bg-black/70 transition-colors"
                    >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            )}
        </div>

        <div className="p-4 border-t border-border/50 bg-surface/80 backdrop-blur-md z-10">
             <div className="flex items-center justify-between">
                 <div className="flex gap-1">
                     <label className="p-2.5 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl cursor-pointer transition-colors" title="Photo">
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        <ImageIcon className="w-5 h-5" />
                     </label>
                 </div>
                 
                 <button 
                    disabled={(!content.trim() && !imagePreview) || isUploading}
                    onClick={handleSubmit}
                    className="px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 min-w-[100px]"
                 >
                     {isUploading ? 'Uploading...' : (editPostData ? 'Update' : 'Post')}
                 </button>
             </div>
        </div>

      </div>
    </div>
  );
};

export default CreatePostModal;
