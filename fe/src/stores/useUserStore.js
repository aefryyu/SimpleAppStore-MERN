import { create } from "zustand";
import axios from "../lib/axios";
import toast from "react-hot-toast";

export const useUserStore = create((set, get) => ({
    user: null,
    loading: false,
    checkingAuth: true,

    /* ================= REGISTER ================= */
    register: async ({ name, email, password, confirmPassword }) => {
        if (!name || !email || !password || !confirmPassword) {
            toast.error("Please fill all fields");
            return false;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return false;
        }

        set({ loading: true });

        try {
            const res = await axios.post("/auth/signup", {
                name,
                email,
                password,
            });

            set({ user: res.data });
            toast.success("Account created successfully!");
            return true;
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                (err.response?.status === 409
                    ? "Email already in use"
                    : "Registration failed")
            );
            return false;
        } finally {
            set({ loading: false });
        }
    },

    /* ================= LOGIN ================= */
    login: async ({ email, password }) => {
        if (!email || !password) {
            toast.error("Email and password are required");
            return false;
        }

        set({ loading: true });

        try {
            const res = await axios.post("/auth/signin", { email, password });
            set({ user: res.data, loading: false });
            toast.success("Login successful!");
            return true;
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Email or password is incorrect"
            );
            return false;
        } finally {
            set({ loading: false });
        }
    },

    /* ================= LOGOUT ================= */
    logout: async () => {
        try {
            await axios.post("/auth/logout");
        } catch (_) {}
        set({ user: null });
    },

    /* ================= CHECK AUTH ================= */
    checkAuth: async () => {
        set({ checkingAuth: true });

        try {
            const res = await axios.get("/auth/profile");
            set({ user: res.data.user});
        } catch (_) {
            set({ user: null });
        } finally {
            set({ checkingAuth: false });
        }
    },

    /* ================= REFRESH TOKEN ================= */
    refreshToken: async () => {
        if (get().checkingAuth) return;

        set({ checkingAuth: true });

        try {
            await axios.post("/auth/refresh-token");
            return true;
        } catch (err) {
            set({ user: null });
            return false;
        } finally {
            set({ checkingAuth: false });
        }
    },
}));

// Axios interceptor for token refresh
let refreshPromise = null;

axios.interceptors.response.use(
	(response) => response,
	async (error) => {
		const originalRequest = error.config;
		if (error.response?.status === 401 && !originalRequest._retry) {
			originalRequest._retry = true;

			try {
				// If a refresh is already in progress, wait for it to complete
				if (refreshPromise) {
					await refreshPromise;
					return axios(originalRequest);
				}

				// Start a new refresh process
				refreshPromise = useUserStore.getState().refreshToken();
				await refreshPromise;
				refreshPromise = null;

				return axios(originalRequest);
			} catch (refreshError) {
				// If refresh fails, redirect to login or handle as needed
				useUserStore.getState().logout();
				return Promise.reject(refreshError);
			}
		}
		return Promise.reject(error);
	}
);