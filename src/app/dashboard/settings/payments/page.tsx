import { redirect } from "next/navigation"

export default function PaymentSettingsRedirectPage() {
  redirect("/dashboard/settings/sales?section=payments")
}
