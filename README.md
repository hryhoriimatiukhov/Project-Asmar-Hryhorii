# Teyvat & Solaris – Game Companion

## 1. Project Overview

Teyvat & Solaris is a web-based game companion for Genshin Impact and Wuthering Waves. The application allows users to explore characters, discover character builds, manage personal collections and track their progression.

The project was developed as part of Practical Work II in 2026.

## 2. Development Team

| Team Member | Responsibilities |
|---|---|
| Asmar Abdalova | Backend development, database architecture, authentication, CRUD operations, security and application logic |
| Hryhorii Matiukhov | Frontend development, UI/UX design, animations, visual assets and responsive layout |

## 3. Technology Stack

- Node.js v26.14.0
- Express.js 5.3.0
- EJS 7.0.2
- HTML5
- CSS3
- JavaScript
- SQLite (built-in Node.js SQLite module)
- bcryptjs 3.0.3
- express-session 1.19.0
- dotenv 18.0.10
- Git and GitHub

## 4. Main Features

- User registration, login and logout
- Role-based access control
- Character catalogue
- Multi-criteria search and filtering
- Detailed character guides
- Weapon recommendations
- Team composition recommendations
- Artifact and Echo recommendations
- Personal character collection
- Character level and progression management
- Collection dashboard with calculated statistics
- Print-friendly collection report
- Game preference cookie
- Administrator panel
- Character creation, editing and deletion
- Deletion confirmation
- Responsive interface

## 5. Project Structure

```
teyvat-solaris/
├── config/
├── database/
├── middleware/
├── public/
│   ├── css/
│   ├── images/
│   └── js/
├── routes/
├── views/
├── .env.example
├── .gitignore
├── app.js
├── package.json
└── README.md
```

- `config/` – Database connection, seed scripts, character builds and database testing.
- `database/` – Database schema and initialization script.
- `middleware/` – Authentication, authorization and CSRF protection.
- `public/` – Stylesheets, JavaScript and visual assets.
- `routes/` – Application routes and backend logic.
- `views/` – EJS templates and user interface.
- `app.js` – Main application entry point.

## 6. Database Structure

The application uses a relational SQLite database containing four tables.

| Table | Description |
|---|---|
| Users | Stores user accounts, password hashes and roles |
| Games | Stores supported games |
| Characters | Stores character information |
| Collections | Stores personal character collections and progression |

### Database Relationships

- Games → Characters: One-to-Many
- Users → Collections: One-to-Many
- Characters → Collections: One-to-Many
- Users ↔ Characters: Many-to-Many through Collections

The database uses primary keys, foreign keys, unique constraints and validation constraints to maintain data integrity.

## 7. Installation and Setup

### Requirements

- Node.js v26.14.0 (version used during development)
- npm
- Git
- A modern web browser

No external database server is required.

### Step 1: Clone the Repository

```bash
git clone https://github.com/hryhoriimatiukhov/Project-Asmar-Hryhorii.git
cd Project-Asmar-Hryhorii
```

Access to the private repository is required. Select the branch containing the final project version.

Alternatively, extract the submitted ZIP archive and open the project folder.

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a template.

Generate a secure session secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into the `.env` file:

```env
SESSION_SECRET=your_generated_secret
```

The actual `.env` file must not be shared or committed to GitHub.

### Step 4: Initialize the Database

```bash
npm run db:init
```

The initialization script creates the SQLite database and populates it with two games and eight initial characters.

### Step 5: Configure Character Images

```bash
npm run db:images
```

This command assigns the existing character image paths to the corresponding database records.

### Step 6: Verify the Database

```bash
npm test
```

Expected output:

```
SQLite connection OK
Database integrity OK
Foreign keys OK
```

### Step 7: Start the Application

```bash
npm start
```

Open the following address in a web browser:

http://localhost:3000

## 8. Available Commands

| Command | Description |
|---|---|
| npm install | Installs project dependencies |
| npm run db:init | Initializes and populates the database |
| npm run db:images | Configures character image paths |
| npm test | Checks database connectivity and integrity |
| npm start | Starts the application |

## 9. User Roles

### Guest

- Access public pages
- Browse the character catalogue
- View character guides
- Register or log in

### Registered User

- Access personal collections
- Add characters to a collection
- Update character levels and statuses
- Remove characters from a collection
- View personal collection statistics
- Print collection reports

### Administrator

- Access the administrator panel
- View application statistics
- View registered users
- View supported games
- Create new characters
- Edit existing characters
- Delete characters

Users and games are read-only in the administrator interface to prevent accidental account changes and maintain the predefined game structure.

## 10. Administrator Setup

Public registration creates regular user accounts only.

To create a demonstration administrator:

1. Start the application.
2. Register a new account using `admin@example.com` and a password of your choice.
3. Stop the application using Ctrl + C.
4. Run the following command from the project root:

```bash
node -e "const db = require('./config/database').getConnection(); console.log(db.prepare('UPDATE Users SET role = ? WHERE email = ?').run('admin', 'admin@example.com')); db.close();"
```

5. Verify that the command reports one updated row.
6. Restart the application:

```bash
npm start
```

7. Log in using the registered administrator account.
8. Open:

http://localhost:3000/admin

Administrator privileges must only be assigned by the database owner.

## 11. Character Collection and Progression

Users can create and manage personal character collections.

Each character can have a level between 1 and 90 and one of the following progression statuses:

- Not Started
- In Progress
- Built
- Maxed

The collection dashboard provides calculated statistics, including:

- Total collected characters
- Collection completion progress
- Average character level
- Number of ready characters
- Progress by game
- Character status distribution
- Highest-level characters

Users can also generate a print-friendly version of their collection dashboard.

## 12. Search and Filtering

The character catalogue supports multiple search criteria:

- Character name
- Game
- Element
- Rarity

Search and filtering use information from the related Characters and Games database tables.

## 13. Security

The application implements the following security mechanisms:

- Password hashing using bcryptjs
- Session-based authentication
- Session regeneration during authentication
- Role-based access control
- Administrator authorization middleware
- Parameterized SQL queries
- Server-side input validation
- CSRF protection
- User-specific collection access
- Escaped EJS output
- Environment-based session secrets
- Database integrity constraints
- Confirmation before deletion

Regular users are restricted from accessing administrator functionality and modifying other users' collections.

## 14. Cookies

The application uses a session cookie for authentication.

A separate non-sensitive preference cookie named `preferredGame` remembers the user's selected game filter.

The preference cookie has a lifetime of 30 days and improves the browsing experience by preserving the selected game preference.

## 15. Testing

The database integrity test can be executed using:

```bash
npm test
```

The database checks have successfully passed:

- SQLite connection
- Database integrity
- Foreign key consistency

### Functional Test Checklist

- User registration and login
- User logout
- Invalid authentication attempts
- Character search and filtering
- Personal collection CRUD operations
- Character level validation
- Character status validation
- Administrator CRUD operations
- Unauthorized access restrictions
- CSRF protection
- Cross-user collection access restrictions
- Collection statistics
- Print report
- Preference cookie persistence
- Deletion confirmation
- Responsive layout
- Browser compatibility

Functional test results are documented separately in the technical report.

## 16. Version Control

Git and GitHub are used for collaborative development.

The project uses the following branches:

- `main` – Stable project version
- `frontend` – Frontend development
- `backend` – Backend and database development

Local database files, environment secrets and installed dependencies are excluded from version control.

## 17. Deployment

The application is designed to run locally at:

http://localhost:3000

A public domain and external database server are not required for local deployment.

The database can be recreated using the provided initialization scripts.

## 18. Known Limitations

- The initial character catalogue contains eight characters.
- Character guides are maintained using predefined JSON data.
- User and game management are read-only in the administrator interface.
- Administrator accounts require local configuration.
- Character images are managed through existing local image paths rather than a file upload interface.
- The application uses local SQLite storage.
- The current deployment is intended for local academic demonstration.

## 19. Third-Party Resources

- Node.js: https://nodejs.org/
- Express.js: https://expressjs.com/
- EJS: https://ejs.co/
- SQLite: https://www.sqlite.org/
- Genshin Impact: https://genshin.hoyoverse.com/
- Wuthering Waves: https://wutheringwaves.kurogames.com/

Game characters, names and related intellectual property belong to their respective owners.

## 20. AI Assistance

AI tools were used to assist with development, debugging, documentation and visual design.

The development team is responsible for reviewing, integrating and testing the resulting work.

## 21. Disclaimer

Teyvat & Solaris is an unofficial academic fan project created for educational purposes.

The project is not affiliated with HoYoverse or Kuro Games.

© 2026 Teyvat & Solaris – Academic Project.

Developed by Asmar Abdalova and Hryhorii Matiukhov.
## Automatic Administrator Setup

The application supports automatic administrator account creation during database initialization.

Configure the following environment variables in the local `.env` file:

```env
ADMIN_EMAIL=admin@teyvatsolaris.com
ADMIN_PASSWORD=your_admin_password_here
```

The administrator password must contain at least 12 characters.

Run:

```bash
npm run db:init
npm start
```

The administrator account will be created automatically if it does not already exist. Existing administrator accounts and passwords remain unchanged.

Administrator credentials must not be committed to GitHub. Regular users cannot obtain administrator privileges through public registration.

Each local installation uses its own SQLite database.