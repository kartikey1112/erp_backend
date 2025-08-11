# ERP Backend with Prisma

## Overview
This is an ERP backend application built with **Node.js**, **Express**, and **Prisma ORM**.  
It includes authentication, role-based access control, company management, and user management.

---

# Demo Credentials for CA login
 **email**:kartikeybajpai327@gmail.com
 **password**:Test1234

## Folder Structure
```
erp-backend/
├── package.json
├── .env.example
├── README.md
└── src/
    ├── server.js
    ├── config/
    │   └── db.js
    ├── models/        # Prisma schema in `prisma/schema.prisma`
    ├── middleware/
    │   ├── auth.js
    │   └── roleCheck.js
    ├── controllers/
    │   ├── authController.js
    │   ├── userController.js
    │   └── roleController.js
    ├── routes/
    │   ├── auth.js
    │   ├── users.js
    │   └── roles.js
    └── seed.js
```

---

## Installation
```bash
git clone <repo-url>
cd erp-backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

---

## Environment Variables (`.env.example`)
```
DATABASE_URL="postgresql://user:password@localhost:5432/erpdb"
JWT_SECRET="your_jwt_secret"
BCRYPT_SALT_ROUNDS=10
PORT=5000
```

---

## API Endpoints

### **Auth Routes**
#### 1. **Login**
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "123456"
}
```

**Response:**
```json
{
  "token": "jwt_token_here"
}
```

---

### **User Routes**
#### 2. **Create User**
**POST** `/api/users`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass",
  "role_id": 2
}
```

**Response:**
```json
{
  "message": "User created",
  "userId": 5
}
```

---

#### 3. **Get Users**
**GET** `/api/users`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com",
    "companyId": 1,
    "roleId": 1
  }
]
```

---

### **Role Routes**
#### 4. **Get All Roles**
**GET** `/api/roles`

**Response:**
```json
[
  {
    "id": 1,
    "name": "Admin"
  },
  {
    "id": 2,
    "name": "Manager"
  }
]
```

---

## Prisma Schema Example (`prisma/schema.prisma`)
```prisma
model User {
  id           Int      @id @default(autoincrement())
  name         String
  email        String   @unique
  password     String
  is_deleted   Boolean  @default(false)
  company      Company  @relation(fields: [companyId], references: [id])
  companyId    Int
  role         Role     @relation(fields: [roleId], references: [id])
  roleId       Int
  createdBy    User?    @relation("creatorRelation", fields: [createdById], references: [id])
  createdById  Int?
  createdByOf  User[]   @relation("creatorRelation")
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Company {
  id        Int      @id @default(autoincrement())
  name      String
  users     User[]
}

model Role {
  id    Int    @id @default(autoincrement())
  name  String
  users User[]
}
```

---

## License
This project is licensed under the MIT License.
