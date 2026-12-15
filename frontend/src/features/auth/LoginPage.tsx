import { useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { Field } from "@/components/common/Field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { DEMO_LOGINS, login } from "@/services/session"
import { useSession } from "@/store/sessionStore"

export function LoginPage() {
  const role = useSession((s) => s.role)
  const navigate = useNavigate()
  const [user, setUser] = useState("")
  const [pin, setPin] = useState("")
  const [error, setError] = useState<string | null>(null)

  if (role) return <Navigate to="/" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user.trim() || !pin) return setError("Enter username and PIN")
    if (!(await login(user, pin))) return setError("Wrong username or PIN")
    navigate("/")
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-sm border-t-4 border-t-primary">
        <CardHeader>
          <img src="/logo.png" alt="" className="mb-2 h-auto w-full" />
          <CardTitle className="sr-only">Anju Logistics</CardTitle>
          <CardDescription>Sign in to manage bookings</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Field label="Username" htmlFor="user">
              <Input id="user" autoComplete="username" value={user} onChange={(e) => { setUser(e.target.value); setError(null) }} />
            </Field>
            <Field label="PIN" htmlFor="pin">
              <Input id="pin" type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={(e) => { setPin(e.target.value); setError(null) }} />
            </Field>
            <Button type="submit">Sign in</Button>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_LOGINS.map((u) => (
                <Button key={u.username} type="button" variant="outline" size="sm" onClick={() => { setUser(u.username); setPin(u.pin); setError(null) }}>
                  Demo: {u.userName}
                </Button>
              ))}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
