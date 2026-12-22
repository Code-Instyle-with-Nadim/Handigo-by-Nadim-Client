import { DashboardTableSkeleton } from "@/components/site/loading-skeletons"

export default function Loading() {
  return (
    <DashboardTableSkeleton
      rows={7}
      summaryCards={3}
      showFilters
      label="Loading payment history"
    />
  )
}
