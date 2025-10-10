import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Venue } from '../data';
import { supabase } from '../supabaseClient';
import { VenueService } from '../services/VenueService';
import type { User } from '@supabase/supabase-js';
import { ProfileCompletenessService } from '../services/ProfileCompletenessService';

export interface LoginResult {
  success: boolean;
  message?: string;
}

export interface SignupResult {
    success: boolean;
    error?: string;
    requiresConfirmation?: boolean;
}

interface VenueAuthContextType {
  isAuthenticated: boolean;
  currentVenue: Venue | null;
  authUser: User | null;
  login: (email: string, pass: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  signup: (venueData: Partial<Venue>) => Promise<SignupResult>;
  updateVenueProfile: (updatedData: Partial<Venue>) => Promise<void>;
}

const VenueAuthContext = createContext<VenueAuthContextType | undefined>(undefined);

export const VenueAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentVenue, setCurrentVenue] = useState<Venue | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  
  useEffect(() => {
    const checkSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && session.user.user_metadata?.user_type === 'venue') {
            const venueProfile = await VenueService.getVenueById(session.user.id);
            setAuthUser(session.user);
            setCurrentVenue(venueProfile);
        }
        setIsLoading(false);
    };
    
    checkSession();
    
    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        setIsLoading(true);
        const sessionUser = session?.user;
        if (sessionUser && sessionUser.user_metadata?.user_type === 'venue') {
            if (sessionUser.id !== authUser?.id) {
                const venueProfile = await VenueService.getVenueById(sessionUser.id);
                setAuthUser(sessionUser);
                setCurrentVenue(venueProfile);
            }
        } else if (!sessionUser && authUser?.user_metadata?.user_type === 'venue') {
            setAuthUser(null);
            setCurrentVenue(null);
        }
        setIsLoading(false);
    });

    return () => {
        authListener.subscription.unsubscribe();
    };
  }, [authUser]);


  const login = async (email: string, pass: string): Promise<LoginResult> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
        return { success: false, message: error.message };
    }
    // Auth state change listener will handle the rest
    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setCurrentVenue(null);
    setAuthUser(null);
    navigate('/venue-login');
  };
  
  const signup = async (venueData: Partial<Venue>): Promise<SignupResult> => {
      const { data, error } = await supabase.auth.signUp({
          email: venueData.email!,
          password: venueData.password!,
          options: {
              data: { user_type: 'venue' }
          }
      });

      if (error) return { success: false, error: error.message };

      if (data.user) {
          const { error: profileError } = await supabase.from('venues').insert({
              id: data.user.id,
              name: venueData.name,
              email: venueData.email,
              phone_number: venueData.phone,
              cpf: venueData.cpf,
              cnpj: venueData.cnpj,
              address: '',
              city: venueData.city,
              image_url: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg', // placeholder
              status: 'active',
              contractor_type: venueData.contractor_type,
              birth_date: venueData.birth_date,
              responsible_name: venueData.responsible_name,
              responsible_birth_date: venueData.responsible_birth_date,
              profile_completeness: { is_complete: false, missing_fields: ['description', 'imageUrl', 'address', 'musicStyles'] }
          });
          if (profileError) {
              console.error("Failed to create venue profile:", profileError.message);
              let userMessage = "Falha ao criar o perfil do local. Tente novamente mais tarde.";
              // Check for unique constraint violation from the database
              if (profileError.message.includes('duplicate key value violates unique constraint')) {
                  if (profileError.message.includes('cpf')) {
                      userMessage = "Este CPF já está cadastrado em nossa plataforma.";
                  } else if (profileError.message.includes('cnpj')) {
                      userMessage = "Este CNPJ já está cadastrado em nossa plataforma.";
                  }
              }
              // In a real app, you would delete the created auth user here via a server-side function.
              return { success: false, error: userMessage };
          }
      }

      return { success: true, requiresConfirmation: data.session === null };
  };

  const updateVenueProfile = async (updatedData: Partial<Venue>) => {
    if (!currentVenue || !authUser) return;
    
    const updatedVenue = await VenueService.updateVenue(authUser.id, updatedData);
    if (updatedVenue) {
         const completeness = ProfileCompletenessService.checkVenueCompleteness(updatedVenue);
         const { error: completenessError } = await supabase
            .from('venues')
            .update({ profile_completeness: completeness })
            .eq('id', authUser.id);

        if (completenessError) {
            console.error("Error updating venue completeness:", completenessError);
        }
        
        setCurrentVenue({ ...updatedVenue, profile_completeness: completeness });
    } else {
        throw new Error("Failed to update venue profile");
    }
  };

  const value = { isAuthenticated: !!currentVenue, currentVenue, authUser, login, logout, signup, updateVenueProfile };

  if (isLoading) {
      return (
          <div className="min-h-screen bg-gray-900 flex items-center justify-center">
            <i className="fas fa-spinner fa-spin text-4xl text-[#C43E2E]"></i>
          </div>
      );
  }

  return (
    <VenueAuthContext.Provider value={value}>
      {children}
    </VenueAuthContext.Provider>
  );
};

export const useVenueAuth = () => {
  const context = useContext(VenueAuthContext);
  if (context === undefined) {
    throw new Error('useVenueAuth must be used within a VenueAuthProvider');
  }
  return context;
};
