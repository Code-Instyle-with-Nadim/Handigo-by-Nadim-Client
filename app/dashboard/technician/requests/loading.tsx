import { DashboardTableSkeleton } from "@/components/site/loading-skeletons"

export default function Loading() {
  return (
    <DashboardTableSkeleton
      rows={8}
      showFilters
      label="Loading booking requests"
    />
  )
}
