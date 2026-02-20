# Shape Designer Web Application

A full-stack Shape Designer Web Application built using:

- Frontend: React (HTML5 Canvas API)
- Backend: Java Spring Boot
- Database: MySQL
- Architecture: RESTful API

---

## 📌 Overview

This application allows users to:

- Select geometric shapes (Rectangle, Circle, Triangle)
- Modify dimensions dynamically
- Visualize shapes using HTML5 Canvas
- Calculate Area and Perimeter in real-time
- Persist shapes in MySQL database
- Perform full CRUD operations

---

## 🏗 Architecture

Frontend (React)  
⬇ REST API  
Backend (Spring Boot)  
⬇  
MySQL Database  

---

## 🚀 Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/shape-designer.git
cd shape-designer
```

---

## 🗄 Database Setup (MySQL)

1. Create database:

```sql
CREATE DATABASE shape_designer;
```

2. Update backend configuration:

File: `backend/src/main/resources/application.properties`

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/shape_designer
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

---

## ⚙ Backend Setup (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run
```

Backend runs at:

```
http://localhost:8080
```

Test API:

```
http://localhost:8080/api/shapes
```

---

## 🎨 Frontend Setup (React)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

## 📡 API Documentation

### Base URL

```
http://localhost:8080/api/shapes
```

---

## 📐 Preconfigured Shapes

- Default Rectangle (100x100)
- Default Circle (radius 50)
- Default Triangle (100x80)

---

## ✅ Features Implemented

- Dynamic shape rendering using Canvas
- Real-time dimension updates
- Area & perimeter calculation
- Full CRUD REST API
- MySQL JSON column for dimension storage
- Responsive UI
- Edit and Delete functionality
- Persistent storage across refresh

---

<img width="1197" height="845" alt="App Screenshot" src="https://github.com/user-attachments/assets/7e539c9b-d595-4f23-8e9b-74e083839aa5" />


