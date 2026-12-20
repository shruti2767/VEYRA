
import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./LearningRoadmap.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}`;

function LearningRoadmap({ token }) {
  const authToken = token || localStorage.getItem("veyraToken");

  const [jobRole, setJobRole] = useState(
    () => localStorage.getItem("veyraSelectedJobRole") || "Java Developer"
  );

  const [roadmapData, setRoadmapData] = useState(null);
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingSkill, setSavingSkill] = useState("");

  // Load roadmap and saved progress for the selected role.
  const loadRoadmap = useCallback(async (role) => {
    if (!role) return;

    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      };

      const encodedRole = encodeURIComponent(role);

      const [roadmapResponse, progressResponse] = await Promise.all([
        fetch(`${API_URL}/api/roadmap?jobRole=${encodedRole}`, {
          method: "GET",
          headers,
        }),
        fetch(`${API_URL}/api/roadmap/progress?jobRole=${encodedRole}`, {
          method: "GET",
          headers,
        }),
      ]);

      if (!roadmapResponse.ok) {
        throw new Error("Unable to load the learning roadmap.");
      }

      if (!progressResponse.ok) {
        throw new Error("Unable to load saved roadmap progress.");
      }

      const roadmapResult = await roadmapResponse.json();
      const progressResult = await progressResponse.json();

      const savedProgress = Array.isArray(progressResult)
        ? progressResult
        : [];

      // Merge saved progress with the generated roadmap.
      const savedProgressMap = new Map(
        savedProgress.map((item) => [
          item.skill?.trim().toLowerCase(),
          item.status,
        ])
      );

      const updatedRoadmap = (roadmapResult.roadmap || []).map((item) => ({
        ...item,
        status:
          savedProgressMap.get(item.skill?.trim().toLowerCase()) ||
          "NOT_STARTED",
      }));

      setRoadmapData({
        ...roadmapResult,
        roadmap: updatedRoadmap,
      });

      setProgressData(savedProgress);
    } catch (err) {
      setError(err.message || "Something went wrong while loading the roadmap.");
      setRoadmapData(null);
      setProgressData([]);
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Listen for job-role changes from Skill Gap Analysis.
  useEffect(() => {
    const handleRoleChange = () => {
      const selectedRole =
        localStorage.getItem("veyraSelectedJobRole") || "Java Developer";

      setJobRole(selectedRole);
    };

    window.addEventListener("veyra-job-role-changed", handleRoleChange);

    // Also check the stored role when this component opens.
    handleRoleChange();

    return () => {
      window.removeEventListener("veyra-job-role-changed", handleRoleChange);
    };
  }, []);

  // Reload data whenever the selected role changes.
  useEffect(() => {
    loadRoadmap(jobRole);
  }, [jobRole, loadRoadmap]);

  const roadmapSteps = roadmapData?.roadmap || [];

  const completedCount = useMemo(
    () =>
      roadmapSteps.filter((item) => item.status === "COMPLETED").length,
    [roadmapSteps]
  );

  const totalSteps = roadmapSteps.length;

  const remainingCount = totalSteps - completedCount;

  const learningProgress =
    totalSteps > 0
      ? Math.round((completedCount / totalSteps) * 100)
      : 0;

  const profileSkillMatch = Number(
    roadmapData?.completionPercentage || 0
  );

  // Save a progress change to the backend.
  const updateSkillStatus = async (skill, currentStatus) => {
    const newStatus =
      currentStatus === "COMPLETED" ? "NOT_STARTED" : "COMPLETED";

    setSavingSkill(skill);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/roadmap/progress`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobRole,
          skill,
          status: newStatus,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save roadmap progress.");
      }

      // Update the screen only after the backend confirms the save.
      setRoadmapData((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          roadmap: previous.roadmap.map((item) =>
            item.skill === skill
              ? { ...item, status: newStatus }
              : item
          ),
        };
      });

      setProgressData((previous) => {
        const existing = previous.filter(
          (item) =>
            item.skill?.trim().toLowerCase() !== skill.trim().toLowerCase()
        );

        return [...existing, { skill, status: newStatus }];
      });
    } catch (err) {
      setError(err.message || "Unable to save your progress.");
    } finally {
      setSavingSkill("");
    }
  };

  const handleRefresh = () => {
    loadRoadmap(jobRole);
  };

  if (loading) {
    return (
      <div className="lr-page">
        <div className="lr-loading">Loading your learning roadmap...</div>
      </div>
    );
  }

  return (
    <div className="lr-page">
      <div className="lr-header">
        <div>
          <h1>Learning Roadmap</h1>
          <p>Your personalized learning path for {jobRole}</p>
        </div>

        <button
          type="button"
          className="lr-refresh-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {error && <div className="lr-error">{error}</div>}

      {roadmapData && (
        <>
          <div className="lr-stats-grid">
            <div className="lr-stat-card">
              <span>Total Steps</span>
              <h2>{totalSteps}</h2>
            </div>

            <div className="lr-stat-card">
              <span>Completed</span>
              <h2>{completedCount}</h2>
            </div>

            <div className="lr-stat-card">
              <span>Remaining</span>
              <h2>{remainingCount}</h2>
            </div>

            <div className="lr-stat-card">
              <span>Learning Progress</span>
              <h2>{learningProgress}%</h2>
            </div>
          </div>

          <section className="lr-progress-section">
            <h2>Your Learning Progress</h2>

            <div className="lr-progress-info">
              <span>
                {completedCount} of {totalSteps} steps completed
              </span>
              <strong>{learningProgress}%</strong>
            </div>

            <div className="lr-progress-track">
              <div
                className="lr-progress-fill"
                style={{ width: `${learningProgress}%` }}
              />
            </div>

            <div className="lr-profile-match">
              <h3>Profile Skill Match</h3>
              <strong>{profileSkillMatch}%</strong>
              <p>
                Based on skills currently saved in your profile. This is
                different from your learning progress.
              </p>
            </div>
          </section>

          <section className="lr-steps-section">
            <h2>Your Learning Steps</h2>

            {roadmapSteps.length === 0 ? (
              <p>No learning steps are available for this role.</p>
            ) : (
              roadmapSteps.map((item) => {
                const completed = item.status === "COMPLETED";
                const isSaving = savingSkill === item.skill;

                return (
                  <div
                    className={`lr-step-card ${
                      completed ? "completed" : ""
                    }`}
                    key={`${jobRole}-${item.skill}`}
                  >
                    <div className="lr-step-number">
                      {completed ? "✓" : item.step}
                    </div>

                    <div className="lr-step-content">
                      <div className="lr-step-heading">
                        <h3>{item.skill}</h3>
                        <span
                          className={`lr-status ${
                            completed ? "completed" : "not-started"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <p>{item.action}</p>

                      <span className="lr-priority">
                        Priority: {item.priority}
                      </span>

                      <button
                        type="button"
                        className="lr-status-btn"
                        onClick={() =>
                          updateSkillStatus(item.skill, item.status)
                        }
                        disabled={Boolean(savingSkill)}
                      >
                        {isSaving
                          ? "Saving..."
                          : completed
                          ? "Mark as Not Started"
                          : "Mark as Completed"}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </>
      )}

      <footer className="lr-footer">
        <strong>VEYRA.</strong> Career Intelligence & Job Readiness Platform
      </footer>
    </div>
  );
}

export default LearningRoadmap;
