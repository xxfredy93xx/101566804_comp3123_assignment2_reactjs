import { useEffect, useRef } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"

export default function ProfilePicture({ employeeId, token, thumbnail = false }) {
    const queryClient = useQueryClient()
    const imageRef = useRef(null)
    const fileRef = useRef(null)
    const queryKey = ["employee-picture", employeeId]
    const url = `/emp/employees/${employeeId}/profile-picture`
    const headers = { Authorization: `Bearer ${token}` }

    const picture = useQuery({
        queryKey,
        queryFn: async ({ signal }) => {
            try {
                const { data } = await api.get(url, {
                    headers,
                    responseType: "blob",
                    signal
                })
                return data
            } catch (error) {
                if (error.response?.status === 404) return null
                throw error
            }
        },
        retry: false
    })

    useEffect(() => {
        if (!picture.data || !imageRef.current) return

        const objectUrl = URL.createObjectURL(picture.data)
        imageRef.current.src = objectUrl

        return () => URL.revokeObjectURL(objectUrl)
    }, [picture.data])

    const upload = useMutation({
        mutationFn: (file) => {
            const body = new FormData()
            body.append("profilePicture", file)
            return api.put(url, body, { headers })
        },
        onSuccess: () => {
            if (fileRef.current) fileRef.current.value = ""
            return queryClient.invalidateQueries({ queryKey })
        }
    })

    function uploadPicture(event) {
        event.preventDefault()
        const file = fileRef.current?.files[0]
        if (file) upload.mutate(file)
    }

    const sessionExpired = [picture.error, upload.error].some(
        error => error?.response?.status === 401
    )

    if (thumbnail) {
    if (picture.isPending) return <span>Loading…</span>
    if (picture.isError) return <span>Picture unavailable</span>
    if (!picture.data) return <span>No picture</span>

    return (
        <img
            ref={imageRef}
            alt="Employee profile"
            width="40"
            height="40"
            style={{ objectFit: "cover", borderRadius: "50%" }}
        />
    )
}

    return (
        <section aria-label="Employee profile picture">
            {picture.isPending && <p role="status">Loading picture…</p>}
            {picture.data === null && <p>No profile picture yet.</p>}
            {picture.data && (
                <img ref={imageRef} alt="Employee profile" width="120" />
            )}

            {sessionExpired ? (
                <p role="alert">Your session expired. Sign in again to manage the picture.</p>
            ) : (
                <>
                    {picture.isError && <p role="alert">Could not load the picture.</p>}
                    {upload.isError && (
                        <p role="alert">
                            {upload.error.response?.data?.message || "Could not upload the picture."}
                        </p>
                    )}
                    <form onSubmit={uploadPicture}>
                        <label>
                            Profile picture{" "}
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/png,image/jpeg"
                                required
                            />
                        </label>{" "}
                        <button type="submit" disabled={upload.isPending}>
                            {upload.isPending ? "Uploading…" : "Upload"}
                        </button>
                    </form>
                    {upload.isSuccess && <p role="status">Picture saved.</p>}
                </>
            )}
        </section>
    )
}