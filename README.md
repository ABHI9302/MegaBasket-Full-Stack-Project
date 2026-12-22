MegaBasket Full Stack Project
About the Project

MegaBasket is a full-stack web application developed using React.js for the frontend and Java Spring Boot for the backend. It provides a user-friendly interface with secure authentication and authorization using Spring Security. MySQL is used for database management and secure data storage.

Technologies Used
Frontend: React.js
Backend: Java, Spring Boot
Security: Spring Security
Database: MySQL
Project Structure
frontend – React.js application
backend – Spring Boot application
Features
User authentication and authorization
Secure backend APIs
MySQL database integration
Responsive user interface
Getting Started

Clone the repository and configure the frontend, backend, and MySQL database to run the application.

How to Run the Project
1. Start MySQL Database
Open MySQL Workbench or XAMPP.
Start the MySQL server.
Create the database:
sql
CREATE DATABASE megabasket;

Configure database credentials in application.properties.
2. Run Backend (Spring Boot)

Open a terminal and execute:

bash
cd backend
mvn spring-boot:run


Backend URL: http://localhost:9595 

3. Run Frontend (React.js)

Open another terminal and execute:

bash
cd megabasket
npm install
npm start


For Vite projects, use:

bash
npm install
npm run dev


Frontend URL:

React
Vite: http://localhost:5173
4. Application Requirements
Java JDK
Node.js and npm
MySQL Server
Maven
VS Code / IntelliJ IDEA
5. Execution Flow
Start the MySQL database.
Run the Spring Boot backend.
Run the React frontend.
Open the frontend URL in your browser.

Note: Ensure the database credentials and backend API URL are configured correctly before running the application.
