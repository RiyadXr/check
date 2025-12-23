
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import SendIcon from './icons/SendIcon';
import AttachmentIcon from './icons/AttachmentIcon';
import CloseIcon from './icons/CloseIcon';
import { Message } from '../types';

interface MessageInputProps {
  onSendMessage: (text: string, replyToId?: string) => void;
  replyingTo?: Message | null;
  onCancelReply?: () => void;
  editingMessage?: Message | null;
  onUpdateMessage?: (messageId: string, text: string) => void;
  onCancelEdit?: () => void;
  onHeightChange: (height: number) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ 
  onSendMessage, 
  replyingTo, 
  onCancelReply,
  editingMessage,
  onUpdateMessage,
  onCancelEdit,
  onHeightChange
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sync text for editing
  useEffect(() => {
    if (editingMessage) {
      setText(editingMessage.text);
    }
  }, [editingMessage]);

  // Focus when replying
  useEffect(() => {
    if (replyingTo || editingMessage) {
      textareaRef.current?.focus();
    }
  }, [replyingTo, editingMessage]);

  // Textarea height adjustment
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; 
      const scrollHeight = textarea.scrollHeight;
      const newHeight = Math.min(Math.max(scrollHeight, 24), 120);
      textarea.style.height = `${newHeight}px`;
    }
  }, [text, editingMessage]);

  // Observer for the wrapper div's total height
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    
    const observer = new ResizeObserver(() => {
      // Use getBoundingClientRect for precise sub-pixel measurements
      const height = wrapper.getBoundingClientRect().height;
      if (height > 0) {
        onHeightChange(height);
      }
    });

    observer.observe(wrapper);
    // Initial measure
    onHeightChange(wrapper.getBoundingClientRect().height);
    
    return () => observer.disconnect();
  }, [onHeightChange]);


  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;

    if (editingMessage && onUpdateMessage) {
      onUpdateMessage(editingMessage.id, text.trim());
    } else {
      onSendMessage(text.trim(), replyingTo?.id);
    }
    onCancelEdit?.();
    onCancelReply?.();
    setText('');
    
    if (textareaRef.current) {
      textareaRef.current.focus({ preventScroll: true });
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
    }
  };

  return (
    <div 
      ref={wrapperRef}
      className={`
        fixed bottom-0 left-0 right-0 z-[60] bg-surface border-t border-border shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)]
        transition-transform duration-300 ease-out
        ${isMounted ? 'translate-y-0' : 'translate-y-full'}
      `}
    >
      <div className="pb-[env(safe-area-inset-bottom)] bg-surface w-full">
        {(replyingTo || editingMessage) && (
          <div className="px-4 py-2 bg-surfaceHighlight border-b border-border flex items-center justify-between animate-slide-up">
             <div className="flex items-center gap-2 flex-1 min-w-0 pr-4 border-l-2 border-primary-500 pl-2">
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary-500 block">
                    {editingMessage ? 'Editing' : 'Replying'}
                  </span>
                  <p className="text-xs text-textMuted truncate italic opacity-80">
                    {editingMessage ? editingMessage.text : replyingTo?.text}
                  </p>
                </div>
            </div>
            <button 
              onClick={() => { editingMessage ? onCancelEdit?.() : onCancelReply?.(); }}
              className="p-1.5 rounded-full hover:bg-surfaceHighlight/80 text-textMuted active:scale-75 transition-transform"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="px-3 py-2 flex items-end gap-2 max-w-4xl mx-auto">
          <button 
            type="button" 
            className="shrink-0 w-10 h-10 mb-[1px] rounded-full flex items-center justify-center text-textMuted hover:text-primary-500 hover:bg-surfaceHighlight transition-colors active:scale-95"
          >
            <AttachmentIcon className="w-6 h-6" />
          </button>
          <div className="flex-1 bg-surfaceHighlight border border-border rounded-[24px] flex items-center px-4 py-2.5 focus-within:border-primary-500/50 focus-within:bg-surfaceHighlight/80 transition-colors">
            <textarea
                ref={textareaRef}
                value={text}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder="Message..."
                rows={1}
                className="w-full bg-transparent border-none p-0 text-[15px] text-textMain placeholder-textMuted/60 focus:outline-none focus:ring-0 resize-none overflow-y-auto scrollbar-hide block leading-6"
                style={{ height: '24px', maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={handleSubmit}
            disabled={!text.trim() && !editingMessage}
            className={`
              shrink-0 w-10 h-10 mb-[1px] rounded-full flex items-center justify-center transition-all duration-200 shadow-sm
              ${text.trim() || editingMessage
                ? 'bg-primary-600 text-white hover:bg-primary-500 active:scale-95 shadow-primary-500/20' 
                : 'bg-surfaceHighlight text-textMuted/30 cursor-not-allowed'}
            `}
          >
            <SendIcon className="w-5 h-5 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageInput;
