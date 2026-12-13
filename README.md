# Civic Connect AI

VisionForge – Complete Project Documentation (Prototype Version)

Project Name: VisionForge

Category: AI-Powered Smart Civic Complaint Management System

Type: Full Stack Web Application

Technology Stack: MERN + AI + MongoDB Atlas

⸻

1. Project Overview

VisionForge is an AI-powered web platform that enables citizens to report civic issues such as potholes, garbage accumulation, water leakage, damaged streetlights, and road issues.

Instead of manually selecting the complaint department, users simply upload an image and provide a short description. The AI analyzes the complaint, categorizes it, prioritizes it, and routes it to the appropriate government department.

The goal is to make complaint registration simple, transparent, and faster while reducing manual effort and improving issue resolution.

⸻

2. Problem Statement

Current civic complaint systems face several challenges:

* Citizens don’t know the correct department.

* Manual complaint categorization takes time.

* Duplicate complaints increase workload.

* Poor tracking and transparency.

* Delayed issue resolution.

* No intelligent prioritization.

⸻

3. Proposed Solution

VisionForge introduces Artificial Intelligence into complaint management.

The platform:

* Accepts complaint images

* Uses AI for image understanding

* Categorizes complaints automatically

* Assigns complaint priority

* Routes complaints to departments

* Stores complaint details securely

* Allows users to track complaint status

⸻

4. Objectives

* Simplify complaint registration

* Reduce manual work

* Increase processing speed

* Improve transparency

* Enable intelligent routing

* Provide real-time complaint tracking

* Create scalable smart city infrastructure

⸻

5. Features

Citizen Module

* User Registration

* Login

* Upload Complaint Image

* Enter Complaint Description

* Automatic AI Category Detection

* Auto Department Assignment

* Complaint Tracking

* Complaint History

* Profile Management

⸻

Admin Module

* Secure Admin Login

* Dashboard

* View All Complaints

* Filter Complaints

* Update Complaint Status

* Assign Officials

* View Analytics

⸻

AI Module

* Image Analysis

* Complaint Classification

* Department Prediction

* Priority Detection

* Duplicate Detection (Future Scope)

⸻

6. System Architecture

                User

                  │

                  ▼

          React Frontend

                  │

                  ▼

          Express REST API

                  │

      ┌───────────┼────────────┐

      ▼           ▼            ▼

Authentication  AI Service  Complaint API

      │           │            │

      └───────────┼────────────┘

                  ▼

          MongoDB Atlas

⸻

7. Technology Stack

Frontend

* React.js

* Tailwind CSS

* React Router

* Axios

* Lucide React

⸻

Backend

* Node.js

* Express.js

⸻

Database

* MongoDB Atlas

⸻

Authentication

* JWT

* bcrypt

⸻

AI

* Google Gemini API

* Computer Vision Model

⸻

Tools

* Git

* GitHub

* VS Code

* Postman

⸻

8. Folder Structure

VisionForge

frontend/

│

├── public/

├── src/

│   ├── assets/

│   ├── components/

│   ├── sections/

│   ├── pages/

│   ├── hooks/

│   ├── context/

│   ├── services/

│   ├── App.jsx

│   └── main.jsx

│

└── package.json

backend/

│

├── controllers/

├── routes/

├── middleware/

├── models/

├── config/

├── utils/

├── uploads/

├── server.js

└── package.json

⸻

9. Database Design

User Collection

_id

name

email

password

phone

role

createdAt

⸻

Complaint Collection

_id

userId

image

description

category

department

priority

status

location

createdAt

updatedAt

⸻

Admin Collection

_id

name

email

password

role

⸻

10. Complaint Workflow

User Login

↓

Upload Complaint

↓

Upload Image

↓

Enter Description

↓

AI Image Analysis

↓

Category Prediction

↓

Priority Prediction

↓

Department Assignment

↓

Store in MongoDB Atlas

↓

Admin Dashboard

↓

Status Update

↓

Citizen Tracks Progress

⸻

11. AI Workflow

Step 1

Citizen uploads image.

↓

Step 2

Image sent to AI model.

↓

Step 3

AI identifies issue.

Example:

* Garbage

* Pothole

* Water Leakage

* Streetlight Failure

↓

Step 4

AI predicts department.

↓

Step 5

AI assigns priority.

↓

Step 6

Complaint stored.

↓

Step 7

Admin processes complaint.

⸻

12. API Endpoints

Authentication

POST /api/auth/register

POST /api/auth/login

⸻

Complaints

POST /api/complaints

GET /api/complaints

GET /api/complaints/:id

PUT /api/complaints/:id

DELETE /api/complaints/:id

⸻

Admin

GET /api/admin/dashboard

GET /api/admin/users

GET /api/admin/complaints

⸻

13. Departments Supported

* Roads Department

* Sanitation Department

* Water Supply Department

* Electricity Department

* Drainage Department

* Public Works Department

* Municipality

⸻

14. Complaint Status

* Pending

* Under Review

* Assigned

* In Progress

* Resolved

* Closed

⸻

15. Security Features

* JWT Authentication

* Password Hashing (bcrypt)

* Protected Routes

* Role-Based Access Control

* Input Validation

* Secure MongoDB Atlas Connection

⸻

16. Advantages

* AI-powered complaint classification

* Faster complaint processing

* Reduced human intervention

* Transparent tracking

* Better citizen engagement

* Scalable cloud architecture

* Easy deployment

⸻

17. Future Enhancements

* Live GPS location detection

* Multilingual support

* Voice complaint registration

* Duplicate complaint detection

* Push notifications

* SMS alerts

* Officer mobile application

* AI chatbot support

* Complaint heatmap

* Predictive analytics dashboard

⸻

18. Software Requirements

Frontend

* React.js

* Tailwind CSS

* Axios

Backend

* Node.js

* Express.js

Database

* MongoDB Atlas

AI

* Google Gemini API

Version Control

* Git

* GitHub

⸻

19. Hardware Requirements

Minimum:

* Intel Core i3

* 4 GB RAM

* 20 GB Storage

* Internet Connection

Recommended:

* Intel Core i5/i7

* 8 GB RAM

* SSD Storage

⸻

20. Expected Outcome

VisionForge provides an intelligent, user-friendly platform for civic complaint management. By combining AI-driven image analysis with automated department routing and cloud-based storage, it reduces processing time, improves transparency, and helps government departments resolve public issues more efficiently. The architecture is designed to be scalable and suitable for smart city initiatives, with future enhancements such as multilingual support, geolocation, duplicate complaint detection, and predictive analytics.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://krishna-the-mass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c3776c6d-d99f-4bc2-bf62-68c7f9b8aff5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
