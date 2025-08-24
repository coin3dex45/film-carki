/**
 * Arkadaş API işlemleri için servis
 */
export interface Friend {
  id: string;
  username: string;
  email: string;
  avatar?: string;
}

export class FriendsApiService {
  /**
   * Kullanıcının arkadaş listesini getirir
   */
  static async getFriends(): Promise<Friend[]> {
    try {
      const response = await fetch('/api/friends');
      if (response.ok) {
        const data = await response.json();
        return data.friends || [];
      }
      throw new Error('Arkadaş listesi getirilemedi');
    } catch (error) {
      console.error('Arkadaş listesi yüklenirken hata:', error);
      return [];
    }
  }

  /**
   * Arkadaşlara film önerisi gönderir
   */
  static async sendMovieRecommendation(
    friendIds: string[], 
    movieId: number, 
    movieTitle: string,
    message?: string
  ): Promise<boolean> {
    try {
      const response = await fetch('/api/friends/send-recommendation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          friendIds,
          movieId,
          movieTitle,
          message,
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Öneri gönderilirken hata:', error);
      return false;
    }
  }

  /**
   * Arkadaş listesini filtreler
   */
  static filterFriends(friends: Friend[], searchTerm: string): Friend[] {
    if (!searchTerm.trim()) return friends;
    
    const term = searchTerm.toLowerCase();
    return friends.filter(friend => 
      friend.username.toLowerCase().includes(term) ||
      friend.email.toLowerCase().includes(term)
    );
  }
}
