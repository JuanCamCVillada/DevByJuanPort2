import type { APIRoute } from "astro";
import { app } from "./backend";

export const ALL: APIRoute = ({ request }) => app.fetch(request);
