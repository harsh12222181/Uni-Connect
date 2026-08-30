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
        const state = get();
        // If current session is a guest session, fetch fresh guest profile
        if (state.token && state.token.startsWith('guest-token')) {
          try {
            const res = await api.get('/auth/me');
            set({ user: res.data });
          } catch {
            // Keep existing state if offline or transient error
          }
          return;
        }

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
        const emailTrim = (email || '').trim().toLowerCase();
        if (!/^[a-zA-Z0-9._%+-]+@lpu\.in$/i.test(emailTrim)) {
          return { success: false, message: 'Only official @lpu.in email addresses are allowed.' };
        }

        set({ loading: true });
        const { data, error } = await supabase.auth.signInWithPassword({ email: emailTrim, password });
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
        const emailTrim = (formData.email || '').trim().toLowerCase();
        if (!/^[a-zA-Z0-9._%+-]+@lpu\.in$/i.test(emailTrim)) {
          return { success: false, message: 'Only official @lpu.in email addresses are allowed.' };
        }

        set({ loading: true });
        const { error } = await supabase.auth.signUp({
          email: emailTrim,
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
        try {
          // Request a unique guest user session from the backend
          const res = await api.post('/auth/guest');
          const { token, user } = res.data;
          set({
            token,
            user,
            loading: false,
          });
          return { success: true };
        } catch (err) {
          // Fallback client-generated guest if network fails
          const guestId = crypto.randomUUID ? crypto.randomUUID() : `guest-${Date.now()}`;
          const fallbackGuest = {
            id: guestId,
            _id: guestId,
            name: `Guest Explorer #${Math.floor(1000 + Math.random() * 9000)}`,
            email: `guest.${guestId.slice(0, 6)}@uniconnect.lpu`,
            role: 'student',
            isGuest: true,
            skills: ['React', 'Python', 'Node.js', 'Machine Learning'],
            bio: 'Exploring Uni Connect as an interactive guest.',
          };
          set({
            token: `guest-token:${guestId}`,
            user: fallbackGuest,
            loading: false,
          });
          return { success: true };
        }
      },

      logout: async () => {
        try {
          await supabase.auth.signOut();
        } catch {}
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

