import { isSupabaseConfigured, supabase } from '../supabaseClient';
import { PublicRating } from '../types';
import { VenueService } from './VenueService';

export class PublicRatingService {
  static async getRatingsForArtist(artistId: string): Promise<PublicRating[]> {
    if (!isSupabaseConfigured) return [];
    
    const { data, error } = await supabase
      .from('public_ratings')
      .select('*, venues(name)')
      .eq('artist_id', artistId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching public ratings:', error.message);
      return [];
    }
    
    return (data || []).map(r => ({
      id: r.id,
      artistId: r.artist_id,
      venueId: r.venue_id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.created_at,
      venueName: (r.venues as any)?.name || 'Local Desconhecido'
    }));
  }

  static async submitRating(ratingData: Omit<PublicRating, 'id' | 'createdAt' | 'venueName'>): Promise<boolean> {
    if (!isSupabaseConfigured) return false;

    // 1. Insert the new rating
    const { error: insertError } = await supabase
      .from('public_ratings')
      .insert({
        artist_id: ratingData.artistId,
        venue_id: ratingData.venueId,
        rating: ratingData.rating,
        comment: ratingData.comment,
      });

    if (insertError) {
      console.error('Error submitting public rating:', insertError.message);
      return false;
    }

    // 2. Recalculate and update the artist's average rating (best effort)
    await this.recalculateArtistAverage(ratingData.artistId);
    
    return true;
  }
  
  private static async recalculateArtistAverage(artistId: string): Promise<void> {
    const { data: ratings, error: ratingsError } = await supabase
        .from('public_ratings')
        .select('rating')
        .eq('artist_id', artistId);

    if (ratingsError || !ratings) {
        console.error("Failed to fetch ratings for recalculation:", ratingsError?.message);
        return;
    }

    const ratingCount = ratings.length;
    if (ratingCount === 0) return;

    const averageRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratingCount;

    const { error: updateError } = await supabase
        .from('artists')
        .update({ average_rating: averageRating, rating_count: ratingCount })
        .eq('id', artistId);
        
    if (updateError) {
        console.error("Failed to update artist's average rating:", updateError.message);
    }
  }
}
