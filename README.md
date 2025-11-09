# Blog Unlimited - Modern Blog Application

A feature-rich blogging platform built with HTML, CSS, JavaScript, PHP, and MySQL.

## Features

- ✅ User Authentication (Register, Login, Logout)
- ✅ Create, Read, Update, Delete Blogs
- ✅ Markdown Support for Blog Content
- ✅ Responsive Design
- ✅ Modern UI with Gradient Theme
- ✅ Authorization Controls
- ✅ Session Management
- ✅ Error Handling

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** PHP 7.4+
- **Database:** MySQL 5.7+
- **Styling:** Custom CSS with Gradient Design

## Installation

### Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache/Nginx web server
- Modern web browser

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/blog-app.git
   cd blog-app
   ```

2. **Configure Environment**
   - Copy `.env.example` to `.env`
   - Update database credentials in `.env`

3. **Create Database**
   ```bash
   mysql -u root -p < database.sql
   ```

4. **Configure Web Server**
   - Point your web server to the project root
   - Ensure `.htaccess` is enabled (Apache)

5. **Access Application**
   ```
   http://localhost/blog-app
   ```

## Database Schema

### users table
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- username (VARCHAR(50), UNIQUE)
- email (VARCHAR(100), UNIQUE)
- password (VARCHAR(255))
- role (VARCHAR(20))
- created_at (TIMESTAMP)

### blogPost table
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- user_id (INT, FOREIGN KEY)
- title (VARCHAR(255))
- content (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

## API Endpoints

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| /api/register.php | POST | Register new user | No |
| /api/login.php | POST | User login | No |
| /api/logout.php | POST | User logout | Yes |
| /api/get_blogs.php | GET | Get all blogs | No |
| /api/get_blog.php | GET | Get single blog | No |
| /api/create_blog.php | POST | Create new blog | Yes |
| /api/update_blog.php | PUT | Update blog | Yes |
| /api/delete_blog.php | DELETE | Delete blog | Yes |

## Hosting

### Free Hosting Platforms
- InfinityFree (https://infinityfree.net)
- 000WebHost (https://www.000webhost.com)
- Heroku (with MySQL add-on)

### Deployment Steps
1. Upload all files to hosting server
2. Create MySQL database
3. Import database.sql
4. Update .env with production credentials
5. Test all features

## Security Features

- Password hashing using PHP password_hash()
- SQL injection prevention with prepared statements
- XSS protection with htmlspecialchars()
- CSRF protection with session tokens
- Authorization checks for blog operations

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## License

This project is licensed under the MIT License.

## Author

[Your Name]
Student ID: [Your Student ID]
University of Moratuwa - Faculty of Information Technology

## Acknowledgments

- University of Moratuwa
- IN2120 - Web Programming Course
- Lucide Icons for UI icons