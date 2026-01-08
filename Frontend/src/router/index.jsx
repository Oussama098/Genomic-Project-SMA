import { createBrowserRouter } from "react-router-dom";
import HomePage from "../pages/HomePage.jsx";
import UploadDashboard from "../pages/UploadDashboard/UploadDashboard.jsx";
export const router = createBrowserRouter([
    
    {
        path: "/",
        element: <HomePage />,
    },
    {
        path: "/dashboard",
        element: <UploadDashboard/>
    }
]);