# 🚗 Green Miles Booking System

A full-stack transportation platform that enables users to book rides, send couriers, apply as drivers, and manage the entire ecosystem through a centralized admin dashboard.

The project is designed with a production-oriented architecture using **Spring Boot**, **MySQL**, and **React**, featuring secure authentication, role-based access control, booking management, courier tracking, notifications, auditing, and operational dashboards.

> **Live Demo:** Coming Soon

---

# 📌 Overview

Green Miles Booking System provides a unified platform for transportation services.

The system supports:

* Ride Booking
* Courier Booking
* Driver Management
* Admin Operations
* Authentication & Authorization
* Notification System
* Route Management
* Audit Logging
* Security Monitoring

The application follows a modular backend architecture and a modern React frontend for maintainability and scalability.

---

# ✨ Features

## 👤 User Module

* User Registration
* Secure Login
* JWT Authentication
* Refresh Token Support
* Session Management
* Ride Search
* Ride Booking
* Booking Cancellation
* Courier Booking
* Courier Tracking
* Notification Center

---

## 🚘 Ride Management

* Search Available Rides
* View Boarding Points
* Book Seats
* Booking History
* Booking Status Tracking
* Ride Cancellation
* Seat Availability Management

---

## 📦 Courier Module

* Courier Booking
* Route Selection
* Weight-Based Pricing
* Driver Assignment
* Courier Tracking
* Status Updates
* QR Code Support
* Courier Cancellation

---

## 🚖 Driver Module

Drivers can:

* Apply as Driver
* View Assigned Rides
* Update GPS Location
* Accept Assigned Trips
* Complete Trips
* Update Ride Status

---

## 🛡️ Admin Dashboard

The admin portal provides complete operational control.

Features include:

* Dashboard Analytics
* Driver Approval
* Driver Management
* Ride Assignment
* Route Planning
* Payment Logs
* Audit Logs
* User Monitoring
* Operational Metrics
* Security Metrics
* Notification Management

---

## 🔐 Authentication & Security

* JWT Authentication
* Refresh Tokens
* Session Management
* Password Encryption
* Role-Based Authorization
* Authentication Rate Limiting
* Secure Endpoints
* Spring Security Integration

---

## 📍 GPS Tracking

* Driver Live Location Updates
* Ride Tracking
* Courier Tracking
* GPS History Storage

---

## 🔔 Notification System

Supports application notifications for:

* Ride Updates
* Courier Updates
* Booking Confirmation
* Driver Updates
* Admin Notifications

---

## 📊 Audit & Monitoring

* Audit Logs
* Payment Logs
* Security Metrics
* Operational Metrics
* Admin Activity Tracking

---

# 🏗️ System Architecture

```
                          React + Vite Frontend
                                  │
                                  │ REST API
                                  ▼
                        Spring Boot Backend
                                  │
                   ┌──────────────┬───────────────┐
                   │              │               │
             Authentication    Business Logic    Admin APIs
                   │              │               │
                   └──────────────┴───────────────┘
                                  │
                          Spring Data JPA
                                  │
                                  ▼
                            MySQL Database
```

---

# 🛠 Tech Stack

## Frontend

* React
* Vite
* JavaScript
* HTML5
* CSS3

---

## Backend

* Java 17
* Spring Boot
* Spring Security
* Spring Data JPA
* Hibernate
* Gradle

---

## Database

* MySQL

---

## Authentication

* JWT
* Refresh Tokens

---

## Build Tools

* Gradle
* npm

---

# 📂 Project Structure

```
greenmilesbooking-main
│
├── backend/
│   ├── src/
│   ├── db/
│   ├── scripts/
│   ├── postman/
│   └── build.gradle
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── openspec/
├── tools/
├── render.yaml
└── README.md
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/Ajayreddy18/greenmilesbooking.git
```

```bash
cd greenmilesbooking
```

---

# Backend Setup

## Requirements

* Java 17
* Gradle
* MySQL

Configure your database inside:

```
backend/src/main/resources/application.properties
```

Run the backend:

```bash
cd backend
```

```bash
./gradlew bootRun
```

Backend runs on:

```
http://localhost:8080
```

---

# Frontend Setup

Requirements

* Node.js
* npm

Install dependencies

```bash
cd frontend
```

```bash
npm install
```

Run development server

```bash
npm run dev
```

Frontend runs on

```
http://localhost:5173
```

---

# Database

Create a MySQL database.

Import the SQL scripts available inside:

```
backend/db/
```

The project includes:

* Database Schema
* Seed Data
* Authentication Tables
* Courier Tables
* Admin Tables

---

# API Testing

Postman collection is included inside:

```
backend/postman/
```

---

# Screenshots

> Screenshots will be added after deployment.

---

# Live Demo

Deployment is currently in progress.

The live application URL will be added here once hosted.

---

# Future Improvements

* Docker Deployment
* CI/CD Pipeline
* Email Notifications
* SMS Notifications
* Payment Gateway Integration
* Real-Time WebSocket Tracking
* Google Maps Integration
* Cloud Storage
* Kubernetes Deployment
* Monitoring Dashboard

---

# Learning Outcomes

This project demonstrates practical experience with:

* Full Stack Development
* REST API Design
* Spring Boot
* React
* JWT Authentication
* Role-Based Access Control
* MySQL Database Design
* Secure Authentication
* Admin Dashboard Development
* Modular Backend Architecture
* CRUD Operations
* Production-Oriented Project Structure

---

# Repository

GitHub Repository

https://github.com/Ajayreddy18/greenmilesbooking

---

# Author

**Ajay Reddy**

AI Engineer | Full Stack Developer | Backend Developer

LinkedIn

https://www.linkedin.com/in/ajayreddyofficial

GitHub

https://github.com/Ajayreddy18

---

# License

This project is intended for educational, portfolio, and demonstration purposes.
