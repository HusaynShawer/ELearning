import { Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { AdminCategoriesPage } from '@/features/admin/AdminCategoriesPage'
import { AdminCoursesPage } from '@/features/admin/AdminCoursesPage'
import { AdminOverviewPage } from '@/features/admin/AdminOverviewPage'
import { AdminUsersPage } from '@/features/admin/AdminUsersPage'
import { CatalogPage } from '@/features/catalog/CatalogPage'
import { CourseDetailPage } from '@/features/catalog/CourseDetailPage'
import { DashboardRedirect } from '@/features/dashboard/DashboardRedirect'
import { NotFoundPage } from '@/features/errors/NotFoundPage'
import { CourseCreatePage } from '@/features/instructor/CourseCreatePage'
import { InstructorAnalyticsPage } from '@/features/instructor/InstructorAnalyticsPage'
import { InstructorCourseWorkspacePage } from '@/features/instructor/InstructorCourseWorkspacePage'
import { InstructorCoursesPage } from '@/features/instructor/InstructorCoursesPage'
import { InstructorOverviewPage } from '@/features/instructor/InstructorOverviewPage'
import { InstructorStudentsPage } from '@/features/instructor/InstructorStudentsPage'
import { LandingPage } from '@/features/landing/LandingPage'
import { CertificatesPage } from '@/features/learning/CertificatesPage'
import { LearnPage } from '@/features/learning/LearnPage'
import { MyLearningPage } from '@/features/learning/MyLearningPage'
import { QuizzesPage } from '@/features/learning/QuizzesPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { GuestOnly } from '@/routes/GuestOnly'
import { RequireAuth } from '@/routes/RequireAuth'
import { RequireRole } from '@/routes/RequireRole'
import { Roles } from '@/types/auth'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route
            path="/catalog/:courseId"
            element={<CourseDetailPage />}
          />
          <Route path="/my-learning" element={<MyLearningPage />} />
          <Route path="/learn/:courseId" element={<LearnPage />} />
          <Route path="/quizzes" element={<QuizzesPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          <Route
            element={
              <RequireRole roles={[Roles.Instructor, Roles.Admin]} />
            }
          >
            <Route path="/instructor" element={<InstructorOverviewPage />} />
            <Route
              path="/instructor/courses"
              element={<InstructorCoursesPage />}
            />
            <Route
              path="/instructor/courses/new"
              element={<CourseCreatePage audience="instructor" />}
            />
            <Route
              path="/instructor/courses/:courseId"
              element={<InstructorCourseWorkspacePage />}
            />
            <Route
              path="/instructor/students"
              element={<InstructorStudentsPage />}
            />
            <Route
              path="/instructor/analytics"
              element={<InstructorAnalyticsPage />}
            />
          </Route>

          <Route element={<RequireRole roles={[Roles.Admin]} />}>
            <Route path="/admin" element={<AdminOverviewPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/courses" element={<AdminCoursesPage />} />
            <Route
              path="/admin/courses/new"
              element={<CourseCreatePage audience="admin" />}
            />
            <Route
              path="/admin/categories"
              element={<AdminCategoriesPage />}
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
