import { GoogleGenAI, Type } from '@google/genai';
import { isSupabaseConfigured, supabase } from '../supabaseClient';
import { AdminService } from './AdminService';

// This interface now matches the expected DB structure more closely.
export interface FlaggedContent {
    id: number;
    type: 'profile_bio' | 'profile_image' | 'chat_message' | 'repertoire_song';
    content: string;
    reason: string;
    user: { // This comes from user_info JSONB
        id: string;
        name: string;
        type: 'artist' | 'venue';
    };
    reporter?: { // This comes from reporter_info JSONB
        id: string;
        name: string;
    };
    timestamp: Date; // from created_at
}

export class ModerationService {
    
    static async checkMessageForViolations(content: string): Promise<{ violation: boolean; reason: string }> {
        const apiKey = process.env.API_KEY;
        if (!apiKey) {
             console.warn("Chave de API do Gemini não configurada. A moderação de chat por IA está desativada.");
             return { violation: false, reason: '' };
        }

        const ai = new GoogleGenAI({ apiKey });
        const prompt = `
            Analyze the following user message from a music booking platform. Determine if it violates the policy against sharing personal contact information (phone numbers, email, social media) to move communication off-platform.
            Your response must be a valid JSON object following the provided schema.
            Message: "${content}"
        `;
        
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            violation: { type: Type.BOOLEAN, description: "True if the message contains contact info." },
                            reason: { type: Type.STRING, description: "Brief, user-facing explanation in Portuguese if violation is true (e.g., 'Número de telefone detectado'). Empty string if false." }
                        },
                        required: ["violation", "reason"]
                    }
                }
            });
            const result = JSON.parse(response.text);
            return result;
        } catch(e) {
            console.error("AI message analysis failed:", e);
            return { violation: false, reason: '' }; // Fail safe
        }
    }
    
    static async createFlag(flagData: Omit<FlaggedContent, 'id' | 'timestamp' | 'reporter'>): Promise<boolean> {
        if (!isSupabaseConfigured) return false;

        const { error } = await supabase.from('flagged_content').insert({
            type: flagData.type,
            content: flagData.content,
            reason: flagData.reason,
            user_info: flagData.user,
            status: 'open',
        });
        
        if (error) {
            console.error('Error creating flag:', error.message);
            return false;
        }
        return true;
    }

    static async getFlaggedContent(): Promise<FlaggedContent[]> {
        if (!isSupabaseConfigured) return [];

        const { data, error } = await supabase
            .from('flagged_content')
            .select('*')
            .eq('status', 'open')
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching flagged content:", error.message);
            return [];
        }

        return (data || []).map(item => ({
            id: item.id,
            type: item.type,
            content: item.content,
            reason: item.reason,
            user: item.user_info,
            reporter: item.reporter_info,
            timestamp: new Date(item.created_at),
        }));
    }

    static async resolveFlag(flagId: number, action: 'ignore' | 'remove' | 'block', item: FlaggedContent): Promise<boolean> {
        if (!isSupabaseConfigured) return false;

        let success = true;

        if (action === 'block') {
            if (item.user.type === 'artist') {
                success = await AdminService.updateArtistStatus(item.user.id, 'blocked');
            } else if (item.user.type === 'venue') {
                success = await AdminService.updateVenueStatus(item.user.id, 'blocked');
            }
        }
        
        if (action === 'remove') {
             if (item.type === 'profile_bio') {
                await AdminService.updateArtistProfileData(item.user.id, { bio: '[CONTEÚDO REMOVIDO PELA MODERAÇÃO]' });
            } else if (item.type === 'profile_image') {
                 // The default image
                await AdminService.updateArtistProfileData(item.user.id, { imageUrl: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2' });
            }
        }
        
        if (!success) { return false; }

        const { error } = await supabase
            .from('flagged_content')
            .update({ status: 'resolved' })
            .eq('id', flagId);
            
        if (error) {
            console.error('Error resolving flag:', error.message);
            return false;
        }
        
        return true;
    }
}
