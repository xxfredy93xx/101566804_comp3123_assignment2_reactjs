import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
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

export default function Employees({
    token,
    startAdding = false,
    editing = false
}) {
    const navigate = useNavigate()
    const { id } = useParams()
    const queryClient = useQueryClient()
    const [filters, setFilters] = useState(null)
    const [pictureEmployeeId, setPictureEmployeeId] = useState(null)

    const formRoute = startAdding || editing
    const headers = { Authorization: `Bearer ${token}` }

    const employeeQuery = useQuery({
        queryKey: ["employees", filters],
        enabled: !formRoute,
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

    const editQuery = useQuery({
        queryKey: ["employee", id],
        enabled: editing,
        queryFn: async ({ signal }) => {
            const { data } = await api.get(`/emp/employees/${id}`, {
                headers,
                signal
            })
            return data
        },
        retry: false
    })

    const employeeMutation = useMutation({
        mutationFn: (request) => api.request({ ...request, headers }),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["employees"] })

            if (editing) {
                await queryClient.invalidateQueries({ queryKey: ["employee", id] })
            }

            if (formRoute) {
                navigate("/employees", { replace: true })
            }
        }
    })

    function search(event) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const term = form.get("term").trim()
        setFilters(term ? { [form.get("field")]: term } : null)
    }

    function saveEmployee(event) {
        event.preventDefault()

        const data = Object.fromEntries(new FormData(event.currentTarget))
        data.salary = Number(data.salary)

        employeeMutation.mutate({
            method: editing ? "put" : "post",
            url: editing ? `/emp/employees/${id}` : "/emp/employees",
            data
        })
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

    const busy = employeeMutation.isPending
    const error = employeeMutation.error || (formRoute ? editQuery.error : employeeQuery.error)
    const sessionExpired = error?.response?.status === 401
    const errorMessage = sessionExpired
        ? "Your session expired. Please sign in again."
        : error?.response?.data?.message || "The employee request failed."

    if (formRoute) {
        const editor = startAdding ? {} : editQuery.data

        return (
            <main>
                <h1>{editing ? "Edit employee" : "Add employee"}</h1>

                {editing && editQuery.isPending && (
                    <p role="status">Loading employee…</p>
                )}
                {error && <p role="alert">{errorMessage}</p>}

                {editor && (
                    <form key={id ?? "add"} onSubmit={saveEmployee}>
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
                        </button>
                    </form>
                )}

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => navigate("/employees", { replace: true })}
                >
                    Cancel
                </button>
            </main>
        )
    }

    const employees = employeeQuery.data

    return (
        <main>
            <h1>Employees</h1>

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

            {error && <p role="alert">{errorMessage}</p>}
            {employeeQuery.isPending && <p role="status">Loading employees…</p>}
            {employees?.length === 0 && (
                <p>{filters ? "No employees match your search." : "No employees yet."}</p>
            )}

                       {employees?.length > 0 && (
                <div style={{ overflowX: "auto" }}>
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">Picture</th>
                                <th scope="col">Name</th>
                                <th scope="col">Position</th>
                                <th scope="col">Department</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.map(employee => (
                                <tr key={employee._id}>
                                    <td>
                                        <ProfilePicture
                                            employeeId={employee._id}
                                            token={token}
                                            thumbnail
                                        />
                                    </td>
                                    <th scope="row">
                                        <Link to={`/employees/${employee._id}`}>
                                            {employee.first_name} {employee.last_name}
                                        </Link>
                                    </th>
                                    <td>{employee.position}</td>
                                    <td>{employee.department}</td>
                                    <td>
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/employees/${employee._id}/edit`)}
                                            disabled={busy || sessionExpired}
                                        >
                                            Edit
                                        </button>{" "}
                                        <button
                                            type="button"
                                            onClick={() => deleteEmployee(employee)}
                                            disabled={busy || sessionExpired}
                                        >
                                            Delete
                                        </button>{" "}
                                        <button
                                            type="button"
                                            aria-expanded={pictureEmployeeId === employee._id}
                                            onClick={() => setPictureEmployeeId(
                                                pictureEmployeeId === employee._id
                                                    ? null
                                                    : employee._id
                                            )}
                                        >
                                            {pictureEmployeeId === employee._id
                                                ? "Close picture"
                                                : "Profile picture"}
                                        </button>
                                        {pictureEmployeeId === employee._id && (
                                            <ProfilePicture
                                                employeeId={employee._id}
                                                token={token}
                                            />
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    )
}