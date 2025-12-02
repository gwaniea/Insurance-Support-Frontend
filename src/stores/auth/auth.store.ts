import { defineStore } from 'pinia';
import axios, { isAxiosError } from 'axios'; // 1. Tambahkan import isAxiosError
import { toast } from 'vue-sonner';
import type { LoginRequest, RegisterRequest, UserProfile, AuthResponse } from '@/interfaces/auth.interface';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import {
  setLocalStorage,
  clearLocalStorage,
  getLocalStorage,
  parseJwt
} from '@/lib/auth';
import { isAllowedToAccess } from '@/lib/rbac';

const authApiUrl = import.meta.env.VITE_VEHICLE_API_URL || 'http://localhost:8081/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: getLocalStorage<UserProfile>('user'),
    token: getLocalStorage<string>('token'),
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async login(payload: LoginRequest) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.post<CommonResponseInterface<AuthResponse>>(
          `${authApiUrl}/auth/login`,
          payload
        );

        const token = response.data.data.token;
        const userProfile = parseJwt(token);

        if (!userProfile) {
          throw new Error('Token tidak valid');
        }

        this.token = token;
        this.user = userProfile;

        setLocalStorage('token', token);
        setLocalStorage('user', userProfile);

        if (!isAllowedToAccess()) {
          this.logout();
          throw new Error(`Role anda (${userProfile.role}) tidak memiliki akses ke aplikasi Insurance.`);
        }

        toast.success('Login berhasil!');
      } catch (err: unknown) { // 2. Gunakan 'unknown' alih-alih 'any'
        let errorMessage = 'Login gagal';

        // 3. Cek apakah error berasal dari Axios (Response Backend)
        if (isAxiosError(err) && err.response && err.response.data) {
          // Kita tahu struktur response backend kita (BaseResponseDTO) memiliki field 'message'
          const data = err.response.data as CommonResponseInterface<null>;
          errorMessage = data.message || err.message;
        } else if (err instanceof Error) {
          // Error JavaScript biasa (misal: Network Error, Logic Error)
          errorMessage = err.message;
        }

        this.error = errorMessage;
        toast.error(errorMessage);
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async register(payload: RegisterRequest) {
      this.loading = true;
      this.error = null;
      try {
        await axios.post<CommonResponseInterface<AuthResponse>>(
          `${authApiUrl}/auth/register`,
          payload
        );
        toast.success('Registrasi berhasil! Silakan login.');
        return true;
      } catch (err: unknown) { // 2. Gunakan 'unknown'
        let errorMessage = 'Registrasi gagal';

        // 3. Type Guarding
        if (isAxiosError(err) && err.response && err.response.data) {
          const data = err.response.data as CommonResponseInterface<null>;
          errorMessage = data.message || errorMessage;
        } else if (err instanceof Error) {
          errorMessage = err.message;
        }

        this.error = errorMessage;
        toast.error(errorMessage);
        return false;
      } finally {
        this.loading = false;
      }
    },

    logout() {
      this.user = null;
      this.token = null;
      clearLocalStorage();
      toast.info('Anda telah logout.');
    }
  }
});
