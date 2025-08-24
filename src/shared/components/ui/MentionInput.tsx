'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/core/config/ThemeContext';
import { User, Search } from 'lucide-react';

interface UserSuggestion {
  id: string;
  username: string;
  name: string;
  avatar?: string;
}

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  onUserMention?: (user: UserSuggestion) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
}

export const MentionInput: React.FC<MentionInputProps> = ({
  value,
  onChange,
  onUserMention,
  placeholder = "Bir şey yazın...",
  className = "",
  rows = 3
}) => {
  const { theme } = useTheme();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<UserSuggestion[]>([]);
  const [mentionQuery, setMentionQuery] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Mock kullanıcılar - gerçekte API'den gelecek
  const mockUsers: UserSuggestion[] = [
    { id: '1', username: 'eyupatkas', name: 'Eyup Atkas', avatar: '/uploads/profile/cmeo20wdn0003crg0znzwzpt0_profile_1755957039698.png' },
    { id: '2', username: 'filmci_ahmet', name: 'Ahmet Yılmaz' },
    { id: '3', username: 'dizi_severi', name: 'Elif Demir' },
    { id: '4', username: 'kitap_kurdu', name: 'Mehmet Özkan' },
  ];

  useEffect(() => {
    // @ ile başlayan kelimeyi ara
    const text = value;
    const cursorPos = textareaRef.current?.selectionStart || 0;
    
    // Cursor pozisyonundan geriye doğru @ işareti ara
    let mentionStart = -1;
    for (let i = cursorPos - 1; i >= 0; i--) {
      if (text[i] === '@') {
        mentionStart = i;
        break;
      }
      if (text[i] === ' ' || text[i] === '\n') {
        break;
      }
    }

    if (mentionStart >= 0) {
      const mentionText = text.substring(mentionStart + 1, cursorPos);
      setMentionQuery(mentionText);
      
      // Kullanıcı araması yap
      if (mentionText.length > 0) {
        const filteredUsers = mockUsers.filter(user =>
          user.username.toLowerCase().includes(mentionText.toLowerCase()) ||
          user.name.toLowerCase().includes(mentionText.toLowerCase())
        );
        setSuggestions(filteredUsers);
        setShowSuggestions(filteredUsers.length > 0);
      } else {
        setSuggestions(mockUsers.slice(0, 5)); // İlk 5 kullanıcıyı göster
        setShowSuggestions(true);
      }
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  }, [value, cursorPosition]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setCursorPosition(e.target.selectionStart);
  };

  const handleUserSelect = (user: UserSuggestion) => {
    const text = value;
    const cursorPos = textareaRef.current?.selectionStart || 0;
    
    // @ işaretinin pozisyonunu bul
    let mentionStart = -1;
    for (let i = cursorPos - 1; i >= 0; i--) {
      if (text[i] === '@') {
        mentionStart = i;
        break;
      }
      if (text[i] === ' ' || text[i] === '\n') {
        break;
      }
    }

    if (mentionStart >= 0) {
      const before = text.substring(0, mentionStart);
      const after = text.substring(cursorPos);
      const newText = before + `@${user.username} ` + after;
      
      onChange(newText);
      onUserMention?.(user);
      
      // Cursor pozisyonunu ayarla
      setTimeout(() => {
        const newCursorPos = mentionStart + user.username.length + 2;
        if (textareaRef.current) {
          textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
          textareaRef.current.focus();
        }
      }, 0);
    }

    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        className={`
          w-full p-3 rounded-lg border resize-none
          ${theme.colors.background.main === 'bg-gray-900' 
            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
          }
          focus:ring-2 focus:ring-purple-500 focus:border-transparent
          ${className}
        `}
      />

      {/* Kullanıcı Önerileri */}
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`
              absolute z-50 top-full mt-2 w-full max-w-sm
              ${theme.colors.background.card}
              rounded-lg border border-opacity-20 shadow-lg
              max-h-60 overflow-y-auto
            `}
          >
            <div className={`p-2 border-b border-opacity-10 ${theme.colors.text.secondary}`}>
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">Kullanıcı Önerileri</span>
              </div>
            </div>
            
            <div className="py-1">
              {suggestions.map((user) => (
                <motion.button
                  key={user.id}
                  onClick={() => handleUserSelect(user)}
                  whileHover={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}
                  className={`
                    w-full px-3 py-2 flex items-center space-x-3 text-left
                    hover:bg-purple-500 hover:bg-opacity-10 transition-colors
                  `}
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center
                      ${theme.colors.background.glass}
                    `}>
                      <span className="text-xs font-medium">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className={`font-medium ${theme.colors.text.primary}`}>
                      @{user.username}
                    </div>
                    <div className={`text-sm ${theme.colors.text.secondary} truncate`}>
                      {user.name}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MentionInput;
