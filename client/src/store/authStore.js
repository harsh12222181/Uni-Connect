import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '../utils/api';
import { supabase } from '../lib/supabase';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:    null,
      token:   null,
      loading: false,

      setAuth: (user, token) => set({ user, token }),

      loadUser: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          set({ token: session.access_token });
          try {
            // We still hit our backend to get the extended profile from public.users
            const res = await api.get('/auth/me');
            set({ user: res.data });
          } catch {
            set({ user: null, token: null });
          }
        } else {
          set({ user: null, token: null });
        }
      },

      login: async (email, password) => {
        set({ loading: true });
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          set({ loading: false });
          return { success: false, message: error.message };
        }
        
        set({ token: data.session.access_token });
        try {
          const res = await api.get('/auth/me');
          set({ user: res.data, loading: false });
          return { success: true };
        } catch (err) {
          set({ loading: false });
          return { success: false, message: 'Failed to fetch user profile' };
        }
      },

      register: async (formData) => {
        set({ loading: true });
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              name: formData.name,
              role: formData.role || 'student'
            }
          }
        });

        set({ loading: false });

        if (error) {
          return { success: false, message: error.message };
        }

        // Do NOT set user/token here — email not verified yet.
        // The OTP step handles verification, then user goes to /login.
        return { success: true };
      },

      guestLogin: async () => {
        set({ loading: true });
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 600));
        
        const guestUser = {
          id: '00000000-0000-0000-0000-000000000000',
          name: 'Guest Explorer',
          email: 'guest@uniconnect.lpu',
          role: 'student',
          isGuest: true,
          bio: 'I am exploring Uni Connect as a guest.',
        };
        
        set({ 
          token: 'guest-token-12345', 
          user: guestUser, 
          loading: false 
        });
        return { success: true };
      },

      logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, token: null });
      },

      updateUser: (updates) =>
        set((state) => ({ user: { ...state.user, ...updates } })),
    }),
    {
      name:    'uniconnect-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);

