import { apiSlice } from "../../appState/api/apiSlice";

export const songOfTheDayApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    querySongOfTheDay: builder.query({
      query: () => ({
        url: "/song-of-the-day",
        method: "GET",
      }),
      keepUnusedDataFor: 60 * 60,
      providesTags: () => [{ type: "SongOfTheDay", id: "TODAY" }],
    }),
  }),
});

export const { useQuerySongOfTheDayQuery } = songOfTheDayApiSlice;
