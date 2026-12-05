import { useCallback, useEffect, useState } from "react"
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { api, SESSION_EXPIRED } from "./api"
import Employees from "./views/Employees"
import Signup from "./views/Signup"
import EmployeeDetails from "./views/EmployeeDetails"

const queryClient = new QueryClient()

function Login({ onLogin }) {
    const [identifier, setIdentifier] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError("")

        const usernameOrEmail = identifier.trim()
        const isEmail = usernameOrEmail.includes("@")

        if (!usernameOrEmail || !password) {
            setError("Enter your username or email and password.")
            return
        }

        if (
            isEmail &&
            (usernameOrEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usernameOrEmail))
        ) {
            setError("Enter a valid email address.")
            return
        }

        if (!isEmail && !/^[a-zA-Z0-9_]{3,30}$/.test(usernameOrEmail)) {
            setError("Enter a username with 3–30 letters, numbers, or underscores.")
            return
        }

        if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
            setError("Your password must be at least 8 characters and no more than 72 bytes.")
            return
        }

        setSubmitting(true)

        try {
            const credentials = isEmail
                ? { email: usernameOrEmail, password }
                : { username: usernameOrEmail, password }

            const { data } = await api.post("/user/login", credentials)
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

            <form onSubmit={handleSubmit} noValidate>
                <p>
                    <label>
                        Username or email{" "}
                        <input
                            name="identifier"
                            type="text"
                            autoComplete="username"
                            value={identifier}
                            onChange={event => setIdentifier(event.target.value)}
                            required
                        />
                    </label>
                </p>
                <p>
                    <label>
                        Password{" "}
                        <input
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            required
                        />
                    </label>
                </p>
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={submitting}>
                    {submitting ? "Signing in…" : "Sign in"}
                </button>
            </form>

            <p><Link to="/signup">Create an account</Link></p>
        </main>
    )
}

export default function App() {
    const [token, setToken] = useState(() => localStorage.getItem("token"))

    function login(newToken) {
        localStorage.setItem("token", newToken)
        setToken(newToken)
    }

    const logout = useCallback(() => {
        localStorage.removeItem("token")
        queryClient.clear()
        setToken(null)
    }, [])

    useEffect(() => {
        window.addEventListener(SESSION_EXPIRED, logout)
        return () => window.removeEventListener(SESSION_EXPIRED, logout)
    }, [logout])

    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
    <nav className="app-nav" aria-label="Main navigation">
        {token ? (
            <>
                <Link to="/employees">Employees</Link>
                <Link to="/employees/add">Add employee</Link>
                <button type="button" onClick={logout}>Sign out</button>
            </>
        ) : (
            <>
                <Link to="/login">Sign in</Link>
                <Link to="/signup">Create account</Link>
            </>
        )}
    </nav>

    <Routes>
                    <Route path="/signup" element={
                        token ? <Navigate to="/employees" replace /> : <Signup />
                    } />
                    <Route path="/login" element={
                        token ? <Navigate to="/employees" replace /> : <Login onLogin={login} />
                    } />
                    <Route path="/" element={
                        <Navigate to={token ? "/employees" : "/login"} replace />
                    } />
                    <Route path="/employees" element={
                        token
                            ? <Employees token={token} />
                            : <Navigate to="/login" replace />
                    } />
                    <Route path="/employees/add" element={
                        token
                            ? <Employees key="add-employee" token={token} startAdding />
                            : <Navigate to="/login" replace />
                    } />
                    <Route path="/employees/:id/edit" element={
                        token
                            ? <Employees key="edit-employee" token={token} editing />
                            : <Navigate to="/login" replace />
                    } />
                    <Route path="/employees/:id" element={
                        token
                            ? <EmployeeDetails token={token} />
                            : <Navigate to="/login" replace />
                    } />
                    <Route path="*" element={
                        <main>
                            <h1>Page not found</h1>
                            <Link to={token ? "/employees" : "/login"}>Go back</Link>
                        </main>
                    } />
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    )
}