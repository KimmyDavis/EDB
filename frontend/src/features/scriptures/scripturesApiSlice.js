import { apiSlice } from "../../appState/api/apiSlice";

export const scripturesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    queryScriptures: builder.query({
      query: () => ({
        url: "/scriptures",
        method: "GET",
      }),
      providesTags: () => [{ type: "Scriptures", id: "LIST" }],
    }),
    createScripture: builder.mutation({
      query: (body) => ({
        url: "/scriptures",
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Scriptures", id: "LIST" }],
    }),
    updateScripture: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/scriptures/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: () => [{ type: "Scriptures", id: "LIST" }],
    }),
    deleteScripture: builder.mutation({
      query: (id) => ({
        url: `/scriptures/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Scriptures", id: "LIST" }],
    }),
  }),
});

export const {
  useQueryScripturesQuery,
  useCreateScriptureMutation,
  useUpdateScriptureMutation,
  useDeleteScriptureMutation,
} = scripturesApiSlice;
