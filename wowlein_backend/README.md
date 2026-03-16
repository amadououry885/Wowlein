# wowlein_backend

## Project Overview
The `wowlein_backend` project is a scalable backend foundation for a language community platform. It is built using Django and follows best practices for structure and organization. The project includes two main applications: `accounts` for user management and `posts` for managing language questions.

## Features
- **Custom User Model**: The `accounts` app features a custom user model that extends Django's `AbstractUser` to include additional fields such as email, full name, preferred language, reputation score, and verification status.
- **Language Questions Management**: The `posts` app allows users to create and manage language questions, facilitating community interaction and learning.

## Folder Structure
```
wowlein_backend/
├── wowlein_backend/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── accounts/
│   ├── __init__.py
│   ├── models.py
│   ├── views.py
│   ├── urls.py
│   ├── admin.py
│   ├── apps.py
│   └── tests.py
├── posts/
│   ├── __init__.py
│   ├── models.py
│   ├── views.py
│   ├── urls.py
│   ├── admin.py
│   ├── apps.py
│   └── tests.py
├── manage.py
└── requirements.txt
```

## Setup Instructions
1. **Clone the Repository**: 
   ```
   git clone <repository-url>
   cd wowlein_backend
   ```

2. **Create a Virtual Environment**:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. **Install Dependencies**:
   ```
   pip install -r requirements.txt
   ```

4. **Configure Database**: Update the `settings.py` file with your PostgreSQL database configuration.

5. **Run Migrations**:
   ```
   python manage.py migrate
   ```

6. **Create a Superuser**:
   ```
   python manage.py createsuperuser
   ```

7. **Run the Development Server**:
   ```
   python manage.py runserver
   ```

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.