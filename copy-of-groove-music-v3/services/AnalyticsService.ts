// services/AnalyticsService.ts
import { Artist } from '../types';
import { SearchAnalyticsData, GenreTrend, KeywordTrend, ArtistAppearance, ProfileViewTrend, VenueActivity } from '../types';
import { ArtistService } from './ArtistService';
import { VenueService } from './VenueService';

// FIX: Add AnalyticsData interface for admin analytics.
export interface AnalyticsData {
    userGrowth: { month: string; artists: number; venues: number }[];
    bookingsByMonth: { month: string; bookings: number }[];
    topArtistsByViews: { id: string; name: string; imageUrl: string; views: number }[];
    topArtistsByBookings: { id: string; name: string; imageUrl: string; bookingCount: number }[];
    genreDistribution: { genre: string; count: number }[];
}

export class AnalyticsService {
    
    /**
     * Fetches platform-wide analytics. In a real app, this would query aggregated data.
     * For now, it returns a default empty state.
     */
    static async getAnalytics(): Promise<AnalyticsData> {
        // Returns a default empty structure, ready for real data.
        return {
            userGrowth: [],
            bookingsByMonth: [],
            topArtistsByViews: [],
            topArtistsByBookings: [],
            genreDistribution: [],
        };
    }

    /**
     * Fetches search analytics for a specific artist. In a real app, this would
     * query search logs and clickstream data. For now, it returns a default empty state.
     */
    static async getSearchAnalytics(artistId: string): Promise<SearchAnalyticsData> {
        // Returns a default empty structure, ready for real data.
        return {
            searchAppearances: 0,
            profileClicks: 0,
            genreTrends: [],
            keywordTrends: [],
            hottestDates: [],
            yourTopKeywords: [],
            profileViewTrend: [],
            mostActiveVenues: [],
            platformBenchmark: {
                averageConversionRate: 0
            },
            aiInsights: ["Dados insuficientes para gerar insights. Obtenha mais visualizações e cliques para começar."],
        };
    }
}
