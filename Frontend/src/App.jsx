import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "./features/auth/auth.context";
import { router } from "./app.routes";
import {OrgProvider} from "./features/organization/org.context"

function App() {
  return (
    <AuthProvider>
      <OrgProvider>
        <RouterProvider router={router} />
      </OrgProvider>
    </AuthProvider>
  );
}

export default App;