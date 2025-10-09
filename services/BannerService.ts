import { isSupabaseConfigured, supabase } from '../supabaseClient';
import { PlatformBanner } from '../types';
import { StorageService } from './StorageService';

type BannerType = 'artist' | 'venue' | 'freelancer' | 'public_artists';

export class BannerService {

    static async getActiveBanner(audience: BannerType): Promise<PlatformBanner | null> {
        if (!isSupabaseConfigured) return null;

        const { data, error } = await supabase
            .from('platform_banners')
            .select('*')
            .eq('is_active', true)
            .eq('id', audience)
            .maybeSingle();

        if (error) {
            console.error('Error fetching active banner:', error.message);
            return null;
        }
        return data;
    }

    static async getAllBannerSettings(): Promise<Record<BannerType, Partial<PlatformBanner>>> {
        const defaultBanners: Record<BannerType, Partial<PlatformBanner>> = {
            artist: { id: 'artist', is_active: false, size: 'standard', frequency_per_day: 1 },
            venue: { id: 'venue', is_active: false, size: 'standard', frequency_per_day: 1 },
            freelancer: { id: 'freelancer', is_active: false, size: 'standard', frequency_per_day: 1 },
            public_artists: { id: 'public_artists', is_active: false, size: 'standard', frequency_per_day: 1 },
        };

        if (!isSupabaseConfigured) return defaultBanners;

        const { data, error } = await supabase
            .from('platform_banners')
            .select('*');
        
        if (error) {
            console.error('Error fetching banner settings:', error.message);
            return defaultBanners;
        }

        const settingsMap = data.reduce((acc, banner) => {
            acc[banner.id as BannerType] = banner;
            return acc;
        }, {} as Record<BannerType, PlatformBanner>);

        return { ...defaultBanners, ...settingsMap };
    }

    static async updateBanner(
        id: BannerType,
        updates: Partial<Omit<PlatformBanner, 'id'>>,
        imageFile?: File | null
    ): Promise<PlatformBanner | null> {
        if (!isSupabaseConfigured) return null;
        
        const updatePayload = { ...updates };

        try {
            if (imageFile) {
                const path = `banners/${id}_banner_${Date.now()}`;
                const url = await StorageService.uploadFile(imageFile, path);
                updatePayload.image_url = url;
            }

            const { data, error } = await supabase
                .from('platform_banners')
                .upsert({ id, ...updatePayload }, { onConflict: 'id' })
                .select()
                .single();

            if (error) throw error;
            
            return data;

        } catch (error: any) {
            console.error('Error updating banner:', error.message);
            return null;
        }
    }
}
