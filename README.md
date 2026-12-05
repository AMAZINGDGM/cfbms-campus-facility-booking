# CFBMS — Campus Facility Booking Management System

Web-based Campus Facility Booking Management System (CFBMS) developed for the **Information Systems Agile Project Management with DevOps (ISAPMD)** Final Project at President University (Path B — Case 6: Room, Laboratory, or Equipment Booking System; Simulated Client: Academic Administration).

## MVP Scope
- **Supported Facilities (Rooms Only):** Classrooms & FabLab.
- **Core Workflow:** Requester Login → Browse Facilities → Check Availability & Capacity → Submit Booking (`Pending`) → Administrator Review (`Approve` / `Reject`) → Requester Views Updated Status.

## Tech Stack
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend & Database:** Supabase (PostgreSQL, Authentication, Row-Level Security)
- **Testing & Quality:** Vitest, ESLint, TypeScript (`tsc --noEmit`)
- **CI/CD & Hosting:** GitHub Actions & Vercel

## Team Members & Roles
- **Dave** — Project Leader, Development Lead & QA/UAT Lead
- **Bagus** — Product Owner / Business Analyst
- **Diego** — Scrum Master & DevOps / Release Coordinator
- **Ryan** — Frontend Developer / UI-UX Specialist

## Local Setup Instructions
1. Clone the repository:
   ```bash
   git clone [https://github.com/AMAZINGDGM/cfbms-campus-facility-booking.git](https://github.com/AMAZINGDGM/cfbms-campus-facility-booking.git)
   cd cfbms-campus-facility-booking
