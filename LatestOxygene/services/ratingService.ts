import api from '../redux/services/api';

export interface RatingSummaryResponse {
  average_rating: number;
  total_ratings: number;
  user_rating?: number | null;
}

export const ratingService = {
  getArticleRating: async (articleUrl: string): Promise<RatingSummaryResponse> => {
    const response = await api.get('/api/ratings/', {
      params: { article_url: articleUrl },
    });
    return response.data;
  },

  submitRating: async (articleUrl: string, rating: number): Promise<RatingSummaryResponse> => {
    const response = await api.post('/api/ratings/', {
      article_url: articleUrl,
      rating,
    });
    return response.data;
  },

  deleteRating: async (articleUrl: string): Promise<RatingSummaryResponse> => {
    const response = await api.delete('/api/ratings/', {
      params: { article_url: articleUrl },
    });
    return response.data;
  },
};
