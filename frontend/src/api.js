import axios from "axios"

export const SESSION_EXPIRED = "session-expired"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001/api/v1"
})

api.interceptors.request.use(config => {
    if (config.url?.startsWith("/emp/")) {
        const token = localStorage.getItem("token")

        if (token) {
            config.headers.set("Authorization", `Bearer ${token}`)
        }
    }

    return config
})

api.interceptors.response.use(
    response => response,
    error => {
        const token = localStorage.getItem("token")
        const authorization = error.config?.headers?.get("Authorization")

        if (
            error.response?.status === 401 &&
            error.config?.url?.startsWith("/emp/") &&
            (!token || authorization === `Bearer ${token}`)
        ) {
            window.dispatchEvent(new Event(SESSION_EXPIRED))
        }

        return Promise.reject(error)
    }
)