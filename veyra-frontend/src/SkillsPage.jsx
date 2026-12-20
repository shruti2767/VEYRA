import { useEffect, useMemo, useState } from "react";
import "./SkillsPage.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/skills`;
const CATEGORIES = [
  "Programming",
  "Frontend",
  "Backend",
  "Database",
  "Cloud & DevOps",
  "Tools",
  "Soft Skills",
];

const PROFICIENCY_LEVELS = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

const INITIAL_FORM = {
  skillName: "",
  category: "Programming",
  proficiency: "Intermediate",
};

function SkillsPage({ token }) {
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState("All");
  const [proficiencyFilter, setProficiencyFilter] =
    useState("All");

  /* =====================================================
     ERROR HANDLING
     ===================================================== */

  const getServerError = (status, message) => {
    if (message) {
      return message;
    }

    switch (status) {
      case 400:
        return "The submitted skill information is invalid.";

      case 401:
        return "Your session has expired. Please log in again.";

      case 403:
        return "You are not allowed to perform this action.";

      case 404:
        return "The requested skill was not found.";

      case 409:
        return "This skill has already been added.";

      case 500:
        return "The server encountered an error. Please try again.";

      default:
        return `Request failed (${status}). Please try again.`;
    }
  };

  /* =====================================================
     COMMON API REQUEST
     ===================================================== */

  const request = async (url, options = {}) => {
    if (!token) {
      throw new Error(
        "You are not logged in. Please log in to continue."
      );
    }

    let response;

    try {
      response = await fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(options.body
            ? {
                "Content-Type": "application/json",
              }
            : {}),
          ...(options.headers || {}),
        },
      });
    } catch {
      throw new Error(
        "Unable to connect to the VEYRA server. Please make sure the Spring Boot backend is running."
      );
    }

    const contentType =
      response.headers.get("content-type") || "";

    let data = null;
    let text = "";

    try {
      if (response.status !== 204) {
        if (contentType.includes("application/json")) {
          data = await response.json();
        } else {
          text = await response.text();
        }
      }
    } catch {
      data = null;
    }

    if (!response.ok) {
      let message = "";

      if (data && typeof data === "object") {
        message =
          data.message ||
          data.detail ||
          data.error ||
          "";
      } else if (text) {
        message = text;
      }

      throw new Error(
        getServerError(response.status, message)
      );
    }

    return data;
  };

  /* =====================================================
     LOAD SKILLS
     ===================================================== */

  const loadSkills = async () => {
    if (!token) {
      setSkills([]);
      setLoading(false);
      setError(
        "Please log in to view your skills."
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await request(API_URL);

      if (Array.isArray(data)) {
        setSkills(data);
      } else {
        setSkills([]);
      }
    } catch (err) {
      setSkills([]);

      setError(
        err.message ||
          "Could not load your skills."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, [token]);

  /* =====================================================
     FORM
     ===================================================== */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const resetForm = () => {
    setForm({
      ...INITIAL_FORM,
    });

    setEditingId(null);
    setError("");
    setSuccess("");
  };

  /* =====================================================
     VALIDATION
     ===================================================== */

  const validateForm = () => {
    const skillName = form.skillName.trim();

    if (!skillName) {
      return "Please enter the skill name.";
    }

    if (skillName.length < 2) {
      return "Skill name must contain at least 2 characters.";
    }

    if (skillName.length > 100) {
      return "Skill name cannot exceed 100 characters.";
    }

    if (!CATEGORIES.includes(form.category)) {
      return "Please select a valid category.";
    }

    if (
      !PROFICIENCY_LEVELS.includes(
        form.proficiency
      )
    ) {
      return "Please select a valid proficiency level.";
    }

    return "";
  };

  /* =====================================================
     ADD / UPDATE
     ===================================================== */

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    setError("");
    setSuccess("");

    const validationError =
      validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      skillName: form.skillName.trim(),
      category: form.category,
      proficiency: form.proficiency,
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await request(
          `${API_URL}/${editingId}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        setSuccess(
          `"${payload.skillName}" was updated successfully.`
        );
      } else {
        await request(API_URL, {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess(
          `"${payload.skillName}" was added successfully.`
        );
      }

      setForm({
        ...INITIAL_FORM,
      });

      setEditingId(null);

      await loadSkills();
    } catch (err) {
      setError(
        err.message ||
          "Unable to save the skill."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =====================================================
     EDIT
     ===================================================== */

  const handleEdit = (skill) => {
    if (!skill || skill.id == null) {
      setError(
        "This skill cannot be edited because its ID is missing."
      );
      return;
    }

    setEditingId(skill.id);

    setForm({
      skillName: skill.skillName || "",
      category: CATEGORIES.includes(
        skill.category
      )
        ? skill.category
        : "Programming",

      proficiency:
        PROFICIENCY_LEVELS.includes(
          skill.proficiency
        )
          ? skill.proficiency
          : "Intermediate",
    });

    setError("");
    setSuccess("");

    document
      .getElementById("skill-form")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  /* =====================================================
     DELETE
     ===================================================== */

  const handleDelete = async (id) => {
    if (id == null) {
      setError(
        "This skill cannot be deleted because its ID is missing."
      );
      return;
    }

    if (deletingId !== null) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await request(
        `${API_URL}/${id}`,
        {
          method: "DELETE",
        }
      );

      if (editingId === id) {
        setForm({
          ...INITIAL_FORM,
        });

        setEditingId(null);
      }

      setSuccess(
        "Skill deleted successfully."
      );

      await loadSkills();
    } catch (err) {
      setError(
        err.message ||
          "Unable to delete the skill."
      );
    } finally {
      setDeletingId(null);
    }
  };

  /* =====================================================
     FILTERING
     ===================================================== */

  const filteredSkills = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    return skills.filter((skill) => {
      const skillName =
        skill?.skillName?.toLowerCase() || "";

      const matchesSearch =
        !searchText ||
        skillName.includes(searchText);

      const matchesCategory =
        categoryFilter === "All" ||
        skill?.category === categoryFilter;

      const matchesProficiency =
        proficiencyFilter === "All" ||
        skill?.proficiency ===
          proficiencyFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesProficiency
      );
    });
  }, [
    skills,
    search,
    categoryFilter,
    proficiencyFilter,
  ]);

  /* =====================================================
     ANALYTICS
     ===================================================== */

  const totalSkills = skills.length;

  const advancedSkills = skills.filter(
    (skill) =>
      skill?.proficiency === "Advanced"
  ).length;

  const intermediateSkills = skills.filter(
    (skill) =>
      skill?.proficiency === "Intermediate"
  ).length;

  const beginnerSkills = skills.filter(
    (skill) =>
      skill?.proficiency === "Beginner"
  ).length;

  const categoryCount = new Set(
    skills
      .map((skill) => skill?.category)
      .filter(Boolean)
  ).size;

  const categoryStats = CATEGORIES
    .map((category) => ({
      category,
      count: skills.filter(
        (skill) =>
          skill?.category === category
      ).length,
    }))
    .filter((item) => item.count > 0)
    .sort(
      (a, b) => b.count - a.count
    );

  const strongestCategory =
    categoryStats.length > 0
      ? categoryStats[0].category
      : "Not available";

  const maxCategoryCount =
    categoryStats.length > 0
      ? categoryStats[0].count
      : 1;

  /* =====================================================
     HELPERS
     ===================================================== */

  const getLevelClass = (level) => {
    if (level === "Advanced") {
      return "advanced";
    }

    if (level === "Intermediate") {
      return "intermediate";
    }

    return "beginner";
  };

  const getLevelWidth = (level) => {
    if (level === "Advanced") {
      return "100%";
    }

    if (level === "Intermediate") {
      return "65%";
    }

    return "35%";
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setProficiencyFilter("All");
  };

  /* =====================================================
     UI
     ===================================================== */

  return (
    <div className="skills-page">

      {/* ================= HEADER ================= */}

      <div className="skills-heading">

        <div className="skills-title-area">

          <p className="skills-eyebrow">
            VEYRA / CAREER PROFILE
          </p>

          <h1>Skills</h1>

          <p className="skills-description">
            Build and maintain your professional
            skill profile. VEYRA uses this data
            to understand your capabilities and
            career readiness.
          </p>

        </div>

        <button
          type="button"
          className="add-skill-top-button"
          onClick={() => {
            resetForm();

            document
              .getElementById("skill-form")
              ?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
          }}
        >
          <span className="add-icon">+</span>
          <span>Add Skill</span>
        </button>

      </div>

      {/* ================= MESSAGES ================= */}

      {error && (
        <div className="skills-message error">

          <span className="message-symbol">
            !
          </span>

          <div>
            <strong>
              Something went wrong
            </strong>

            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={() => setError("")}
          >
            ×
          </button>

        </div>
      )}

      {success && (
        <div className="skills-message success">

          <span className="message-symbol">
            ✓
          </span>

          <div>
            <strong>
              Success
            </strong>

            <p>{success}</p>
          </div>

          <button
            type="button"
            onClick={() =>
              setSuccess("")
            }
          >
            ×
          </button>

        </div>
      )}

      {/* ================= STATISTICS ================= */}

      <div className="skills-stat-grid">

        <div className="skills-stat-card">

          <div className="stat-icon blue">
            ✦
          </div>

          <div>
            <span>Total Skills</span>
            <strong>{totalSkills}</strong>
          </div>

        </div>

        <div className="skills-stat-card">

          <div className="stat-icon green">
            ↗
          </div>

          <div>
            <span>Advanced</span>
            <strong>{advancedSkills}</strong>
          </div>

        </div>

        <div className="skills-stat-card">

          <div className="stat-icon cyan">
            ◈
          </div>

          <div>
            <span>Intermediate</span>
            <strong>
              {intermediateSkills}
            </strong>
          </div>

        </div>

        <div className="skills-stat-card">

          <div className="stat-icon purple">
            ⌘
          </div>

          <div>
            <span>Categories</span>
            <strong>{categoryCount}</strong>
          </div>

        </div>

      </div>

      {/* ================= FORM + INTELLIGENCE ================= */}

      <div className="skills-two-column">

        {/* FORM */}

        <section
          className="skills-panel"
          id="skill-form"
        >

          <div className="panel-heading">

            <div>

              <span>
                {editingId !== null
                  ? "UPDATE SKILL"
                  : "ADD NEW SKILL"}
              </span>

              <h2>
                {editingId !== null
                  ? "Edit skill"
                  : "Add a professional skill"}
              </h2>

              <p>
                Add skills that represent your
                current capabilities.
              </p>

            </div>

            <div className="panel-icon">
              ✦
            </div>

          </div>

          <form
            className="skills-form"
            onSubmit={handleSubmit}
          >

            <label>
              Skill Name *

              <input
                type="text"
                name="skillName"
                value={form.skillName}
                onChange={handleChange}
                placeholder="e.g. Java, React, MongoDB"
                maxLength={100}
                disabled={saving}
              />

            </label>

            <label>
              Category

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                disabled={saving}
              >

                {CATEGORIES.map(
                  (category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  )
                )}

              </select>

            </label>

            <label>
              Proficiency

              <select
                name="proficiency"
                value={form.proficiency}
                onChange={handleChange}
                disabled={saving}
              >

                {PROFICIENCY_LEVELS.map(
                  (level) => (
                    <option
                      key={level}
                      value={level}
                    >
                      {level}
                    </option>
                  )
                )}

              </select>

            </label>

            <div className="form-actions">

              <button
                type="submit"
                className="save-skill-button"
                disabled={saving}
              >
                {saving
                  ? editingId !== null
                    ? "Updating..."
                    : "Adding..."
                  : editingId !== null
                  ? "Update Skill"
                  : "Add Skill"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* INTELLIGENCE */}

        <section className="skills-panel">

          <div className="panel-heading">

            <div>

              <span>
                VEYRA INTELLIGENCE
              </span>

              <h2>
                Skill Profile
              </h2>

              <p>
                Insights calculated from your
                saved skill data.
              </p>

            </div>

            <div className="panel-icon">
              ◈
            </div>

          </div>

          {totalSkills === 0 ? (

            <div className="intelligence-empty">

              <div>◇</div>

              <h3>
                Build your skill profile
              </h3>

              <p>
                Add your first skill to start
                generating skill insights.
              </p>

            </div>

          ) : (

            <>

              <div className="strongest-category">

                <span>
                  STRONGEST CATEGORY
                </span>

                <strong>
                  {strongestCategory}
                </strong>

                <p>
                  This category currently contains
                  the highest number of skills in
                  your profile.
                </p>

              </div>

              <div className="proficiency-section">

                <h3>
                  Proficiency Distribution
                </h3>

                {[
                  {
                    name: "Advanced",
                    count: advancedSkills,
                  },
                  {
                    name: "Intermediate",
                    count: intermediateSkills,
                  },
                  {
                    name: "Beginner",
                    count: beginnerSkills,
                  },
                ].map((item) => (

                  <div
                    className="proficiency-row"
                    key={item.name}
                  >

                    <div className="proficiency-top">

                      <span>
                        {item.name}
                      </span>

                      <strong>
                        {item.count}
                      </strong>

                    </div>

                    <div className="proficiency-track">

                      <div
                        className={`proficiency-fill ${getLevelClass(
                          item.name
                        )}`}
                        style={{
                          width: `${
                            totalSkills > 0
                              ? (item.count /
                                  totalSkills) *
                                100
                              : 0
                          }%`,
                        }}
                      />

                    </div>

                  </div>

                ))}

              </div>

            </>
          )}

        </section>

      </div>

      {/* ================= CATEGORY DISTRIBUTION ================= */}

      {categoryStats.length > 0 && (
        <section className="skills-panel category-panel">

          <div className="panel-heading">

            <div>

              <span>
                SKILL COVERAGE
              </span>

              <h2>
                Category Distribution
              </h2>

              <p>
                Your skills across different
                professional areas.
              </p>

            </div>

          </div>

          <div className="category-grid">

            {categoryStats.map(
              (item) => (

                <div
                  className="category-item"
                  key={item.category}
                >

                  <div className="category-top">

                    <span>
                      {item.category}
                    </span>

                    <strong>
                      {item.count}
                    </strong>

                  </div>

                  <div className="category-track">

                    <div
                      className="category-fill"
                      style={{
                        width: `${
                          (item.count /
                            maxCategoryCount) *
                          100
                        }%`,
                      }}
                    />

                  </div>

                </div>

              )
            )}

          </div>

        </section>
      )}

      {/* ================= YOUR SKILLS ================= */}

      <section className="skills-panel skills-list-panel">

        <div className="panel-heading">

          <div>

            <span>
              YOUR SKILLS
            </span>

            <h2>
              {filteredSkills.length}{" "}
              {filteredSkills.length === 1
                ? "Skill"
                : "Skills"}
            </h2>

            <p>
              Skills currently stored in your
              VEYRA profile.
            </p>

          </div>

          <button
            type="button"
            className="refresh-button"
            onClick={loadSkills}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>

        </div>

        {/* FILTERS */}

        <div className="skill-filters">

          <div className="search-box">

            <span>⌕</span>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search skills..."
            />

          </div>

          <select
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(
                event.target.value
              )
            }
          >

            <option value="All">
              All Categories
            </option>

            {CATEGORIES.map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              )
            )}

          </select>

          <select
            value={proficiencyFilter}
            onChange={(event) =>
              setProficiencyFilter(
                event.target.value
              )
            }
          >

            <option value="All">
              All Levels
            </option>

            {PROFICIENCY_LEVELS.map(
              (level) => (
                <option
                  key={level}
                  value={level}
                >
                  {level}
                </option>
              )
            )}

          </select>

        </div>

        {/* SKILLS */}

        {loading ? (

          <div className="skills-empty">

            <div className="spinner" />

            <p>
              Loading your skills...
            </p>

          </div>

        ) : filteredSkills.length === 0 ? (

          <div className="skills-empty">

            <div className="empty-icon">
              {skills.length === 0
                ? "✧"
                : "⌕"}
            </div>

            <h3>
              {skills.length === 0
                ? "No skills added yet"
                : "No matching skills"}
            </h3>

            <p>
              {skills.length === 0
                ? "Add your first skill using the form above."
                : "Try changing your search or filters."}
            </p>

            {skills.length > 0 && (
              <button
                type="button"
                className="clear-filter-button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            )}

          </div>

        ) : (

          <div className="skill-cards">

            {filteredSkills.map(
              (skill) => {

                const name =
                  skill?.skillName ||
                  "Unnamed Skill";

                const level =
                  skill?.proficiency ||
                  "Beginner";

                return (
                  <article
                    className="skill-card"
                    key={skill.id}
                  >

                    <div className="skill-card-header">

                      <div className="skill-avatar">
                        {name
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="skill-card-title">

                        <h3>
                          {name}
                        </h3>

                        <span>
                          {skill?.category ||
                            "Uncategorized"}
                        </span>

                      </div>

                      <div className="skill-actions">

                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(skill)
                          }
                          disabled={
                            deletingId ===
                            skill.id
                          }
                          title="Edit skill"
                        >
                          ✎
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() =>
                            handleDelete(
                              skill.id
                            )
                          }
                          disabled={
                            deletingId ===
                            skill.id
                          }
                          title="Delete skill"
                        >
                          {deletingId ===
                          skill.id
                            ? "..."
                            : "×"}
                        </button>

                      </div>

                    </div>

                    <div className="skill-divider" />

                    <div className="skill-level">

                      <div className="level-heading">

                        <span>
                          Proficiency
                        </span>

                        <strong
                          className={getLevelClass(
                            level
                          )}
                        >
                          {level}
                        </strong>

                      </div>

                      <div className="skill-progress-track">

                        <div
                          className={`skill-progress ${getLevelClass(
                            level
                          )}`}
                          style={{
                            width:
                              getLevelWidth(
                                level
                              ),
                          }}
                        />

                      </div>

                    </div>

                  </article>
                );
              }
            )}

          </div>

        )}

      </section>

      {/* ================= VEYRA CONNECTION ================= */}

      <section className="veyra-connection">

        <div className="connection-icon">
          ✦
        </div>

        <div>

          <span>
            HOW VEYRA USES YOUR SKILLS
          </span>

          <h2>
            Your skills become part of your
            career intelligence.
          </h2>

          <p>
            Skills stored here can later contribute
            to Career Readiness, Resume Intelligence,
            Job Applications and Reports.
          </p>

          <div className="connection-grid">

            <div>
              <b>01</b>
              Career Readiness
            </div>

            <div>
              <b>02</b>
              Resume Intelligence
            </div>

            <div>
              <b>03</b>
              Job Applications
            </div>

            <div>
              <b>04</b>
              Career Reports
            </div>

          </div>

        </div>

      </section>

    </div>
  );
}

export default SkillsPage;