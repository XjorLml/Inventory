import {
  LoadingScreen,
  PageHeaderSkeleton,
  ListSkeleton,
} from '@/components/patterns/skeletons'

export default function UnitsLoading() {
  return (
    <LoadingScreen label="Loading your units">
      <PageHeaderSkeleton />
      <ListSkeleton rows={5} trailing="actions" />
    </LoadingScreen>
  )
}
