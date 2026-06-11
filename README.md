# React + Vite

### Frontend Setup

```bash
cd my-app
npm install
npm run dev
```

Frontend starts at: `http://localhost:5173`

---

## 📡 API Reference

### Base URL: `http://localhost:3000/api`

### Student Endpoints

| Method | Endpoint                        | Description                        |
|--------|---------------------------------|------------------------------------|
| GET    | `/students`                     | List all students (paginated)      |
| GET    | `/students/:id`                 | Get student + marks + stats        |
| POST   | `/students`                     | Create a new student               |
| PUT    | `/students/:id`                 | Update student (partial update OK) |
| DELETE | `/students/:id`                 | Delete student + cascade marks     |
| GET    | `/students/:id/marks`           | Get all marks for a student        |
| POST   | `/students/:id/marks`           | Add a mark for a student           |
| DELETE | `/students/:id/marks/:markId`   | Delete a specific mark             |

### Pagination

```
GET /students?page=1&limit=10
GET /students?page=2&limit=5&search=sharma
GET /students?gender=Female&is_active=true
```

**Response shape:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total_records": 42,
    "total_pages": 5,
    "current_page": 1,
    "per_page": 10,
    "has_next_page": true,
    "has_prev_page": false
  }
}
```

### Create Student — Request Body

```json
{
  "first_name": "Rishu",
  "last_name": "Kumar",
  "email": "rishu.kumar@example.com",
  "date_of_birth": "2001-05-15",
  "gender": "Male",
  "phone": "9876543000",
  "enrollment_date": "2024-07-01"
}
```

### Add Mark — Request Body

```json
{
  "subject": "Computer Science",
  "score": 92.5,
  "max_score": 100,
  "exam_date": "2024-03-25",
  "remarks": "Excellent performance"
}
```

### Error Response Shape

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Must be a valid email address" }
  ]
}
```

---
