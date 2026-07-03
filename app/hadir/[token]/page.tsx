import { PresentClient } from '@/components/sign/present-client'

export default async function HadirPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  return <PresentClient token={token} />
}
