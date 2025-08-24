// Profil ile ilgili tip tanımları

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  name: string | null;
  avatar: string | null;
  bio: string | null;
  theme: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  notifications: {
    email: boolean;
    push: boolean;
    recommendations: boolean;
    social: boolean;
  };
  privacy: {
    profileVisible: boolean;
    activityVisible: boolean;
    friendsVisible: boolean;
  };
  display: {
    theme: string;
    language: string;
  };
}

export interface UserActivity {
  id: string;
  type: 'SPIN' | 'LIKE' | 'COMMENT' | 'FRIEND_REQUEST' | 'JOIN_GROUP';
  description: string;
  movieId?: number;
  movieTitle?: string;
  moviePoster?: string;
  createdAt: Date;
}

export interface ProfileStats {
  totalSpins: number;
  totalRecommendations: number;
  totalFriends: number;
  totalGroups: number;
  favoriteGenres: Array<{
    name: string;
    count: number;
  }>;
  recentActivity: UserActivity[];
}
