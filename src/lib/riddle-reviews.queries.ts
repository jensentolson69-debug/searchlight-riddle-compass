import { queryOptions } from "@tanstack/react-query";
import { getRiddleReviews } from "./riddle-reviews.functions";

export const riddleReviewsQuery = queryOptions({
  queryKey: ["riddle-reviews"],
  queryFn: () => getRiddleReviews(),
  refetchInterval: 4000,
  refetchOnWindowFocus: true,
});