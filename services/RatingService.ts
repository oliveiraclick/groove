import { Rating } from '../types';

/**
 * Placeholder service for venue-to-artist ratings.
 * The current database schema does not include a table for these ratings.
 * These methods return empty promises to avoid breaking the app.
 */
export class RatingService {
  static async getRatingsForArtist(artistId: string): Promise<Rating[]> {
    // No database table for this feature yet.
    return Promise.resolve([]);
  }

  static async submitRating(rating: Omit<Rating, 'id'>): Promise<boolean> {
    console.log('Submitting rating (no-op):', rating);
    // No database table for this feature yet.
    return Promise.resolve(true);
  }
}
