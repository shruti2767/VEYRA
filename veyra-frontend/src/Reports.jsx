
import { useEffect, useState } from "react";
import "./Reports.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}`;

function Reports({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [applications, setApplications] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    async function loadReports() {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      try {
        const [dashboardRes, applicationsRes, reportsRes] =
          await Promise.all([
            fetch(`${API_URL}/api/dashboard`, { headers }),
            fetch(`${API_URL}/api/applications`, { headers }),
            fetch(`${API_URL}/api/reports/my`, { headers }),
          ]);

        if (!dashboardRes.ok) {
          throw new Error("Unable to load dashboard statistics.");
        }

        if (!applicationsRes.ok) {
          throw new Error("Unable to load job applications.");
        }

        if (!reportsRes.ok) {
          throw new Error("Unable to load career readiness reports.");
        }

        const dashboardData = await dashboardRes.json();
        const applicationData = await applicationsRes.json();
        const reportData = await reportsRes.json();

        setDashboard(dashboardData);
        setApplications(Array.isArray(applicationData) ? applicationData : []);
        setReports(Array.isArray(reportData) ? reportData : []);
      } catch (err) {
        setError(err.message || "Unable to load reports.");
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, [token]);

  const countStatus = (status) =>
    applications.filter(
      (app) =>
        (app.status || "").toLowerCase() === status.toLowerCase()
    ).length;

  const averageMatch =
    reports.length > 0
      ? (
          reports.reduce(
            (total, report) =>
              total + Number(report.matchPercentage || 0),
            0
          ) / reports.length
        ).toFixed(1)
      : "0";

  if (loading) {
    return (
      <div className="reports-page">
        <p className="reports-empty">Loading your reports...</p>
      </div>
    );
  }

  return (
    <section className="reports-page">
      <div className="reports-intro">
        <p>
          Your career progress, job application activity and
          readiness assessment history in one place.
        </p>
      </div>

      {error && (
        <div className="reports-error">
          {error}
        </div>
      )}

      {!error && (
        <>
          <div className="reports-stats">
            <div className="report-stat">
              <span>Total Applications</span>
              <strong>{dashboard?.totalApplications ?? applications.length}</strong>
            </div>

            <div className="report-stat">
              <span>Readiness Reports</span>
              <strong>{dashboard?.totalReadinessReports ?? reports.length}</strong>
            </div>

            <div className="report-stat">
              <span>Interviews</span>
              <strong>{countStatus("Interview")}</strong>
            </div>

            <div className="report-stat">
              <span>Selected</span>
              <strong>{countStatus("Selected")}</strong>
            </div>

            <div className="report-stat">
              <span>Average Skill Match</span>
              <strong>{averageMatch}%</strong>
            </div>
          </div>

          <div className="reports-grid">
            <div className="report-card">
              <h2>Application Overview</h2>

              {applications.length === 0 ? (
                <p className="reports-empty">
                  No job application data available yet.
                </p>
              ) : (
                <div className="report-status-list">
                  {[
                    "Applied",
                    "Interview",
                    "Selected",
                    "Rejected",
                    "On Hold",
                  ].map((status) => {
                    const count = countStatus(status);
                    const percentage =
                      applications.length > 0
                        ? (count / applications.length) * 100
                        : 0;

                    return (
                      <div className="report-status-item" key={status}>
                        <div className="report-status-heading">
                          <span>{status}</span>
                          <strong>{count}</strong>
                        </div>

                        <div className="report-progress-track">
                          <div
                            className="report-progress-fill"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="report-card">
              <h2>Career Readiness Summary</h2>

              <div className="readiness-summary">
                <strong>{averageMatch}%</strong>
                <span>Average skill match</span>
                <p>
                  Based on {reports.length} saved career readiness
                  {reports.length === 1 ? " assessment" : " assessments"}.
                </p>
              </div>

              <div className="readiness-details">
                <div>
                  <span>Total assessments</span>
                  <strong>{reports.length}</strong>
                </div>

                <div>
                  <span>Latest assessment</span>
                  <strong>
                    {reports.length > 0 && reports[0].analyzedAt
                      ? new Date(reports[0].analyzedAt).toLocaleDateString()
                      : "Not available"}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="report-card report-history-card">
            <h2>Career Readiness History</h2>

            {reports.length === 0 ? (
              <p className="reports-empty">
                No saved readiness reports found. Complete a Career
                Readiness assessment to see your history here.
              </p>
            ) : (
              <div className="report-table-wrapper">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Target Role</th>
                      <th>Skill Match</th>
                      <th>Matched Skills</th>
                      <th>Missing Skills</th>
                      <th>Analyzed On</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id}>
                        <td>{report.roleTitle || "Not specified"}</td>
                        <td>
                          <span className="report-score">
                            {Number(report.matchPercentage || 0)}%
                          </span>
                        </td>
                        <td>{report.matchedSkills || "—"}</td>
                        <td>{report.missingSkills || "—"}</td>
                        <td>
                          {report.analyzedAt
                            ? new Date(report.analyzedAt).toLocaleDateString()
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="report-card report-recent-card">
            <h2>Recent Job Applications</h2>

            {applications.length === 0 ? (
              <p className="reports-empty">
                No applications recorded yet.
              </p>
            ) : (
              <div className="report-table-wrapper">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Position</th>
                      <th>Status</th>
                      <th>Applied Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {[...applications]
                      .sort((a, b) =>
                        (b.appliedDate || "").localeCompare(
                          a.appliedDate || ""
                        )
                      )
                      .slice(0, 10)
                      .map((app) => (
                        <tr key={app.id}>
                          <td>{app.companyName || "—"}</td>
                          <td>{app.jobTitle || "—"}</td>
                          <td>
                            <span className="report-score">
                              {app.status || "Unspecified"}
                            </span>
                          </td>
                          <td>{app.appliedDate || "—"}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default Reports;
