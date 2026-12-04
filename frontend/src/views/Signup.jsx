import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { api } from "../api"

export default function Signup() {
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const navigate = useNavigate()

    async function handleSubmit(event) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)

        setError("")
        setSubmitting(true)

        try {
            await api.post("/user/signup", {
                username: form.get("username").trim(),
                email: form.get("email").trim(),
                password: form.get("password")
            })
            navigate("/login", { replace: true })
        } catch (err) {
            setError(err.response?.data?.message || "Could not create the account.")
            setSubmitting(false)
        }
    }

    return (
        <main>
            <h1>Create account</h1>

            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        Username{" "}
                        <input name="username" autoComplete="username" required />
                    </label>
                </p>
                <p>
                    <label>
                        Email{" "}
                        <input name="email" type="email" autoComplete="email" required />
                    </label>
                </p>
                <p>
                    <label>
                        Password{" "}
                        <input
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            minLength={8}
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