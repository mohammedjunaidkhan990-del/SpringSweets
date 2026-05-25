# SpringSweets — Indian Sweets E-Commerce Platform

A full-stack Indian sweets e-commerce platform built with a Microservices architecture using Java Spring Boot and React.

---

## Architecture Overview

```
                        ┌─────────────────┐
                        │  React Frontend  │
                        └────────┬────────┘
                                 │
                        ┌────────▼────────┐
                        │   API Gateway   │  <- JWT Filter
                        └────────┬────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              │                  │                   │
     ┌────────▼──────┐  ┌────────▼──────┐  ┌────────▼──────┐
     │  AuthService  │  │CustomerService│  │ProductService │
     └───────────────┘  └───────────────┘  └───────────────┘
              │                  │                   │
     ┌────────▼──────┐  ┌────────▼──────┐  ┌────────▼──────┐
     │CategoryService│  │  CartService  │  │PaymentService │
     └───────────────┘  └───────────────┘  └───────────────┘
                                 │
                        ┌────────▼────────┐
                        │  Eureka Server  │  <- Service Discovery
                        └─────────────────┘
```

---

## Tech Stack

### Backend — Java / Spring Boot Microservices

| Technology | Purpose |
|---|---|
| Java 17 | Core language |
| Spring Boot 3.x | Application framework |
| Netflix Eureka | Service Discovery |
| Spring Cloud Gateway | API Gateway with JWT filter |
| OpenFeign | Inter-service communication |
| Spring Security + JWT | Authentication & Authorization |
| Spring Data JPA + Hibernate | ORM |
| MySQL | Relational Database |
| Redis | Caching |
| Flyway | Database migrations |
| Resilience4j | Circuit Breaker / Fault Tolerance |
| Stripe Java SDK | Payment processing |
| Cloudinary | Image upload & management |
| JavaMail / Spring Mail | Email notifications |
| SpringDoc OpenAPI / Swagger UI | API documentation |
| Spring Boot Actuator | Health monitoring |
| Maven | Build tool |

### Microservices

| Service | Description |
|---|---|
| AuthService | User registration, login, JWT token generation |
| CustomerService | Customer profile management |
| ProductService | Product CRUD, multilingual support |
| CategoryService | Sweet categories management |
| CartService | Shopping cart operations |
| PaymentService | Stripe payment processing, email receipts |
| Eureka Server | Service discovery and registry |
| API Gateway | Single entry point, JWT validation, routing |

### Frontend — React

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite | Build tool |
| React Router DOM v7 | Routing |
| Axios | HTTP client |
| Tailwind CSS v4 | Styling |
| Framer Motion | Animations |
| Stripe.js + React Stripe.js | Payment UI |
| SweetAlert2 | Alerts and modals |
| Lucide React | Icons |
| JWT Decode | Token parsing |
| ESLint | Code linting |

---

## Project Structure

```
SpringSweets/
├── backend/
│   ├── AuthService/
│   ├── CustomerService/
│   ├── ProductService/
│   ├── CategoryService/
│   ├── CartService/
│   ├── PaymentService/
│   ├── EurekaServer/
│   └── ApiGateway/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
└── screenshots/
```

---

## Prerequisites

Make sure you have the following installed:

- Java 17+
- Maven 3.8+
- Node.js 18+ and npm
- MySQL 8+
- Redis
- Git

---

## Getting Started (Local Setup)

### 1. Clone the repository

```bash
git clone https://github.com/mohammedjunaidkhan990-del/SpringSweets.git
cd SpringSweets
```

### 2. Set up MySQL

```sql
CREATE DATABASE authdb;
CREATE DATABASE customerdb;
CREATE DATABASE productdb;
CREATE DATABASE categorydb;
CREATE DATABASE cartdb;
CREATE DATABASE paymentdb;
```

### 3. Configure environment variables

Each service has an `application.yml`. Set the following environment variables or update the yml files directly:

```env
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password

MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_gmail_app_password

STRIPE_SECRET_KEY=your_stripe_secret_key

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 4. Start Redis

```bash
redis-server
```

### 5. Start backend services (in this order)

```bash
# 1. Eureka Server
cd backend/EurekaServer
mvn spring-boot:run

# 2. API Gateway
cd backend/ApiGateway
mvn spring-boot:run

# 3. All other services — each in a separate terminal
cd backend/AuthService && mvn spring-boot:run
cd backend/CustomerService && mvn spring-boot:run
cd backend/ProductService && mvn spring-boot:run
cd backend/CategoryService && mvn spring-boot:run
cd backend/CartService && mvn spring-boot:run
cd backend/PaymentService && mvn spring-boot:run
```

### 6. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Service Ports

| Service | Port |
|---|---|
| Eureka Server | 8761 |
| API Gateway | 8080 |
| AuthService | 8081 |
| CustomerService | 8082 |
| ProductService | 8083 |
| CategoryService | 8084 |
| CartService | 8085 |
| PaymentService | 8086 |
| Frontend (Vite) | 5173 |

---

## API Documentation

Once the services are running, Swagger UI is available at:

```
http://localhost:<service-port>/swagger-ui/index.html
```

Examples:
- Auth API: http://localhost:8081/swagger-ui/index.html
- Product API: http://localhost:8083/swagger-ui/index.html

---

## Stripe Test Cards

Use these for testing payments locally:

| Card | Number |
|---|---|
| Success | 4242 4242 4242 4242 |
| Declined | 4000 0000 0000 0002 |

Use any future expiry date and any 3-digit CVC.

---
## Screenshots
<img width="1918" height="878" alt="Screenshot 2026-05-25 111432" src="https://github.com/user-attachments/assets/9744f1f3-9588-48c1-b5c3-bcd8f108d9db" />
<img width="1917" height="867" alt="Screenshot 2026-05-25 114139" src="https://github.com/user-attachments/assets/ea3b9ae6-eab8-4f03-bfd6-3c6986ebbafe" />
<img width="1919" height="881" alt="Screenshot 2026-05-25 114108" src="https://github.com/user-attachments/assets/db95e077-46f5-43a7-b489-8909d3814736" />
<img width="1913" height="865" alt="Screenshot 2026-05-25 114045" src="https://github.com/user-attachments/assets/9a4399c2-f7a0-460e-add6-2546175ff4a1" />
<img width="1919" height="872" alt="Screenshot 2026-05-25 111757" src="https://github.com/user-attachments/assets/bc480948-a7de-480e-af79-800ed765d72d" />
<img width="1915" height="866" alt="Screenshot 2026-05-25 111744" src="https://github.com/user-attachments/assets/bf3dc213-b672-4058-8861-14ca2184dbf5" />
<img width="1919" height="863" alt="Screenshot 2026-05-25 111727" src="https://github.com/user-attachments/assets/f299554f-b625-4b6b-b249-7487910c884f" />

---
## Author

Mohammed Junaid Khan  
GitHub: https://github.com/mohammedjunaidkhan990-del
LinkedIn: https://www.linkedin.com/in/mohammed-junaid-khan/

---


