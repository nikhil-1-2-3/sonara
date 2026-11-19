import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "../layouts/AppShell.js";
import { HomePage } from "../../features/home/HomePage.js";
import { DiscoveryPage } from "../../features/discovery/DiscoveryPage.js";
import { SearchPage } from "../../features/search/SearchPage.js";
import { LibraryPage } from "../../features/library/LibraryPage.js";
import { TogetherPage } from "../../features/together/TogetherPage.js";
import { CommunityPage } from "../../features/community/CommunityPage.js";
import { ArtistPortalPage } from "../../features/artist-portal/ArtistPortalPage.js";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "discover", element: <DiscoveryPage /> },
      { path: "search", element: <SearchPage /> },
      { path: "library", element: <LibraryPage /> },
      { path: "together", element: <TogetherPage /> },
      { path: "together/:roomId", element: <TogetherPage /> },
      { path: "community", element: <CommunityPage /> },
      { path: "artist-portal", element: <ArtistPortalPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

