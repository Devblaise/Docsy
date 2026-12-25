import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { staffPaths } from "@/config/staff"
import { requireStaff } from "@/lib/auth/staff"
import { db } from "@/lib/db"

const DAY = 24 * 60 * 60 * 1000

async function getStats() {
  const monthAgo = new Date(Date.now() - 30 * DAY)
  const [users, newUsers, organizations] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { createdAt: { gte: monthAgo } } }),
    db.organization.count(),
  ])
  return [
    { label: "Users", value: users },
    { label: "New users · 30d", value: newUsers },
    { label: "Organizations", value: organizations },
  ]
}

// The mockup's documents, questions and subscriber figures join these once
// that data exists.
export default async function StaffOverviewPage() {
  await requireStaff(staffPaths.overview)
  const stats = await getStats()

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map(({ label, value }) => (
        <Card key={label}>
          <CardHeader>
            <CardDescription>{label}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {value.toLocaleString("en-US")}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
