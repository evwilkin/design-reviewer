import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import PluginApp from './PluginApp.tsx'
import { isPluginEnvironment } from './services/pluginApi'

// Use PluginApp if running in Figma plugin, otherwise use regular App
const RootApp = isPluginEnvironment() ? PluginApp : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootApp />
  </StrictMode>,
)
