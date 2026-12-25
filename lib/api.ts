import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";
import type {
    User, LoginPayload, RegisterPayload, AuthTokens,
    Tour, Country, Destination, Booking, Review, PaginatedResponse, PromoCode, BlogListItem, BlogPost,
    AdminTourDetail, TourPayload,
    LocalizedText,
    SiteStats,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL && process.env.NODE_ENV === "development") {
    console.warn("DIQQAT: NEXT_PUBLIC_API_URL faylida ko'rsatilmagan!");
}

export const api = axios.create({
    baseURL: API_URL,
    timeout: 60000,
    headers: {
        "Content-Type": "application/json",
    },
});

export function setTokens(tokens: AuthTokens) {
    if (typeof window === "undefined" || !tokens) return;

    const isSecure = window.location.protocol === "https:";

    if (tokens.access_token) {
        Cookies.set("access_token", tokens.access_token, {
            expires: 7,
            secure: isSecure,
            sameSite: "lax",
        });
    }
    if (tokens.refresh_token) {
        Cookies.set("refresh_token", tokens.refresh_token, {
            expires: 7,
            secure: isSecure,
            sameSite: "lax",
        });
    }
}
function getAccessToken(): string | undefined {
    if (typeof window === "undefined") return undefined;
    return Cookies.get("access_token");
}

function getRefreshToken(): string | undefined {
    if (typeof window === "undefined") return undefined;
    return Cookies.get("refresh_token");
}

export function clearTokens() {
    if (typeof window === "undefined") return;
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
}

export function hasStoredSession(): boolean {
    return !!getRefreshToken();
}

api.interceptors.request.use(
    (config) => {
        if (typeof window !== "undefined") {
            const token = getAccessToken();

            if (process.env.NODE_ENV === "development") {
                console.log(`[Request: ${config.method?.toUpperCase()}] ${config.url} | Token:`, token ? "Mavjud" : "TOPILMADI!");
            }

            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);


function formatErrorDetail(detail: unknown): string {
    if (!detail) return "Xatolik yuz berdi";

    if (typeof detail === "string") return detail;

    if (Array.isArray(detail)) {
        const messages = detail.map((item) => {
            if (item && typeof item === "object") {
                const loc = Array.isArray((item as { loc?: unknown[] }).loc)
                    ? (item as { loc: unknown[] }).loc
                        .filter((part) => part !== "body")
                        .join(".")
                    : "";
                const msg = (item as { msg?: string }).msg ?? JSON.stringify(item);
                return loc ? `${loc}: ${msg}` : msg;
            }
            return String(item);
        });
        return messages.join("; ");
    }

    if (typeof detail === "object") {
        try {
            return JSON.stringify(detail);
        } catch {
            return "Xatolik yuz berdi";
        }
    }

    return "Xatolik yuz berdi";
}

export interface ApiError extends Error {
    status?: number;
    detail?: unknown;
}

api.interceptors.response.use(
    (response) => response.data,
    async (error: AxiosError<{ detail?: unknown }>) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; _timeoutRetry?: boolean };

        if (error.code === "ECONNABORTED" && originalRequest && !originalRequest._timeoutRetry) {
            originalRequest._timeoutRetry = true;
            originalRequest.timeout = 60000;
            return api(originalRequest);
        }

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
            originalRequest._retry = true;
            const refreshToken = getRefreshToken();

            if (refreshToken) {
                try {
                    const res = await axios.post<AuthTokens>(`${API_URL}/auth/refresh`, {
                        refresh_token: refreshToken,
                    });

                    setTokens(res.data);
                    originalRequest.headers.Authorization = `Bearer ${res.data.access_token}`;

                    return api(originalRequest);
                } catch (refreshError) {
                    clearTokens();
                    return Promise.reject(refreshError);
                }
            }
        }

        const detail = error.response?.data?.detail;
        const message = error.response
            ? formatErrorDetail(detail)
            : `Server bilan bog'lanib bo'lmadi (${error.code ?? "network error"}: ${error.message}). Sabablari: CORS ruxsat yo'q, backend o'chgan/uxlab yotibdi (Render cold start), yoki internet aloqasi yo'q.`;

        if (process.env.NODE_ENV !== "production") {
            console.error(
                `[API xatosi ${error.response?.status ?? "NO RESPONSE"}] ${originalRequest?.method?.toUpperCase() ?? ""} ${originalRequest?.url ?? ""}\n${message}`
            );
        }

        const formattedError: ApiError = new Error(message);
        formattedError.status = error.response?.status;
        formattedError.detail = detail;
        return Promise.reject(formattedError);
    });

export const registerRequest = (payload: RegisterPayload) =>
    api.post<unknown, User>("/auth/register", payload);

export async function loginRequest(payload: LoginPayload): Promise<User> {
    const tokens = await api.post<unknown, AuthTokens>("/auth/login", payload);
    setTokens(tokens);
    return meRequest();
}

export const meRequest = () => api.get<unknown, User>("/auth/me");

export async function logoutRequest() {
    clearTokens();
}

/** Backend kontenti faqat uz/ru/en tillarida. Boshqa tillar (de, ja) uchun inglizcha so'raymiz. */
// ===== Ochiq ma'lumot: serverda kesh bilan =====
/** Ochiq GET so'rovlar serverda shuncha soniya keshlanadi (admin o'zgarishi saytda shu vaqtgacha kechikadi). */
export const PUBLIC_REVALIDATE_SECONDS = 300;

/**
 * Serverda: Next.js fetch keshi (revalidate) orqali, har so'rovda backend'ga bormaydi.
 * Brauzerda: odatdagi axios.
 */
async function publicGet<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
    const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
    ) as Record<string, string | number>;
    if (typeof window !== "undefined") {
        return (await api.get(path, { params: clean })) as unknown as T;
    }
    const query = new URLSearchParams(
        Object.entries(clean).map(([k, v]) => [k, String(v)])
    ).toString();
    const res = await fetch(`${API_URL}${path}${query ? `?${query}` : ""}`, {
        next: { revalidate: PUBLIC_REVALIDATE_SECONDS },
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
            const body = await res.json();
            if (typeof body?.detail === "string") detail = body.detail;
        } catch {
            // javob JSON emas
        }
        const error: ApiError = Object.assign(new Error(detail), { status: res.status });
        throw error;
    }
    return (await res.json()) as T;
}

const BACKEND_LANGS = ["uz", "ru", "en"];
export function backendLang(lang?: string) {
    if (!lang) return lang;
    return BACKEND_LANGS.includes(lang) ? lang : "en";
}

export function getTours(params: Record<string, string | number | undefined> = {}) {
    const filteredParams = Object.fromEntries(
        Object.entries({ ...params, lang: backendLang(params.lang as string | undefined) }).filter(
            ([, v]) => v !== undefined
        )
    );
    return publicGet<PaginatedResponse<Tour>>("/tours", filteredParams);
}

/** Backend bitta so'rovda ko'pi bilan 50 ta tur qaytaradi (page_size <= 50). */
export const TOURS_MAX_PAGE_SIZE = 50;

/** Barcha turlarni sahifama-sahifa yuklab, bitta ro'yxat qilib qaytaradi. */
export async function getAllTours(params: Record<string, string | number | undefined> = {}) {
    const first = await getTours({ ...params, page: 1, page_size: TOURS_MAX_PAGE_SIZE });
    const totalPages = first.pages ?? Math.ceil(first.total / TOURS_MAX_PAGE_SIZE);
    const rest = await Promise.all(
        Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) =>
            getTours({ ...params, page: i + 2, page_size: TOURS_MAX_PAGE_SIZE })
        )
    );
    return [first, ...rest].flatMap((r) => r.items);
}

export const getTourBySlug = (slug: string, lang: string) =>
    publicGet<Tour>(`/tours/${encodeURIComponent(slug)}`, { lang: backendLang(lang) });

// ===== Blog =====
export const getBlogPosts = (lang: string) =>
    publicGet<BlogListItem[]>("/blogs", { lang: backendLang(lang) });

export const getBlogPost = (slug: string, lang: string) =>
    publicGet<BlogPost>(`/blogs/${encodeURIComponent(slug)}`, { lang: backendLang(lang) });

export const getCountries = () =>
    publicGet<Country[]>("/countries");

export const getDestinations = (countryId?: string) =>
    publicGet<Destination[]>("/destinations", { country_id: countryId });

export interface CreateBookingPayload {
    tour_id: string;
    full_name: string;
    email: string;
    phone: string;
    tour_date: string;
    num_adults: number;
    num_children: number;
    notes?: string;
    pricing_option_id?: string;
    lang?: string;
    ref_code?: string;
    promo_code?: string;
}

export const createBooking = (payload: CreateBookingPayload) =>
    api.post<unknown, Booking>("/bookings", payload);

export const initPayment = (bookingId: string, provider: "payme" | "click" | "stripe") =>
    api.post<unknown, { payment_url: string; amount: string; currency: string }>(
        "/payments/init",
        { booking_id: bookingId, provider }
    );

export const getBookingByNumber = (bookingNumber: string) =>
    api.get<unknown, Booking>(`/bookings/${bookingNumber}`);

export const getMyBookings = () => api.get<unknown, Booking[]>("/bookings/my");

export async function uploadReviewImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);

    return api.post<unknown, { url: string }>("/reviews/upload-image", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
}

export interface CreateReviewPayload {
    tour_id: string;
    rating: number;
    text: string;
    images: string[];
    reviewer_country?: string;
}

export const createReview = (payload: CreateReviewPayload) =>
    api.post<unknown, Review>("/reviews", payload);

export const getReviews = (tourId: string) =>
    api.get<unknown, Review[]>("/reviews", { params: { tour_id: tourId } });

export interface UpdateSiteStatsPayload {
    years_experience: number;
}

export interface UpdateProfilePayload {
    full_name?: string;
    email?: string;
    phone?: string;
    preferred_language?: "uz" | "ru" | "en";
}

export const getProfile = () => api.get<unknown, User>("/users/me");

export const updateProfile = (payload: UpdateProfilePayload) =>
    api.patch<unknown, User>("/users/me", payload);

export const getUsers = () => api.get<unknown, User[]>("/users");

export const getTourRaw = (slug: string) =>
    api.get<unknown, AdminTourDetail>(`/tours/${slug}`);

export const createTour = (payload: TourPayload) =>
    api.post<unknown, Tour>("/tours", payload);

export const updateTour = (tourId: string, payload: Partial<TourPayload>) =>
    api.patch<unknown, Tour>(`/tours/${tourId}`, payload);

export const deleteTour = (tourId: string) =>
    api.delete<unknown, void>(`/tours/${tourId}`);

export const getAllBookings = () => api.get<unknown, Booking[]>("/bookings");

// ===== Promo-kodlar =====
export const validatePromoCode = (code: string) =>
    api.get<unknown, Pick<PromoCode, "code" | "discount_percent">>(
        `/promo-codes/validate/${encodeURIComponent(code.trim())}`
    );

export interface PromoCodePayload {
    code?: string;
    discount_percent?: number;
    partner?: string | null;
    is_active?: boolean;
}

export const getPromoCodes = () => api.get<unknown, PromoCode[]>("/promo-codes");

export const createPromoCode = (payload: PromoCodePayload) =>
    api.post<unknown, PromoCode>("/promo-codes", payload);

export const updatePromoCode = (id: string, payload: Omit<PromoCodePayload, "code">) =>
    api.patch<unknown, PromoCode>(`/promo-codes/${id}`, payload);

export const deletePromoCode = (id: string) => api.delete<unknown, void>(`/promo-codes/${id}`);

export const updateBookingStatus = (bookingId: string, status: Booking["status"]) =>
    api.patch<unknown, Booking>(`/bookings/${bookingId}/status`, { status });

export const autoCompleteBookings = () =>
    api.post<unknown, { message: string }>("/bookings/auto-complete");

export const getAllReviews = async (): Promise<Review[]> => {
    const res = await publicGet<Review[] | { items: Review[] }>("/reviews");
    if (Array.isArray(res)) return res;
    return res?.items ?? [];
};

export const deleteReview = (reviewId: string) =>
    api.delete<unknown, void>(`/reviews/${reviewId}`);

export interface CountryPayload {
    name: LocalizedText;
    slug: string;
    cover_image?: string;
}

export const createCountry = (payload: CountryPayload) =>
    api.post<unknown, Country>("/countries", payload);

export const updateCountry = (countryId: string, payload: Partial<CountryPayload>) =>
    api.patch<unknown, Country>(`/countries/${countryId}`, payload);

export const deleteCountry = (countryId: string) =>
    api.delete<unknown, void>(`/countries/${countryId}`);

export interface DestinationPayload {
    name: LocalizedText;
    slug: string;
    description?: string;
    cover_image?: string;
    country_id: string;
}

export const createDestination = (payload: DestinationPayload) =>
    api.post<unknown, Destination>("/destinations", payload);

export const updateDestination = (destinationId: string, payload: Partial<DestinationPayload>) =>
    api.patch<unknown, Destination>(`/destinations/${destinationId}`, payload);

export const deleteDestination = (destinationId: string) =>
    api.delete<unknown, void>(`/destinations/${destinationId}`);

export const getSiteStats = () =>
    publicGet<SiteStats>("/site-stats");

export const updateSiteStats = (payload: UpdateSiteStatsPayload) =>
    api.patch<unknown, SiteStats>("/site-stats", payload);

export default api;

export interface ContactMessagePayload {
    name: string;
    email: string;
    message: string;
    source: "contact" | "service";
}

export interface ContactMessage {
    id: string;
    name: string;
    email: string;
    message: string;
    source: string;
    is_read: boolean;
    created_at: string;
}

export const sendContactMessage = (payload: ContactMessagePayload) =>
    api.post<unknown, ContactMessage>("/contact-messages", payload);

export const getContactMessages = () =>
    api.get<unknown, ContactMessage[]>("/contact-messages");

export const markMessageRead = (id: string) =>
    api.patch<unknown, ContactMessage>(`/contact-messages/${id}`, { is_read: true });