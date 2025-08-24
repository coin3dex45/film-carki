import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { ProfileService } from '../services/ProfileService';
import { ProfileData, ProfileStats, ProfileActivity, ProfileUpdateData } from '../types';

interface UseProfileReturn {
  profile: ProfileData | null;
  stats: ProfileStats | null;
  activity: ProfileActivity | null;
  loading: boolean;
  error: string | null;
  updateProfile: (data: ProfileUpdateData) => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshStats: () => Promise<void>;
  refreshActivity: () => Promise<void>;
}

export const useProfile = (): UseProfileReturn => {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [activity, setActivity] = useState<ProfileActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = async () => {
    if (!session?.user?.id) return;

    try {
      setError(null);
      const profileData = await ProfileService.getProfile();
      setProfile(profileData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profil yüklenirken hata oluştu');
      console.error('Profil yükleme hatası:', err);
    }
  };

  const refreshStats = async () => {
    if (!session?.user?.id) return;

    try {
      setError(null);
      const statsData = await ProfileService.getStats();
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İstatistikler yüklenirken hata oluştu');
      console.error('İstatistik yükleme hatası:', err);
    }
  };

  const refreshActivity = async () => {
    if (!session?.user?.id) return;

    try {
      setError(null);
      const activityData = await ProfileService.getActivity();
      setActivity(activityData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Aktivite verisi yüklenirken hata oluştu');
      console.error('Aktivite yükleme hatası:', err);
    }
  };

  const updateProfile = async (data: ProfileUpdateData) => {
    if (!session?.user?.id) {
      throw new Error('Kullanıcı oturumu bulunamadı');
    }

    try {
      setError(null);
      const updatedProfile = await ProfileService.updateProfile(data);
      setProfile(updatedProfile);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Profil güncellenirken hata oluştu';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      if (!session?.user?.id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        await Promise.all([
          refreshProfile(),
          refreshStats(),
          refreshActivity()
        ]);
      } catch (err) {
        console.error('Profil verileri yükleme hatası:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [session?.user?.id]);

  return {
    profile,
    stats,
    activity,
    loading,
    error,
    updateProfile,
    refreshProfile,
    refreshStats,
    refreshActivity
  };
};
