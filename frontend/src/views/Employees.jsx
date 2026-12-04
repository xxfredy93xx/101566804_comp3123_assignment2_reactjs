import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"
import ProfilePicture from "./ProfilePicture"

const fields = [
    { name: "first_name", label: "First name", type: "text" },
    { name: "last_name", label: "Last name", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "position", label: "Position", type: "text" },
    { name: "department", label: "Department", type: "text" },
    { name: "salary", label: "Salary", type: "number", min: 0.01, step: 0.01 },
    { name: "date_of_joining", label: "Date of joining", type: "date" }
]

export default function Employees({ token, onLogout }) {
    const [filters, setFilters] = useState(null)
    const [editor, setEditor] = useState(null)
    const [pictureEmployeeId, setPictureEmployeeId] = useState(null)
    const queryClient = useQueryClient()
    const headers = { Authorization: `Bearer ${token}` }

    const employeeQuery = useQuery({
        queryKey: ["employees", filters],
        queryFn: async ({ signal }) => {
            const path = filters ? "/emp/employees/search" : "/emp/employees"
            const { data } = await api.get(path, {
                params: filters ?? undefined,
                headers,
                signal
            })
            return data
        },
        retry: false
    })

    const employeeMutation = useMutation({
        mutationFn: (request) => api.request({ ...request, headers }),
        onSuccess: () => {
            setEditor(null)
            return queryClient.invalidateQueries({ queryKey: ["employees"] })
        }
    })

    function search(event) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const term = form.get("term").trim()
        setFilters(term ? { [form.get("field")]: term } : null)
    }

    function openEditor(employee) {
        employeeMutation.reset()
        setEditor(employee)
    }

    function saveEmployee(event) {
        event.preventDefault()

        const data = Object.fromEntries(new FormData(event.currentTarget))
        data.salary = Number(data.salary)

        if (editor._id) {
            employeeMutation.mutate({
                method: "put",
                url: `/emp/employees/${editor._id}`,
                data
            })
        } else {
            employeeMutation.mutate({
                method: "post",
                url: "/emp/employees",
                data
            })
        }
    }

    function deleteEmployee(employee) {
        const name = `${employee.first_name} ${employee.last_name}`
        if (!window.confirm(`Delete ${name}?`)) return

        employeeMutation.mutate({
            method: "delete",
            url: "/emp/employees",
            params: { eid: employee._id }
        })
    }

    const employees = employeeQuery.data
    const error = employeeMutation.error || employeeQuery.error
    const sessionExpired = error?.response?.status === 401
    const busy = employeeMutation.isPending

    return (
        <main>
            <h1>Employees</h1>
            <button onClick={onLogout}>
                {sessionExpired ? "Sign in again" : "Sign out"}
            </button>{" "}
            <button
                onClick={() => openEditor({})}
                disabled={busy || sessionExpired || editor !== null}
            >
                Add employee
            </button>

            <form onSubmit={search} onReset={() => setFilters(null)}>
                <label>
                    Search by{" "}
                    <select name="field">
                        <option value="department">Department</option>
                        <option value="position">Position</option>
                    </select>
                </label>{" "}
                <label>
                    Search term <input name="term" maxLength={100} />
                </label>{" "}
                <button type="submit">Search</button>{" "}
                <button type="reset">Clear</button>
            </form>

            {error && (
                <p role="alert">
                    {sessionExpired
                        ? "Your session expired. Please sign in again."
                        : error.response?.data?.message || "The employee request failed."}
                </p>
            )}

            {editor && (
                <form onSubmit={saveEmployee}>
                    <h2>{editor._id ? "Edit employee" : "Add employee"}</h2>
                    {fields.map(({ name, label, ...inputProps }) => (
                        <p key={name}>
                            <label>
                                {label}{" "}
                                <input
                                    {...inputProps}
                                    name={name}
                                    defaultValue={
                                        name === "date_of_joining"
                                            ? editor[name]?.slice(0, 10) ?? ""
                                            : editor[name] ?? ""
                                    }
                                    required
                                />
                            </label>
                        </p>
                    ))}
                    <button type="submit" disabled={busy || sessionExpired}>
                        {busy ? "Saving…" : "Save"}
                    </button>{" "}
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => openEditor(null)}
                    >
                        Cancel
                    </button>
                </form>
            )}

            {employeeQuery.isPending && <p role="status">Loading employees…</p>}
            {employees?.length === 0 && (
                <p>{filters ? "No employees match your search." : "No employees yet."}</p>
            )}
            {employees?.length > 0 && (
                <ul>
                    {employees.map(employee => (
                        <li key={employee._id}>
                            {employee.first_name} {employee.last_name} · {employee.department}{" "}
                            <button
                                onClick={() => openEditor(employee)}
                                disabled={busy || sessionExpired || editor !== null}
                            >
                                Edit
                            </button>{" "}
                            <button
                                onClick={() => deleteEmployee(employee)}
                                disabled={busy || sessionExpired || editor !== null}
                            >
                                Delete
                            </button>

                            {" "}
<button
    type="button"
    aria-expanded={pictureEmployeeId === employee._id}
    onClick={() => setPictureEmployeeId(
        pictureEmployeeId === employee._id ? null : employee._id
    )}
>
    {pictureEmployeeId === employee._id ? "Close picture" : "Profile picture"}
</button>
{pictureEmployeeId === employee._id && (
    <ProfilePicture employeeId={employee._id} token={token} />
)}

                        </li>
                    ))}
                </ul>
            )}
        </main>
    )
}