Buildit – Multi-Industry Website Builder Platform

1. Project Introduction

Buildit is a full-stack web application that helps business owners create their own websites without needing programming knowledge.

Users can register on the platform, enter their business details, select their industry, choose a website template, customize its appearance, and publish the website using a unique URL.

The platform supports multiple industries and provides different templates based on the selected business category. Users can also edit their published websites whenever required.

2. Live Application Links

- Frontend: https://adleway-project.vercel.app
- GitHub Repository: https://github.com/Poojitha3-bingi/Multi-Industry-Platform.git

3. Demo Login Credentials

The following test account can be used to access the application.

- Email: sampleuser
- Password: sampluser123

4. Features of the Project

User Registration and Login

- Users can create an account and log in to the platform.
- Passwords are secured using bcryptjs.
- JWT authentication is used to protect user-specific routes.

Industry Selection

The platform supports the following six industries:

1. Hospital and Healthcare
2. IT and Software
3. Real Estate
4. Restaurant
5. Education and Training
6. Salon and Wellness

Business Details

- Users can enter their business information through a form.
- Upload business logos and images.
- Add leadership and gallery details.
- Add business location details with Google Maps preview.
- Business information is stored in MongoDB.

Template Selection

Users can select from four available website plans.

Plan| Price
Basic| ₹999
Standard| ₹1,999
Professional| ₹2,999
Premium| ₹3,999

Website Customization

Users can customize their selected website using the available options:

- Change accent colors.
- Select hero section layouts.
- Customize card corners and radius.
- Change heading fonts.
- Preview the website on desktop and mobile screens.

Payment Integration

- Razorpay test-mode payment integration.
- Creation and verification of payment orders.
- Payment status tracking.
- Order history and payment receipts.

Website Publishing

- Each purchased website gets a unique URL.
- Published websites can be accessed using the generated URL.
- Users can manage their published websites.
- Website changes can be saved and viewed after refreshing the page.

Responsive Design

The application is designed to work on desktop, tablet, and mobile screens. It also includes responsive navigation menus.

5. Technologies Used

Frontend

- React.js
- Vite
- React Router
- Axios
- Lucide React
- CSS

Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Razorpay

Database and Deployment

- MongoDB Atlas
- Vercel
- Render

Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman

6. Team Contributions

The project was developed by a team of four members. The work was divided between frontend and backend development.

Member| Name| Role| Contribution
Member 1| V Bharathi| Frontend Developer| Authentication UI, Registration and Login, Business Details Form, Image Upload UI, Google Maps Preview
Member 2| Ch Subbareddy| Frontend Developer| Landing Page, Dashboard, Industry Theme Selection, Template Selection, Template Customization, Public Website Rendering
Member 3| B Poojitha| Backend Developer| User Authentication APIs, User Management, Business Profile Management, Input Validation, Slug Generation, Database Configuration and Backend Integration
Member 4| G Madhurima| Backend Developer| Industry Theme APIs, Template Management, Razorpay Payment Integration, File Upload APIs, Public Website APIs, Database Seeding and Backend Integration

7. Project Folder Structure

Multi-Industry-Platform/
│
├── backend/
│   ├── app.js
│   ├── bin/
│   │   └── www
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── BusinessProfile.js
│   │   ├── IndustryTheme.js
│   │   ├── Template.js
│   │   ├── OrderPayment.js
│   │   └── UploadedFile.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── website.js
│   │   ├── themes.js
│   │   ├── orders.js
│   │   ├── upload.js
│   │   └── public.js
│   ├── seed/
│   │   ├── seed.js
│   │   └── seedData.js
│   ├── utils/
│   │   ├── validators.js
│   │   ├── slugify.js
│   │   └── mapEmbed.js
│   ├── public/
│   │   └── uploads/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── buildit-video.mp4
│   ├── src/
│   │   ├── api/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Toast.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ImageUploadField.jsx
│   │   │   ├── GoogleMapPreview.jsx
│   │   │   ├── CheckoutModal.jsx
│   │   │   ├── TemplatePreviewModal.jsx
│   │   │   ├── TemplateCustomizerModal.jsx
│   │   │   ├── IndustryIllustration.jsx
│   │   │   └── templates/
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── BusinessFormPage.jsx
│   │   │   ├── TemplatesPage.jsx
│   │   │   └── PublicSitePage.jsx
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── utils/
│   │   └── App.jsx
│   ├── .env.example
│   └── package.json
│
└── README.md

8. Environment Variables

Before running the project, create ".env" files in both the backend and frontend folders.

Backend Environment Variables

PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
PUBLIC_BASE_URL=http://localhost:5173
UPLOAD_DIR=public/uploads
MAX_UPLOAD_MB=5
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

Frontend Environment Variables

VITE_API_BASE_URL=http://localhost:5000

9. Steps to Run the Project Locally

Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB database
- Git

Step 1: Clone the Repository

git clone https://github.com/Poojitha3-bingi/Multi-Industry-Platform.git
cd Multi-Industry-Platform

Step 2: Start the Backend

Open the terminal and run:

cd backend
npm install

Create a ".env" file and add the required backend environment variables.

If database seeding is required, run:

node seed/seed.js

Start the backend server:

npm start

The backend will run at:

"http://localhost:5000"

Step 3: Start the Frontend

Open another terminal and run:

cd frontend
npm install

Create a ".env" file and configure the frontend API URL.

Start the frontend:

npm run dev

The frontend will run at:

"http://localhost:5173"

10. API Endpoints

The following are the main API endpoints used in the project.

Method| Endpoint| Description
POST| "/api/auth/register"| Register a new user
POST| "/api/auth/login"| Login user
GET| "/api/auth/me"| Get logged-in user details
GET| "/api/website/mine"| Get user's websites
POST| "/api/website"| Create a website
PUT| "/api/website/:id"| Update website details
PATCH| "/api/website/:id"| Partially update website
POST| "/api/upload"| Upload files
GET| "/api/upload/file/:id"| Retrieve uploaded file
GET| "/api/themes"| Get industry themes
GET| "/api/themes/:industryKey"| Get a particular industry theme
GET| "/api/themes/templates/all"| Get available templates
GET| "/api/orders"| Get order history
GET| "/api/orders/:orderId"| Get order details
POST| "/api/orders/create"| Create payment order
POST| "/api/orders/verify-payment"| Verify payment
POST| "/api/orders/mark-failed"| Update failed payment status
PUT| "/api/orders/:orderId/site"| Update published website
PATCH| "/api/orders/:orderId/theme"| Update website theme
GET| "/api/public/site/:slug"| Get published website

11. Project Demonstration

1. Register or log in to the application.
2. Enter business details and upload the required images.
3. Select an industry and view the available templates.
4. Select a plan and customize the website.
5. Complete the payment using Razorpay test mode.
6. Publish the website and open its unique URL.
7. Edit the published website and check whether the changes are saved.

12. Project Objective

The main objective of this project is to make website creation easier for business owners from different industries.

Instead of developing a website from the beginning, users can select ready-made templates, add their business information, customize the design, and publish their websites through a single platform.

Buildit provides a simple way to create and manage business websites without requiring advanced technical knowledge.