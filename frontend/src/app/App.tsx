import { Suspense } from "react"
import { BrowserRouter } from "react-router-dom"
import { LoadingState } from "@/components/common/states"
import { Providers } from "./Providers"
import { AppRoutes } from "./routes"

export default function App() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Providers>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </Providers>
    </Suspense>
  )
}
