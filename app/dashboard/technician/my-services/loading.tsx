import { DashboardTableSkeleton } from "@/components/site/loading-skeletons"

export default function Loading() {
  return (
    <DashboardTableSkeleton
      rows={7}
      label="Loading your services"
    />
  )
}
