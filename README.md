# 🚌 SafeGo Smart School Bus & Safety Monitoring Portal

A comprehensive MERN stack web application for managing school bus transportation services with real-time monitoring and safety features.

## 🌟 Features

### 🏠 **Admin Dashboard**
- **Dashboard Overview** - Real-time statistics and analytics
- **Vehicle Management** - Complete fleet management system
- **User Management** - Multi-role user administration
- **Transaction Management** - Financial tracking and reporting
- **Fee Structure** - Route-based pricing management
- **Reports & Analytics** - Comprehensive data insights
- **Settings** - System configuration and preferences

### 🔐 **Security Features**
- JWT Authentication
- Role-based Access Control (Admin, Driver, Coordinator, Parent)
- Password encryption with bcrypt
- Secure API endpoints
- Rate limiting protection

### 📊 **Data Management**
- MongoDB Atlas cloud database
- Real-time data synchronization
- Export functionality (CSV)
- Search and filtering capabilities
- Pagination support

## 🛠️ Tech Stack

### **Backend**
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### **Frontend**
- **React.js** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Icons** - Icon library
- **CSS3** - Styling

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/safego-admin-dashboard.git
   cd safego-admin-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd client
   npm install
   cd ..
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/safego-admin
   JWT_SECRET=your-secret-key
   PORT=5000
   ```

4. **Seed the database**
   ```bash
   node seed.js
   ```

5. **Start the application**
   ```bash
   # Start backend server
   npm start
   
   # In a new terminal, start frontend
   cd client
   npm start
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Default Login Credentials
- **Email:** admin@safego.com
- **Password:** admin123

## 📁 Project Structure

```
safego-admin-dashboard/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── utils/          # Utility functions
│   │   └── App.js          # Main app component
│   └── package.json
├── models/                 # Mongoose schemas
├── routes/                 # API routes
├── middleware/             # Custom middleware
├── server.js              # Express server
├── seed.js                # Database seeder
└── package.json
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Dashboard
- `GET /api/dashboard/overview` - Dashboard statistics

### Vehicles
- `GET /api/vehicles` - Get all vehicles
- `POST /api/vehicles` - Create vehicle
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Fee Structure
- `GET /api/fee-structure` - Get all fee structures
- `POST /api/fee-structure` - Create fee structure
- `PUT /api/fee-structure/:id` - Update fee structure
- `DELETE /api/fee-structure/:id` - Delete fee structure

## 🎯 Key Features

### 🚌 Vehicle Management
- Add, edit, and delete vehicles
- Assign drivers to vehicles
- Track vehicle status and maintenance
- Monitor capacity and routes

### 👥 User Management
- Multi-role user system
- Admin, Driver, Coordinator, Parent roles
- User status management
- Profile management

### 💰 Transaction Management
- Financial transaction tracking
- Payment method management
- Receipt generation
- Transaction history

### 🏗️ Fee Structure
- Route-based pricing
- Monthly and yearly plans
- Discount management
- Pricing analytics

### 📊 Reports & Analytics
- Dashboard overview
- Financial reports
- User analytics
- Vehicle statistics

## 🔒 Security

- **Authentication**: JWT-based authentication
- **Authorization**: Role-based access control
- **Data Protection**: Password encryption
- **API Security**: Rate limiting and validation
- **CORS**: Configured for secure cross-origin requests

## 📈 Database Schema

### User Model
- Basic info (name, email, phone)
- Role-based fields
- Authentication data
- Status tracking

### Vehicle Model
- Vehicle details (number, type, capacity)
- Driver assignment
- Maintenance records
- Status tracking

### Transaction Model
- Payment details
- Student information
- Receipt generation
- Status tracking

### Fee Structure Model
- Route information
- Pricing details
- Discount management
- Schedule configuration

## 🚀 Deployment

### Backend Deployment
1. Set up environment variables
2. Configure MongoDB Atlas connection
3. Deploy to your preferred platform (Heroku, Vercel, etc.)

### Frontend Deployment
1. Build the React application
2. Deploy to static hosting (Netlify, Vercel, etc.)
3. Configure API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

## 🙏 Acknowledgments

- MongoDB Atlas for cloud database
- React community for excellent documentation
- Express.js team for the robust framework
- All contributors and supporters

---

⭐ **Star this repository if you find it helpful!**
