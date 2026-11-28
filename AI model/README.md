# EduManage — Student Management System (Frontend Only)

A fully interactive Student Management System built with **React + Vite**.
There is **no backend**: all data is mock data stored in the browser's **LocalStorage**,
so every change survives a page refresh.

## Tech stack

- React 18 (hooks: `useState`, `useEffect`, `useMemo`, `useCallback`)
- Vite 5
- React Router 6
- Context API (auth, data, toasts)
- Lucide React icons
- Plain CSS (`src/index.css`)

## Getting started

```bash
cd student-management-system
npm install
npm run dev
```

Open http://localhost:5173

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Demo accounts

| Role    | Email               | Password   |
| ------- | ------------------- | ---------- |
| Admin   | admin@example.com   | admin123   |
| Student | student@example.com | student123 |

On the login page, click a demo account card to fill in its credentials.
Students added by the admin can log in with their email and the default password `student123`.

To restore the original data, use **Reset Demo Data** on the Admin dashboard (or clear the `sms_*` keys in LocalStorage).

## Folder structure

```
student-management-system/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                  # Entry: Router + Providers
    ├── App.jsx                   # All routes
    ├── index.css                 # Global styles & responsive rules
    ├── components/               # Reusable UI
    │   ├── ConfirmDialog.jsx
    │   ├── CourseCard.jsx
    │   ├── CourseFormModal.jsx
    │   ├── EmptyState.jsx
    │   ├── EnrollmentDetailsModal.jsx
    │   ├── FilterTabs.jsx
    │   ├── FormField.jsx
    │   ├── Modal.jsx
    │   ├── PageHeader.jsx
    │   ├── RouteGuards.jsx       # ProtectedRoute / PublicRoute / RootRedirect
    │   ├── ScheduleModal.jsx
    │   ├── SearchInput.jsx
    │   ├── Sidebar.jsx
    │   ├── StatCard.jsx
    │   ├── StatusBadge.jsx
    │   ├── StudentFormModal.jsx
    │   ├── ToastContainer.jsx
    │   ├── Topbar.jsx
    │   └── WeeklySchedule.jsx
    ├── context/
    │   ├── AuthContext.jsx       # login / logout / currentUser
    │   ├── DataContext.jsx       # users, courses, enrollments + all CRUD actions
    │   └── ToastContext.jsx      # showToast()
    ├── data/
    │   ├── mockData.js           # 1 admin, 5 students, 8 courses, 10 enrollments
    │   └── navigation.js         # sidebar links per role
    ├── hooks/
    │   ├── useAuth.js
    │   ├── useData.js
    │   ├── useLocalStorage.js    # useState that persists to LocalStorage
    │   └── useToast.js
    ├── layouts/
    │   └── DashboardLayout.jsx   # Sidebar + Topbar + <Outlet />
    ├── pages/
    │   ├── Login.jsx
    │   ├── NotFound.jsx
    │   ├── admin/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── Courses.jsx
    │   │   ├── Enrollments.jsx
    │   │   └── Students.jsx
    │   └── student/
    │       ├── BrowseCourses.jsx
    │       ├── MyEnrollments.jsx
    │       ├── MySchedule.jsx
    │       └── StudentDashboard.jsx
    └── utils/
        ├── helpers.js            # dates, formatting, schedule helpers
        ├── storage.js            # LocalStorage read/write
        └── validation.js         # form validation rules
```

## Routes

| Path                   | Who     | Page                     |
| ---------------------- | ------- | ------------------------ |
| `/login`               | Public  | Login                    |
| `/admin`               | Admin   | Dashboard                |
| `/admin/students`      | Admin   | Student management       |
| `/admin/courses`       | Admin   | Course management        |
| `/admin/enrollments`   | Admin   | Enrollment management    |
| `/student`             | Student | Dashboard                |
| `/student/courses`     | Student | Browse courses           |
| `/student/enrollments` | Student | My enrollments           |
| `/student/schedule`    | Student | My weekly schedule       |

Logged-out users are sent to `/login`. Users who open the other role's pages are sent back to their own dashboard.

## Business rules

- **Seats:** a course's `seats` value is its total capacity. Available seats = capacity − approved enrollments.
  Approval is blocked when a course is full, and the admin cannot set seats lower than the number of approved students.
- **No duplicate requests:** a student can't request a course they're already pending or approved for.
  A rejected request can be sent again, which reuses the same record and sets it back to Pending.
- **Inactive courses** don't appear in the student catalog.
- **Cascading deletes:** deleting a student or course also removes its enrollments.
- **Students can cancel** their own requests while they're still pending.
- **Student status filter:** *Enrolled* = has at least one approved course, *Pending* = has requests but none approved yet, *Not Enrolled* = neither.
