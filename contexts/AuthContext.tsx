import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Artist } from '../data';
import { isSupabaseConfigured, supabase } from '../supabaseClient';
import { ArtistService } from '../services/ArtistService';
import type { User } from '@supabase/supabase-js';
import { ProfileCompletenessService } from '../services/ProfileCompletenessService';

// Interfaces for function results
export interface LoginResult {
  success: boolean;
  message?: string;
}

export interface SignupResult {
    success: boolean;
    error?: string;
    requiresConfirmation?: boolean;
}

// Context type definition
interface AuthContextType {
  isAuthenticated: boolean;
  isAdminAuthenticated: boolean;
  artist: Artist | null;
  authUser: User | null;
  login: (email: string, pass: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  signup: (name: string, email: string, pass: string, city: string, referrerId: string | null, phone: string) => Promise<SignupResult>;
  updateArtistProfile: (updatedData: Partial<Artist>) => Promise<void>;
  adminLogin: (email: string, pass: string) => Promise<boolean>;
  adminLogout: () => Promise<void>;
}

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [artist, setArtist] = useState<Artist | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  
  // This effect runs on mount to check for an existing session
  useEffect(() => {
    if (!isSupabaseConfigured) {
        setIsLoading(false);
        return;
    }

    const checkSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        
        const adminEmail = ((import.meta as any).env.VITE_ADMIN_EMAIL || '').toLowerCase();
        const adminEmails = [adminEmail, 'denys@groovemusic.com.br'].filter(Boolean);

        if (session?.user) {
            setAuthUser(session.user);
            if (adminEmails.includes(session.user.email!.toLowerCase())) {
                setIsAdminAuthenticated(true);
                setArtist(null);
            } else {
                // It's an artist session, fetch artist profile
                const artistProfile = await ArtistService.getArtistById(session.user.id);
                setArtist(artistProfile);
                setIsAdminAuthenticated(false);
            }
        } else {
            // No session, reset all state
            setAuthUser(null);
            setArtist(null);
            setIsAdminAuthenticated(false);
        }
        setIsLoading(false);
    };
    
    checkSession();
    
    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        setIsLoading(true);
        const adminEmail = ((import.meta as any).env.VITE_ADMIN_EMAIL || '').toLowerCase();
        const adminEmails = [adminEmail, 'denys@groovemusic.com.br'].filter(Boolean);

        if (session?.user) {
             setAuthUser(session.user);
             if (adminEmails.includes(session.user.email!.toLowerCase())) {
                setIsAdminAuthenticated(true);
                setArtist(null);
                navigate('/admin/dashboard');
             } else {
                const profile = await ArtistService.getArtistById(session.user.id);
                setArtist(profile);
                setIsAdminAuthenticated(false);
             }
        } else {
            setAuthUser(null);
            setArtist(null);
            setIsAdminAuthenticated(false);
            // Only navigate if we're not on a public page to avoid loops
            if (!['/login', '/signup', '/'].includes(window.location.hash.substring(1))) {
                navigate('/login');
            }
        }
        setIsLoading(false);
    });

    return () => {
        authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  // Login function for artists
  const login = async (email: string, pass: string): Promise<LoginResult> => {
    if (!isSupabaseConfigured) {
        if (email.toLowerCase() === 'denys@groovemusic.com.br' && pass === 'Vendas@123') {
            const demoArtistProfile = await ArtistService.getArtistById('demo-artist-id');
            if (demoArtistProfile) {
                setArtist(demoArtistProfile);
                setAuthUser({ id: demoArtistProfile.id, email: demoArtistProfile.email, user_metadata: { user_type: 'artist' } } as User);
                return { success: true };
            }
            return { success: false, message: "Artista de demonstração não encontrado." };
        }
        return { success: false, message: "Modo de demonstração: use denys@groovemusic.com.br e Vendas@123" };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
        return { success: false, message: error.message };
    }
    // Auth state change listener will handle the rest
    return { success: true };
  };

  // Logout function for artists and admins
  const logout = async () => {
    if (isSupabaseConfigured) {
        await supabase.auth.signOut();
    }
    setArtist(null);
    setAuthUser(null);
    setIsAdminAuthenticated(false);
    navigate('/login');
  };
  
  // Signup function for artists
  const signup = async (name: string, email: string, pass: string, city: string, referrerId: string | null, phone: string): Promise<SignupResult> => {
    if (!isSupabaseConfigured) {
        return { success: false, error: "Supabase não está configurado." };
    }
    const { data, error } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
            data: { user_type: 'artist' }
        }
    });

    if (error) {
        return { success: false, error: error.message };
    }
    
    if (data.user) {
        // Create a corresponding entry in the 'artists' table
        const { error: profileError } = await supabase
            .from('artists')
            .insert({
                id: data.user.id,
                name: name,
                email: email,
                phone: phone,
                city: city,
                status: 'pending', // Artists start as pending approval
                referred_by: referrerId, // Save the referrer ID
                // Default empty values for other fields
                genre: { primary: '', secondary: [] },
                image_url: `https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2`, // Placeholder
                bio: '',
                socials: {},
                profile_completeness: { is_complete: false, missing_fields: ['bio', 'imageUrl', 'youtubeVideoId', 'plans'] }
            });
        
        if (profileError) {
             // Attempt to clean up the auth user if profile creation fails
            // This requires admin privileges, so it might fail silently in client-side code
            // Best handled by a server-side function or by flagging the auth user for cleanup.
            console.error("Failed to create artist profile:", profileError.message);
            return { success: false, error: "Falha ao criar o perfil do artista. " + profileError.message };
        }
    }
    
    // Check if email confirmation is required
    const requiresConfirmation = data.session === null;
    return { success: true, requiresConfirmation };
  };
  
  // Function to update the artist's profile
  const updateArtistProfile = async (updatedData: Partial<Artist>) => {
    if (!artist || !authUser) return;
    if (!isSupabaseConfigured) {
        // In demo mode, just update the local state
        const updatedArtist = { ...artist, ...updatedData };
        const completeness = ProfileCompletenessService.checkArtistCompleteness(updatedArtist);
        setArtist({ ...updatedArtist, profile_completeness: completeness });
        return;
    }

    const dbPayload = ArtistService.mapArtistToDb(updatedData);

    const { data, error } = await supabase
        .from('artists')
        .update(dbPayload)
        .eq('id', authUser.id)
        .select()
        .single();
    
    if (error) {
        console.error("Error updating artist profile:", error);
        throw error;
    }

    if (data) {
        const updatedArtist = ArtistService.mapArtistFromDb(data);
        const completeness = ProfileCompletenessService.checkArtistCompleteness(updatedArtist);

        // Second update for completeness status
        const { error: completenessError } = await supabase
            .from('artists')
            .update({ profile_completeness: completeness })
            .eq('id', authUser.id);
        
        if (completenessError) {
             console.error("Error updating profile completeness:", completenessError);
        }

        setArtist({ ...updatedArtist, profile_completeness: completeness });
    }
  };

  // Admin-specific login
  const adminLogin = async (email: string, pass: string): Promise<boolean> => {
     if (!isSupabaseConfigured) {
        if (email.toLowerCase() === 'denys@groovemusic.com.br' && pass === 'Vendas@123') {
            setIsAdminAuthenticated(true);
            setAuthUser({ id: 'demo-admin-id', email } as User);
            return true;
        }
        return false;
    }
    
    // When supabase is configured, just try to sign in. The auth listener will determine if it's an admin.
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    return !error;
  };

  const adminLogout = async () => {
    await logout();
    navigate('/admin/login');
  };
  
  // The value provided to the context consumers
  const value = {
      isAuthenticated: !!artist && !!authUser && !isAdminAuthenticated,
      isAdminAuthenticated,
      artist,
      authUser,
      login,
      logout,
      signup,
      updateArtistProfile,
      adminLogin,
      adminLogout
  };

  if (isLoading) {
      return (
          <div className="min-h-screen bg-gray-900 flex items-center justify-center">
            <i className="fas fa-spinner fa-spin text-4xl text-[#C43E2E]"></i>
          </div>
      );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};