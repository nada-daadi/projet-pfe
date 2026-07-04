import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ratingService, RatingSummaryResponse } from '../services/ratingService';

const QUERY_KEY = 'articleRating';

export const useArticleRating = (articleUrl: string) => {
  return useQuery({
    queryKey: [QUERY_KEY, articleUrl],
    queryFn: () => ratingService.getArticleRating(articleUrl),
    enabled: !!articleUrl,
  });
};

export const useRateArticle = (articleUrl: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rating: number) => ratingService.submitRating(articleUrl, rating),
    onMutate: async (newRating) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEY, articleUrl] });

      const previousRating = queryClient.getQueryData<RatingSummaryResponse>([QUERY_KEY, articleUrl]);

      queryClient.setQueryData<RatingSummaryResponse>([QUERY_KEY, articleUrl], (old) => {
        if (!old) {
          return { average_rating: newRating, total_ratings: 1, user_rating: newRating };
        }
        
        let newTotal = old.total_ratings;
        if (!old.user_rating) {
            newTotal += 1;
        }
        
        // Very basic optimistic average calculation
        let currentTotalSum = old.average_rating * old.total_ratings;
        if (old.user_rating) {
            currentTotalSum -= old.user_rating;
        }
        currentTotalSum += newRating;
        const newAvg = newTotal > 0 ? currentTotalSum / newTotal : newRating;

        return {
          ...old,
          average_rating: newAvg,
          total_ratings: newTotal,
          user_rating: newRating,
        };
      });

      return { previousRating };
    },
    onError: (err, newRating, context) => {
      if (context?.previousRating) {
        queryClient.setQueryData([QUERY_KEY, articleUrl], context.previousRating);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, articleUrl] });
    },
  });
};

export const useDeleteRating = (articleUrl: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => ratingService.deleteRating(articleUrl),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEY, articleUrl] });

      const previousRating = queryClient.getQueryData<RatingSummaryResponse>([QUERY_KEY, articleUrl]);

      queryClient.setQueryData<RatingSummaryResponse>([QUERY_KEY, articleUrl], (old) => {
        if (!old || !old.user_rating) return old;

        const newTotal = Math.max(0, old.total_ratings - 1);
        let currentTotalSum = old.average_rating * old.total_ratings;
        currentTotalSum -= old.user_rating;
        const newAvg = newTotal > 0 ? currentTotalSum / newTotal : 0;

        return {
          ...old,
          average_rating: newAvg,
          total_ratings: newTotal,
          user_rating: null,
        };
      });

      return { previousRating };
    },
    onError: (err, variables, context) => {
      if (context?.previousRating) {
        queryClient.setQueryData([QUERY_KEY, articleUrl], context.previousRating);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, articleUrl] });
    },
  });
};
