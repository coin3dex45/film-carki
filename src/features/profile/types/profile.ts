export interface ProfileData {
  id: string;
  email: string;
  username: string;
  name: string | null;
  avatar: string | null;
  coverPhoto: string | null;
  bio: string | null;
  theme: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ProfileUpdateData {
  name?: string;
  username?: string;
  bio?: string;
  avatar?: string;
  coverPhoto?: string;
  theme?: string;
}

export interface ProfileStats {
  totalSpins: number;
  monthlySpins: number;
  favoriteGenre: string;
  averageRating: number;
  lastActivity: Date | string | null;
  friendsCount: number;
  favoriteGenres?: Array<{ name: string; count: number }>;
}

export interface RecentSpin {
  id: string;
  title: string;
  type: string;
  posterPath: string | null;
  userRating: number | null;
  watched: boolean;
  favorite: boolean;
  createdAt: Date | string;
}

export interface RecentFavorite {
  id: string;
  title: string;
  type: string;
  posterPath: string | null;
  addedAt: Date | string;
}

export interface RecentWatchlistItem {
  id: string;
  title: string;
  type: string;
  posterPath: string | null;
  priority: number;
  addedAt: Date | string;
}

export interface ProfileActivity {
  recentSpins: RecentSpin[];
  recentFavorites: RecentFavorite[];
  recentWatchlist: RecentWatchlistItem[];
}

export interface PrivacySettings {
  isPrivate: boolean;
}

export interface PasswordChangeData {
  oldPassword: string;
  newPassword: string;
}

export interface AvatarUploadResponse {
  avatarUrl: string;
}

export interface ProfileError {
  message: string;
  code?: string;
}
