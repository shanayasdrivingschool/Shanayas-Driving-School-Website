import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { expect, it } from "vitest";
import PublicRedirect from "./PublicRedirect";

it("retains attribution and anchors on legacy public redirects", () => {
  const Destination = () => { const location = useLocation(); return <output>{location.pathname + location.search + location.hash}</output>; };
  render(<MemoryRouter initialEntries={["/driving-lessons-langford?utm_campaign=example&gclid=test#booking-request"]}><Routes><Route path="/driving-lessons-langford" element={<PublicRedirect to="/locations/langford/" />} /><Route path="/locations/langford/" element={<Destination />} /></Routes></MemoryRouter>);
  expect(screen.getByRole("status")).toHaveTextContent("/locations/langford/?utm_campaign=example&gclid=test#booking-request");
});
