import { BrowserRouter } from "react-router-dom"
import { Providers } from "./Providers"
import { AppRoutes } from "./routes"

export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Providers>
  )
}
