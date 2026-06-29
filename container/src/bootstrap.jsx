import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App"

const container = document.getElementById("container_root")
const root = createRoot(container)

const base = document.querySelector("base")?.getAttribute("href") || "/";

root.render(
  <BrowserRouter basename={base} >
    <App />
  </BrowserRouter>,
)
