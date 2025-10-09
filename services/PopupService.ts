import { isSupabaseConfigured, supabase } from '../supabaseClient';
import { PlatformPopup } from '../types';
import { StorageService } from './StorageService';

export class PopupService {
    static POPUP_ID = 1; // Assuming a single, global popup

    static async getActivePopup(): Promise<PlatformPopup | null> {
        if (!isSupabaseConfigured) return null;

        const { data, error } = await supabase
            .from('platform_popups')
            .select('*')
            .eq('is_active', true)
            .eq('id', this.POPUP_ID)
            .maybeSingle();

        if (error) {
            console.error('Error fetching active popup:', error.message);
            return null;
        }
        return data;
    }

    static async getPopupSettings(): Promise<PlatformPopup | null> {
        if (!isSupabaseConfigured) return null;

        const { data, error } = await supabase
            .from('platform_popups')
            .select('*')
            .eq('id', this.POPUP_ID)
            .maybeSingle();
        
        if (error) {
            console.error('Error fetching popup settings:', error.message);
            return null;
        }
        return data;
    }

    static async updatePopup(
        updates: Partial<Omit<PlatformPopup, 'id'>>,
        imageFile?: File | null
    ): Promise<PlatformPopup | null> {
        if (!isSupabaseConfigured) return null;
        
        const currentData = await this.getPopupSettings();
        const updatePayload = { ...updates };

        try {
            if (imageFile) {
                const path = `popups/popup_image_${Date.now()}`;
                const url = await StorageService.uploadFile(imageFile, path);
                if (url) {
                    updatePayload.image_url = url;
                } else {
                    throw new Error('Falha no upload da imagem do pop-up.');
                }
            }

            const { data, error } = await supabase
                .from('platform_popups')
                .upsert([{ id: this.POPUP_ID, ...currentData, ...updatePayload }], { onConflict: 'id' })
                .select()
                .single();

            if (error) throw error;
            
            return data;

        } catch (error: any) {
            console.error('Error updating popup:', error.message);
            return null;
        }
    }
}
