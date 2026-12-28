import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Audience } from "./pages/Audience";
import { NotFound } from "./pages/NotFound";
import { PageError } from "./pages/PageError";

// Presenter pages load on demand, so phones joining as audience download less.
const Rehearse = lazy(() => import("./pages/Rehearse").then((m) => ({ default: m.Rehearse })));
const Live = lazy(() => import("./pages/Live").then((m) => ({ default: m.Live })));
const Home = lazy(() => import("./pages/Home").then((m) => ({ default: m.Home })));
const About = lazy(() => import("./pages/About").then((m) => ({ default: m.About })));
const CaptionScreen = lazy(() => import("./pages/CaptionScreen").then((m) => ({ default: m.CaptionScreen })));
const Usage = lazy(() => import("./pages/Usage").then((m) => ({ default: m.Usage })));
const Demo = lazy(() => import("./pages/Demo").then((m) => ({ default: m.Demo })));
const DevRealtime = lazy(() => import("./pages/DevRealtime").then((m) => ({ default: m.DevRealtime })));

const loading = (page: ReactNode) => <Suspense fallback={<p role="status">Loading…</p>}>{page}</Suspense>;

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <PageError />,
    children: [
      { path: "/", element: loading(<Home />) },
      { path: "/p/:id/rehearse", element: loading(<Rehearse />) },
      { path: "/p/:id/live", element: loading(<Live />) },
      { path: "/dev/realtime", element: loading(<DevRealtime />) },
      { path: "/demo", element: loading(<Demo />) },
      { path: "/usage", element: loading(<Usage />) },
      { path: "/r/:roomCode", element: <Audience /> },
      { path: "/r/:roomCode/screen", element: loading(<CaptionScreen />) },
      { path: "/about", element: loading(<About />) },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
