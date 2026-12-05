import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { api } from "../api"

export default function Signup() {
    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError("")

        const cleanUsername = username.trim()
        const cleanEmail = email.trim()

        if (!cleanUsername || !cleanEmail || !password) {
            setError("Enter a username, email, and password.")
            return
        }

        if (!/^[a-zA-Z0-9_]{3,30}$/.test(cleanUsername)) {
            setError("Use 3–30 letters, numbers, or underscores for your username.")
            return
        }

        if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            setError("Enter a valid email address.")
            return
        }

        if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
            setError("Your password must be at least 8 characters and no more than 72 bytes.")
            return
        }

        setSubmitting(true)

        try {
            await api.post("/user/signup", {
                username: cleanUsername,
                email: cleanEmail,
                password
            })
            navigate("/login", { replace: true })
        } catch (err) {
            setError(err.response?.data?.message || "Could not create the account.")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <main>
            <h1>Create account</h1>

            <form onSubmit={handleSubmit} noValidate>
                <p>
                    <label>
                        Username{" "}
                        <input
                            name="username"
                            autoComplete="username"
                            value={username}
                            onChange={event => setUsername(event.target.value)}
                            required
                        />
                    </label>
                </p>
                <p>
                    <label>
                        Email{" "}
                        <input
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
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
                            autoComplete="new-password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            required
                        />
                    </label>
                </p>

                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={submitting}>
                    {submitting ? "Creating account…" : "Create account"}
                </button>
            </form>

            <p><Link to="/login">Back to sign in</Link></p>
        </main>
    )
}