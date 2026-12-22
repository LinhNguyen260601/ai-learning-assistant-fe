import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/quizzes/$id')({
  component: Outlet,
})
