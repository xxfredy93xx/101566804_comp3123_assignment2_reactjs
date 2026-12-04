import { useState } from "react"
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { api } from "./api"
import Employees from "./views/Employees"
import Signup from "./views/Signup"

const queryClient = new QueryClient()

function Login({ onLogin }) {
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)

        setError("")
        setSubmitting(true)

        try {
            const { data } = await api.post("/user/login", {
                email: form.get("email").trim(),
                password: form.get("password")
            })

            onLogin(data.token)
        } catch (err) {
            setError(err.response?.data?.message || "Could not reach the server.")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <main>
            <h1>Employee Management</h1>
            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        Email <input name="email" type="email" autoComplete="username" required />
                    </label>
                </p>
                <p>
                    <label>
                        Password <input name="password" type="password" autoComplete="current-password" required />
                    </label>
                </p>
                {error && <p role="alert">{error}</p>}
                <button disabled={submitting}>
                    {submitting ? "Signing in…" : "Sign in"}
                </button>
            </form>

            <p><Link to="/signup">Create an account</Link></p>

        </main>
    )
}


export default function App() {
    const [token, setToken] = useState(null)

    function logout() {
        queryClient.clear()
        setToken(null)
    }

    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Routes>

                  <Route path="/signup" element={
    token ? <Navigate to="/employees" replace /> : <Signup />
} />
                    <Route path="/login" element={
                        token ? <Navigate to="/employees" replace /> : <Login onLogin={setToken} />
                    } />
                    <Route path="/employees" element={
                        token ? <Employees token={token} onLogout={logout} /> : <Navigate to="/login" replace />
                    } />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    )
}