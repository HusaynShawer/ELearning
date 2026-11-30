import {
  Books,
  Certificate,
  ChalkboardTeacher,
  ChartBar,
  Exam,
  Notebook,
  Plus,
  SquaresFour,
  Tag,
  UserCircle,
  UsersThree,
  type Icon,
} from '@phosphor-icons/react'
import { Roles, type Role } from '@/types/auth'

export interface NavItem {
  to: string
  label: string
  icon: Icon
  end?: boolean
}

export interface NavGroup {
  title?: string
  items: NavItem[]
}

const exploreItems: NavItem[] = [
  { to: '/catalog', label: 'Catalog', icon: Books },
  { to: '/profile', label: 'Profile', icon: UserCircle },
]

export function getNavigation(role: Role | undefined): NavGroup[] {
  if (role === Roles.Instructor) {
    return [
      {
        title: 'Teach',
        items: [
          {
            to: '/instructor',
            label: 'Overview',
            icon: SquaresFour,
            end: true,
          },
          {
            to: '/instructor/courses',
            label: 'My courses',
            icon: ChalkboardTeacher,
          },
          {
            to: '/instructor/courses/new',
            label: 'Create course',
            icon: Plus,
          },
          {
            to: '/instructor/students',
            label: 'Students',
            icon: UsersThree,
          },
          {
            to: '/instructor/analytics',
            label: 'Analytics',
            icon: ChartBar,
          },
        ],
      },
      { title: 'Explore', items: exploreItems },
    ]
  }

  if (role === Roles.Admin) {
    return [
      {
        title: 'Admin',
        items: [
          { to: '/admin', label: 'Overview', icon: SquaresFour, end: true },
          { to: '/admin/users', label: 'Users', icon: UsersThree },
          {
            to: '/admin/courses',
            label: 'Courses',
            icon: ChalkboardTeacher,
          },
          {
            to: '/admin/courses/new',
            label: 'Create course',
            icon: Plus,
          },
          { to: '/admin/categories', label: 'Categories', icon: Tag },
        ],
      },
      { title: 'Explore', items: exploreItems },
    ]
  }

  return [
    {
      title: 'Learn',
      items: [
        { to: '/my-learning', label: 'My learning', icon: Notebook },
        { to: '/catalog', label: 'Catalog', icon: Books },
        { to: '/quizzes', label: 'Quizzes', icon: Exam },
        { to: '/certificates', label: 'Certificates', icon: Certificate },
      ],
    },
    {
      title: 'Account',
      items: [{ to: '/profile', label: 'Profile', icon: UserCircle }],
    },
  ]
}
