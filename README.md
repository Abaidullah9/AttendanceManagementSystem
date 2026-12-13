# Attendance Management System

A full-stack academic attendance management platform powered by an **ASP.NET Core 9 Web API** (Entity Framework Core + SQLite + JWT authentication) and a **React 19 + TypeScript + Tailwind CSS** dashboard with analytics and PDF reporting.

---

## Key Features

- **Role-Based Access Control:** Separate workflows and controllers for **Admin**, **Teacher**, and **Student** roles (`AdminController`, `TeacherController`, `StudentController`, `AuthController`).
- **JWT Authentication & Security:** ASP.NET Core `JwtBearer` authentication with `BCrypt.Net-Next` password hashing.
- **Analytics & Reporting:** Interactive attendance visualizations via **Chart.js** (`react-chartjs-2`) and client-side PDF export with **jsPDF** & **jsPDF-AutoTable**.
- **Container-Ready Backend:** Includes `AMS.API/Dockerfile` and EF Core migrations for SQLite (`Microsoft.EntityFrameworkCore.Sqlite`).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend (`AMS.API/`)** | C#, .NET 9, ASP.NET Core Web API, Entity Framework Core 9, SQLite, Swagger/OpenAPI, BCrypt, JWT Bearer |
| **Frontend (`AMS.Frontend/`)** | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, Chart.js, jsPDF |

---

## Project Structure

```
AttendanceManagementSystem/
├── AMS.API/          # ASP.NET Core 9 Web API, EF Core models, migrations, DTOs, controllers
└── AMS.Frontend/     # React 19 + Vite + TypeScript client application
```

---

## Getting Started

### Backend (`AMS.API`)
```bash
cd AMS.API
dotnet restore
dotnet ef database update
dotnet run
```

### Frontend (`AMS.Frontend`)
```bash
cd AMS.Frontend
npm install
npm run dev
```
