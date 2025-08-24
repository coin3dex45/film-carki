// Database Stats Service - Client-Server Separated Implementation
// This service prevents Prisma client from running in browser environment

export interface DatabaseStats {
  totalUsers: number;
  totalFriendships: number;
  totalGroups: number;
  totalPosts: number;
  totalMovies: number;
  totalSpins: number;
  totalWatchlistItems: number;
  recentActivity: {
    newUsersThisWeek: number;
    newGroupsThisWeek: number;
    newPostsThisWeek: number;
    newSpinsThisWeek: number;
  };
}

export class DatabaseStatsService {
  private static instance: DatabaseStatsService;
  private cache: DatabaseStats | null = null;
  private cacheExpiry: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  private constructor() {}

  public static getInstance(): DatabaseStatsService {
    if (!DatabaseStatsService.instance) {
      DatabaseStatsService.instance = new DatabaseStatsService();
    }
    return DatabaseStatsService.instance;
  }

  /**
   * Get database statistics - Client-side method
   * Makes API call to server-side endpoint to avoid Prisma client in browser
   */
  public async getStats(): Promise<DatabaseStats> {
    try {
      // Check cache first
      if (this.cache && Date.now() < this.cacheExpiry) {
        return this.cache;
      }

      // Make API call to server-side endpoint
      const response = await fetch('/api/stats/database', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const stats: DatabaseStats = await response.json();
      
      // Update cache
      this.cache = stats;
      this.cacheExpiry = Date.now() + this.CACHE_DURATION;

      return stats;
    } catch (error) {
      console.error('Error fetching database stats:', error);
      
      // Return fallback stats if API fails
      return this.getFallbackStats();
    }
  }

  /**
   * Clear cache to force fresh data fetch
   */
  public clearCache(): void {
    this.cache = null;
    this.cacheExpiry = 0;
  }

  /**
   * Get cached stats without making API call
   */
  public getCachedStats(): DatabaseStats | null {
    if (this.cache && Date.now() < this.cacheExpiry) {
      return this.cache;
    }
    return null;
  }

  /**
   * Fallback stats when API is unavailable
   */
  private getFallbackStats(): DatabaseStats {
    return {
      totalUsers: 0,
      totalFriendships: 0,
      totalGroups: 0,
      totalPosts: 0,
      totalMovies: 0,
      totalSpins: 0,
      totalWatchlistItems: 0,
      recentActivity: {
        newUsersThisWeek: 0,
        newGroupsThisWeek: 0,
        newPostsThisWeek: 0,
        newSpinsThisWeek: 0,
      },
    };
  }

  /**
   * Server-side method for getting actual database stats
   * This should only be called from API routes or server components
   */
  public static async getServerStats(): Promise<DatabaseStats> {
    // Only import Prisma on server-side
    if (typeof window !== 'undefined') {
      throw new Error('getServerStats can only be called on server-side');
    }

    try {
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();

      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      // Run all queries in parallel for better performance
      const [
        totalUsers,
        totalFriendships,
        totalGroups,
        totalPosts,
        totalMovies,
        totalSpins,
        totalWatchlistItems,
        newUsersThisWeek,
        newGroupsThisWeek,
        newPostsThisWeek,
        newSpinsThisWeek,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.friendship.count(),
        prisma.group.count(),
        prisma.post.count(),
        prisma.movie.count(),
        prisma.spin.count(),
        prisma.watchlistItem.count(),
        prisma.user.count({
          where: {
            createdAt: {
              gte: oneWeekAgo,
            },
          },
        }),
        prisma.group.count({
          where: {
            createdAt: {
              gte: oneWeekAgo,
            },
          },
        }),
        prisma.post.count({
          where: {
            createdAt: {
              gte: oneWeekAgo,
            },
          },
        }),
        prisma.spin.count({
          where: {
            createdAt: {
              gte: oneWeekAgo,
            },
          },
        }),
      ]);

      await prisma.$disconnect();

      return {
        totalUsers,
        totalFriendships,
        totalGroups,
        totalPosts,
        totalMovies,
        totalSpins,
        totalWatchlistItems,
        recentActivity: {
          newUsersThisWeek,
          newGroupsThisWeek,
          newPostsThisWeek,
          newSpinsThisWeek,
        },
      };
    } catch (error) {
      console.error('Error fetching server-side database stats:', error);
      throw error;
    }
  }
}

// Export singleton instance for client-side usage
export const databaseStatsService = DatabaseStatsService.getInstance();
