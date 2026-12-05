import { Link, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { api } from "../api"
import ProfilePicture from "./ProfilePicture"

const salaryFormat = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD"
})

const dateFormat = new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeZone: "UTC"
})

export default function EmployeeDetails({ token }) {
    const { id } = useParams()

    const employeeQuery = useQuery({
        queryKey: ["employee", id],
        queryFn: async ({ signal }) => {
            const { data } = await api.get(`/emp/employees/${id}`, { signal })
            return data
        },
        retry: false
    })

    const employee = employeeQuery.data

    return (
        <main>
            <Link to="/employees">Back to employees</Link>
            <h1>Employee details</h1>

            {employeeQuery.isPending && <p role="status">Loading employee…</p>}

            {employeeQuery.isError && (
                <p role="alert">
                    {employeeQuery.error.response?.data?.message || "Could not load the employee."}
                </p>
            )}

            {employee && (
                <>
                    <h2>{employee.first_name} {employee.last_name}</h2>

                    <dl>
                        <dt>Email</dt>
                        <dd>{employee.email}</dd>
                        <dt>Position</dt>
                        <dd>{employee.position}</dd>
                        <dt>Department</dt>
                        <dd>{employee.department}</dd>
                        <dt>Salary</dt>
                        <dd>{salaryFormat.format(employee.salary)}</dd>
                        <dt>Date of joining</dt>
                        <dd>{dateFormat.format(new Date(employee.date_of_joining))}</dd>
                    </dl>

                    <ProfilePicture employeeId={id} token={token} />
                    <Link to={`/employees/${id}/edit`}>Edit employee</Link>
                </>
            )}
        </main>
    )
}