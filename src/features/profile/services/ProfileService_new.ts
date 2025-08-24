import { ProfileData, ProfileStats, ProfileActivity, ProfileUpdateData } from "../types/profile";

export class ProfileService {
  static async getProfile(): Promise<ProfileData> {
    try {
      const response = await fetch('/api/profile');
      
      if (!response.ok) {
        throw new Error('Profil getirilemedi');
      }
      
      return await response.json();
    } catch (error) {
      console.error('ProfileService.getProfile hatası:', error);
      throw new Error('Profil verisi yüklenirken bir hata oluştu');
    }
  }

  static async updateProfile(data: ProfileUpdateData): Promise<ProfileData> {
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Profil güncellenemedi');
      }
      
      return await response.json();
    } catch (error) {
      console.error('ProfileService.updateProfile hatası:', error);
      throw new Error('Profil güncellenirken bir hata oluştu');
    }
  }

  static async getStats(): Promise<ProfileStats> {
    try {
      const response = await fetch('/api/profile/stats');
      
      if (!response.ok) {
        throw new Error('İstatistikler getirilemedi');
      }
      
      return await response.json();
    } catch (error) {
      console.error('ProfileService.getStats hatası:', error);
      throw new Error('İstatistik verisi yüklenirken bir hata oluştu');
    }
  }

  static async getActivity(): Promise<ProfileActivity> {
    try {
      const response = await fetch('/api/profile/activity');
      
      if (!response.ok) {
        throw new Error('Aktivite verisi getirilemedi');
      }
      
      return await response.json();
    } catch (error) {
      console.error('ProfileService.getActivity hatası:', error);
      throw new Error('Aktivite verisi yüklenirken bir hata oluştu');
    }
  }

  static async uploadAvatar(file: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Avatar yüklenemedi');
      }

      const { avatarUrl } = await response.json();
      return avatarUrl;
    } catch (error) {
      console.error('ProfileService.uploadAvatar hatası:', error);
      throw new Error('Avatar yüklenirken bir hata oluştu');
    }
  }

  static async deleteAccount(): Promise<void> {
    try {
      const response = await fetch('/api/profile', {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Hesap silinemedi');
      }
    } catch (error) {
      console.error('ProfileService.deleteAccount hatası:', error);
      throw new Error('Hesap silinirken bir hata oluştu');
    }
  }

  static async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      const response = await fetch('/api/profile/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Şifre değiştirilemedi');
      }
    } catch (error) {
      console.error('ProfileService.changePassword hatası:', error);
      throw new Error('Şifre değiştirilirken bir hata oluştu');
    }
  }

  static async getPrivacySettings(): Promise<{ isPrivate: boolean }> {
    try {
      const response = await fetch('/api/profile/privacy');
      
      if (!response.ok) {
        throw new Error('Gizlilik ayarları getirilemedi');
      }
      
      return await response.json();
    } catch (error) {
      console.error('ProfileService.getPrivacySettings hatası:', error);
      throw new Error('Gizlilik ayarları yüklenirken bir hata oluştu');
    }
  }

  static async updatePrivacySettings(isPrivate: boolean): Promise<void> {
    try {
      const response = await fetch('/api/profile/privacy', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isPrivate }),
      });

      if (!response.ok) {
        throw new Error('Gizlilik ayarları güncellenemedi');
      }
    } catch (error) {
      console.error('ProfileService.updatePrivacySettings hatası:', error);
      throw new Error('Gizlilik ayarları güncellenirken bir hata oluştu');
    }
  }

  static async exportData(): Promise<Blob> {
    try {
      const response = await fetch('/api/profile/export');
      
      if (!response.ok) {
        throw new Error('Veri dışa aktarılamadı');
      }
      
      return await response.blob();
    } catch (error) {
      console.error('ProfileService.exportData hatası:', error);
      throw new Error('Veri dışa aktarılırken bir hata oluştu');
    }
  }
}
