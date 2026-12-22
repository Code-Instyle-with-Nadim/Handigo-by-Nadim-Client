import { DashboardFormSkeleton } from "@/components/site/loading-skeletons"

export default function Loading() {
  return (
    <DashboardFormSkeleton
      fields={5}
      label="Loading add service form"
    />
  )
}
