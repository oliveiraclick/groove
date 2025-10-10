import { supabase } from '../supabaseClient';

export interface IndicationPayload {
    venue_name: string;
    venue_location: string;
    contact_name?: string;
    contact_info?: string;
    notes?: string;
    indicated_by_user_id: string;
}

export class IndicationService {
    static async submitIndication(payload: IndicationPayload): Promise<boolean> {
        const { error } = await supabase
            .from('venue_indications')
            .insert({
                ...payload,
                status: 'new'
            });

        if (error) {
            console.error('Error submitting venue indication:', error);
            return false;
        }

        return true;
    }
}