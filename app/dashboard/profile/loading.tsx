import { DashboardFormSkeleton } from "@/components/site/loading-skeletons"

export default function Loading() {
  return (
    <DashboardFormSkeleton
      fields={4}
      label="Loading profile"
    />
  )
}
