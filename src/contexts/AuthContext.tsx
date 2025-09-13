import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, userData: any) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ error?: string }>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setUserProfile(null);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      // First check if user exists in our users table
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error || !data) {
        console.warn('User profile not found, creating basic profile:', error);
        // Create a basic profile if none exists in the users table
        const basicProfile: UserProfile = {
          id: userId,
          firstName: user?.user_metadata?.first_name || 'New',
          lastName: user?.user_metadata?.last_name || 'User',
          email: user?.email || 'user@example.com',
          username: user?.email?.split('@')[0] || 'newuser',
          department: 'IT',
          jobTitle: 'Administrator',
          location: 'Main Office',
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          permissions: ['assets.read', 'assets.write', 'users.read', 'admin'],
          preferences: {
            theme: 'light',
            language: 'en',
            timezone: 'UTC',
            notifications: true
          }
        };
        setUserProfile(basicProfile);
      } else {
        const profile: UserProfile = {
          id: data.id,
          firstName: data.first_name,
          lastName: data.last_name,
          email: data.email,
          username: data.username,
          department: data.department,
          jobTitle: data.job_title,
          phone: data.phone,
          location: data.location,
          lastLogin: data.last_login,
          createdAt: data.created_at,
          permissions: ['assets.read', 'assets.write', 'users.read', 'admin'], // Default permissions
          preferences: {
            theme: 'light',
            language: 'en',
            timezone: 'UTC',
            notifications: data.activated
          }
        };
        setUserProfile(profile);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  };

  const signUp = async (email: string, password: string, userData: any) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: userData.firstName,
            last_name: userData.lastName
          }
        }
      });

      if (error) {
        return { error: error.message };
      }

      // Create user profile
      if (data.user) {
        await supabase.from('users').insert({
          id: data.user.id,
          first_name: userData.firstName,
          last_name: userData.lastName,
          username: userData.username,
          email: email,
          department: userData.department || 'IT',
          job_title: userData.jobTitle || 'User',
          location: userData.location || 'Main Office',
          activated: true
        });
      }

      return {};
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !userProfile) {
      return { error: 'No user logged in' };
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({
          first_name: updates.firstName,
          last_name: updates.lastName,
          phone: updates.phone,
          department: updates.department,
          job_title: updates.jobTitle,
          location: updates.location
        })
        .eq('id', user.id);

      if (error) {
        return { error: error.message };
      }

      setUserProfile(prev => prev ? { ...prev, ...updates } : null);
      return {};
    } catch (error) {
      return { error: 'Failed to update profile' };
    }
  };

  const hasPermission = (permission: string) => {
    if (!userProfile) return false;
    return userProfile.permissions.includes(permission) || userProfile.permissions.includes('admin');
  };

  const hasRole = (role: string) => {
    if (!userProfile) return false;
    // Check if user has admin role or specific role
    return userProfile.permissions.includes('admin') || 
           userProfile.jobTitle?.toLowerCase().includes(role.toLowerCase()) ||
           userProfile.department?.toLowerCase() === 'it';
  };

  const value = {
    user,
    session,
    userProfile,
    loading,
    signIn,
    signUp,
    signOut,
    updateProfile,
    hasPermission,
    hasRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}