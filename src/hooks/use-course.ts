import { getRouteApi } from "@tanstack/react-router";

const root = getRouteApi("__root__");

/** The phases of the path in reading order, as they are published in the database. */
export const useCourse = () => root.useLoaderData();
