import { useEffect, useState } from "react";
import "./JobApplications.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/applications`;
function JobApplications({ token }) {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        companyName: "",
        jobTitle: "",
        jobUrl: "",
        status: "Applied",
        appliedDate: new Date().toISOString().split("T")[0],
        notes: ""
    };

    const [form, setForm] = useState(emptyForm);

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    const loadApplications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(API_URL, { headers });

            if (!response.ok) {
                throw new Error("Unable to load applications.");
            }

            setApplications(await response.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) loadApplications();
    }, [token]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const url = editingId
                ? `${API_URL}/${editingId}`
                : API_URL;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers,
                body: JSON.stringify(form)
            });

            if (!response.ok) {
                throw new Error("Unable to save application.");
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadApplications();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEdit = (application) => {
        setEditingId(application.id);

        setForm({
            companyName: application.companyName || "",
            jobTitle: application.jobTitle || "",
            jobUrl: application.jobUrl || "",
            status: application.status || "Applied",
            appliedDate: application.appliedDate || "",
            notes: application.notes || ""
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this job application?")) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers
            });

            if (!response.ok) {
                throw new Error("Unable to delete application.");
            }

            await loadApplications();
        } catch (err) {
            setError(err.message);
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const counts = {
        total: applications.length,
        applied: applications.filter(a => a.status === "Applied").length,
        interview: applications.filter(a => a.status === "Interview").length,
        selected: applications.filter(a => a.status === "Selected").length,
        rejected: applications.filter(a => a.status === "Rejected").length
    };

    return (
        <div className="applications-page">
            <div className="applications-header">
                <div>

                    <p>Track and manage your career opportunities.</p>
                </div>
            </div>

            <div className="application-stats">
                <div className="application-stat">
                    <span>Total Applications</span>
                    <strong>{counts.total}</strong>
                </div>

                <div className="application-stat">
                    <span>Applied</span>
                    <strong>{counts.applied}</strong>
                </div>

                <div className="application-stat">
                    <span>Interviews</span>
                    <strong>{counts.interview}</strong>
                </div>

                <div className="application-stat">
                    <span>Selected</span>
                    <strong>{counts.selected}</strong>
                </div>

                <div className="application-stat">
                    <span>Rejected</span>
                    <strong>{counts.rejected}</strong>
                </div>
            </div>

            <div className="application-form-card">
                <h2>
                    {editingId ? "Edit Application" : "Add New Application"}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="application-form-grid">
                        <input
                            name="companyName"
                            placeholder="Company Name"
                            value={form.companyName}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="jobTitle"
                            placeholder="Job Title"
                            value={form.jobTitle}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="jobUrl"
                            placeholder="Job URL"
                            type="url"
                            value={form.jobUrl}
                            onChange={handleChange}
                        />

                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="Applied">Applied</option>
                            <option value="Interview">Interview</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                            <option value="On Hold">On Hold</option>
                        </select>

                        <input
                            type="date"
                            name="appliedDate"
                            value={form.appliedDate}
                            onChange={handleChange}
                        />
                    </div>

                    <textarea
                        name="notes"
                        placeholder="Notes"
                        value={form.notes}
                        onChange={handleChange}
                        rows="3"
                    />

                    <div className="application-form-actions">
                        <button type="submit">
                            {editingId ? "Update Application" : "Add Application"}
                        </button>

                        {editingId && (
                            <button type="button" onClick={cancelEdit}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="applications-list-card">
                <h2>Your Applications</h2>

                {error && (
                    <p className="application-error">{error}</p>
                )}

                {loading ? (
                    <p>Loading applications...</p>
                ) : applications.length === 0 ? (
                    <p className="application-empty">
                        No applications yet. Add your first application above.
                    </p>
                ) : (
                    <div className="applications-table-wrapper">
                        <table className="applications-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Job Title</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Notes</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {applications.map(application => (
                                    <tr key={application.id}>
                                        <td>{application.companyName}</td>
                                        <td>{application.jobTitle}</td>
                                        <td>{application.appliedDate}</td>

                                        <td>
                                            <span className={`application-status ${application.status?.toLowerCase().replace(/\s+/g, "-")}`}>
                                                {application.status}
                                            </span>
                                        </td>

                                        <td>{application.notes || "—"}</td>

                                        <td className="application-actions">
                                            <button onClick={() => handleEdit(application)}>
                                                Edit
                                            </button>

                                            <button
                                                className="delete-application"
                                                onClick={() => handleDelete(application.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default JobApplications;