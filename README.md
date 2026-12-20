# VEYRA – Career Intelligence & Job Readiness Platform

**Build Skills. Understand Your Potential. Shape Your Career.**

VEYRA is a full-stack career intelligence platform designed to help students and job seekers evaluate their career readiness, analyze resumes, identify skill gaps, and follow structured learning roadmaps based on their desired career roles.

---

## About VEYRA

Choosing the right career path requires more than just having a resume. Students and job seekers often find it difficult to understand whether their current skills match industry expectations and what they should learn to become job-ready.

VEYRA brings essential career development tools together in one platform. It helps users analyze their resumes, understand their skill gaps, assess career readiness, generate learning roadmaps, and manage job applications.

## Key Features

### 1. User Authentication and Profile Management
- User registration and login.
- JWT-based authentication.
- BCrypt password hashing.
- Personal and professional profile management.

### 2. Resume Intelligence
- Resume upload and text extraction.
- ATS-style resume scoring.
- Job-role-based skill matching.
- Identification of matched and missing skills.
- Resume content and structure assessment.
- Score explanation.

### 3. Skill Gap Analysis
- Compare existing skills with selected job-role requirements.
- Identify required, matched, and missing skills.
- Highlight areas that need improvement.

### 4. Career Readiness Assessment
- Evaluate career readiness using defined assessment criteria.
- Review skill-related progress.
- Generate career readiness information and reports.

### 5. Learning Roadmap
- Generate structured learning roadmaps based on selected career roles.
- Identify skills that need improvement.
- Organize learning steps.
- Track roadmap progress.

### 6. Job Application Management
- Maintain job application records.
- Organize application information.
- Track job-search progress.

### 7. Dashboard and Reports
- Centralized career dashboard.
- Career-related information and progress.
- Resume and career readiness reports.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL |
| Build Tool | Maven |
| Frontend Build Tool | Vite |
| API | REST APIs |
| Version Control | Git and GitHub |

---

## System Architecture

```text
              USER
                |
                v
         REACT FRONTEND
                |
                v
            REST APIs
                |
                v
       SPRING BOOT BACKEND
                |
        +-------+-------+
        |       |       |
     Security Services Controllers
        |       |       |
        +-------+-------+
                |
          SPRING DATA JPA
                |
                v
              MYSQL
```

The React frontend communicates with the Spring Boot backend through REST APIs. The backend manages authentication, business logic, resume processing, career-related operations, and database interactions.

---

## Security

VEYRA uses security mechanisms to protect user accounts and application endpoints.

- **Spring Security:** Authentication and endpoint protection.
- **JWT:** Token-based authentication.
- **BCrypt:** One-way password hashing.
- **Environment Variables:** Sensitive configuration is supplied externally instead of being hardcoded in the repository.

Passwords are stored as BCrypt hashes rather than plain text.

---

## Resume Scoring Approach

VEYRA provides an ATS-style resume score using rule-based evaluation criteria.

The analysis considers:

- Job-role skill matching.
- Required and matched skills.
- Missing skills.
- Resume content and structure.

The score is an application-generated estimate, not an official score from a commercial Applicant Tracking System.

---

## Project Structure

```text
VEYRA/
│
├── src/
│   ├── main/
│   │   ├── java/com/veyra/veyra/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dashboard/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── exception/
│   │   │   ├── experience/
│   │   │   ├── job/
│   │   │   ├── profile/
│   │   │   ├── repository/
│   │   │   ├── resume/
│   │   │   ├── security/
│   │   │   ├── service/
│   │   │   └── skill/
│   │   └── resources/
│   │
│   └── test/
│
├── veyra-frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── pom.xml
├── mvnw
├── mvnw.cmd
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Java JDK 21
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/shruti2767/VEYRA.git
cd VEYRA
```

### 2. Create the Database

Open MySQL and execute:

```sql
CREATE DATABASE veyra_db;
```

### 3. Configure Environment Variables

Configure the following environment variables on your system:

```env
DB_PASSWORD=your_mysql_password
MAIL_USERNAME=your_email_address
MAIL_PASSWORD=your_email_app_password
VEYRA_JWT_SECRET=your_secure_jwt_secret
```

Replace the placeholder values with your actual local configuration.

**Never upload actual passwords, email app passwords, JWT secrets, or other sensitive credentials to GitHub.**

### 4. Run the Backend

From the project root directory, execute:

```cmd
mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 5. Run the Frontend

Open another terminal and execute:

```cmd
cd veyra-frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Future Enhancements

- Advanced AI-assisted career recommendations.
- Expanded job-role and skill datasets.
- Enhanced resume analysis.
- Advanced career analytics.
- Improved learning recommendations.
- Further scalability and deployment improvements.

---

## Developer

**Shruti Lawand**

Computer Engineering Student

GitHub: [shruti2767](https://github.com/shruti2767)

Project Repository: [VEYRA](https://github.com/shruti2767/VEYRA)

---

**VEYRA – Build Skills. Understand Your Potential. Shape Your Career.**