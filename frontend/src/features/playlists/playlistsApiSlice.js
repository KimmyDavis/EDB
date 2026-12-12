import { apiSlice } from "../../appState/api/apiSlice";

export const playlistsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    queryPlaylists: builder.query({
      query: () => ({
        url: "/playlists",
        method: "GET",
      }),
      providesTags: () => [{ type: "Playlists", id: "LIST" }],
    }),
    queryPlaylist: builder.query({
      query: (id) => ({
        url: `/playlists/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Playlists", id }],
    }),
    createPlaylist: builder.mutation({
      query: (body) => ({
        url: "/playlists",
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Playlists", id: "LIST" }],
    }),
    updatePlaylist: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/playlists/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Playlists", id: "LIST" },
        { type: "Playlists", id },
      ],
    }),
    deletePlaylist: builder.mutation({
      query: (id) => ({
        url: `/playlists/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Playlists", id: "LIST" }],
    }),
  }),
});

export const {
  useQueryPlaylistsQuery,
  useQueryPlaylistQuery,
  useCreatePlaylistMutation,
  useUpdatePlaylistMutation,
  useDeletePlaylistMutation,
} = playlistsApiSlice;
