# Budget Buddy - MERN Stack Application

A simple full-stack budget tracking application built with MongoDB, Express, React, and Node.js.

## Features

- User authentication (Register/Login)
- Add, edit, and delete transactions
- Track income and expenses
- View balance summary
- Categorize transactions
- Responsive design

## Project Structure

```
budget-buddy/
├── server/                 # Node.js/Express backend
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API endpoints
│   ├── middleware/        # Authentication middleware
│   ├── index.js           # Server entry point
│   └── package.json
├── client/                # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── App.jsx
│   │   ├── api.js         # API client
│   │   └── index.css
│   ├── index.html
│   └── package.json
└── package.json           # Root package.json
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Installation

### 1. Clone and Setup

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Create `.env` file in the `server` directory:

```
MONGODB_URI=mongodb://localhost:27017/budget-buddy
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

### 3. Start MongoDB

```bash
# If using local MongoDB
mongod
```

## Running the Application

### Development Mode (from root directory)

```bash
npm run dev
```

This will start both the server (port 5000) and client (port 3000) concurrently.

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create transaction
- `GET /api/transactions/:id` - Get transaction by ID
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Categories
- `GET /api/categories` - Get all categories

## Technologies Used

### Backend
- Express.js - Web framework
- MongoDB - Database
- Mongoose - ODM
- JWT - Authentication
- bcryptjs - Password hashing

### Frontend
- React - UI library
- React Router - Navigation
- Axios - HTTP client
- Vite - Build tool

## Features to Add

- Charts and analytics
- Budget goals
- Recurring transactions
- Export to CSV
- Dark mode
- Multi-currency support

## License

ISC
