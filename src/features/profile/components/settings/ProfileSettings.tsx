'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, User, Lock, Palette, Bell, Shield } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { GlassCard } from '@/shared/components/ui/GlassCard';
import { useProfile } from '../../hooks/useProfile';
import type { ProfileData } from '../../types';

interface ProfileSettingsProps {
  profile: ProfileData;
  onProfileUpdate?: () => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ profile, onProfileUpdate }) => {
  const { theme } = useTheme();
  const { updateProfile, loading } = useProfile();
  const [formData, setFormData] = useState({
    name: profile.name || '',
    username: profile.username,
    bio: profile.bio || '',
    email: profile.email
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      await updateProfile(formData);
      // Success feedback could be added here
    } catch (error) {
      console.error('Profil güncelleme hatası:', error);
      // Error feedback could be added here
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const settingSections = [
    {
      id: 'profile',
      title: 'Profil Bilgileri',
      icon: User,
      fields: [
        {
          label: 'Ad Soyad',
          name: 'name',
          type: 'text',
          value: formData.name,
          placeholder: 'Adınızı ve soyadınızı girin'
        },
        {
          label: 'Kullanıcı Adı',
          name: 'username',
          type: 'text',
          value: formData.username,
          placeholder: 'Kullanıcı adınız'
        },
        {
          label: 'E-posta',
          name: 'email',
          type: 'email',
          value: formData.email,
          placeholder: 'E-posta adresiniz',
          disabled: true
        },
        {
          label: 'Bio',
          name: 'bio',
          type: 'textarea',
          value: formData.bio,
          placeholder: 'Kendiniz hakkında kısa bir açıklama yazın'
        }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {settingSections.map((section) => {
          const Icon = section.icon;
          return (
            <GlassCard key={section.id} className="p-6">
              <h3 className="text-xl font-bold mb-6 flex items-center">
                <Icon className="mr-3" size={20} />
                {section.title}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {section.fields.map((field) => (
                  <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                    <label className="block text-sm font-medium mb-2">
                      {field.label}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        value={field.value}
                        onChange={handleChange(field.name as keyof typeof formData)}
                        placeholder={field.placeholder}
                        rows={4}
                        className={`
                          w-full px-4 py-3 rounded-xl border transition-all duration-300
                          bg-white/5 border-white/10 text-white placeholder-white/40
                          focus:bg-white/10 focus:border-white/20 focus:outline-none
                          resize-none
                        `}
                      />
                    ) : (
                      <input
                        type={field.type}
                        value={field.value}
                        onChange={handleChange(field.name as keyof typeof formData)}
                        placeholder={field.placeholder}
                        disabled={field.disabled}
                        className={`
                          w-full px-4 py-3 rounded-xl border transition-all duration-300
                          bg-white/5 border-white/10 text-white placeholder-white/40
                          focus:bg-white/10 focus:border-white/20 focus:outline-none
                          ${field.disabled ? 'opacity-50 cursor-not-allowed' : ''}
                        `}
                      />
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>
          );
        })}

        {/* Save Button */}
        <div className="flex justify-end">
          <motion.button
            type="submit"
            disabled={saving || loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              flex items-center space-x-2 px-8 py-3 rounded-xl font-medium
              bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700
              text-white shadow-lg hover:shadow-xl transition-all duration-300
              ${(saving || loading) ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <Save size={18} />
            <span>{saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}</span>
          </motion.button>
        </div>
      </form>

      {/* Additional Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Theme Settings */}
        <GlassCard className="p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center">
            <Palette className="mr-2" size={18} />
            Tema Ayarları
          </h3>
          <p className="text-sm opacity-70 mb-4">
            Uygulamanın görünümünü özelleştirin
          </p>
          <button className="w-full py-2 px-4 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
            Tema Seçimi
          </button>
        </GlassCard>

        {/* Privacy Settings */}
        <GlassCard className="p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center">
            <Shield className="mr-2" size={18} />
            Gizlilik
          </h3>
          <p className="text-sm opacity-70 mb-4">
            Profil görünürlüğü ve gizlilik ayarları
          </p>
          <button className="w-full py-2 px-4 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
            Gizlilik Ayarları
          </button>
        </GlassCard>
      </div>
    </div>
  );
};
