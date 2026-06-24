import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const TMDB_KEY = "2c5dfd1ea85a513429c0d74929ff9f38";
const BASE_URL = "https://api.themoviedb.org/3";

export const fetchTrending = createAsyncThunk("movies/fetchTrending", async () => {
  const res = await axios.get(`${BASE_URL}/trending/all/week?api_key=${TMDB_KEY}`);
  return res.data.results;
});

export const fetchPopular = createAsyncThunk("movies/fetchPopular", async () => {
  const res = await axios.get(`${BASE_URL}/movie/popular?api_key=${TMDB_KEY}`);
  return res.data.results;
});

export const fetchTopTV = createAsyncThunk("movies/fetchTopTV", async () => {
  const res = await axios.get(`${BASE_URL}/tv/top_rated?api_key=${TMDB_KEY}`);
  return res.data.results;
});

export const searchContent = createAsyncThunk("movies/search", async (query) => {
  const res = await axios.get(`${BASE_URL}/search/multi?api_key=${TMDB_KEY}&query=${query}`);
  return res.data.results;
});

export const fetchMovieDetail = createAsyncThunk("movies/fetchDetail", async ({ id, type }) => {
  const res = await axios.get(`${BASE_URL}/${type}/${id}?api_key=${TMDB_KEY}`);
  return res.data;
});

export const fetchTrailer = createAsyncThunk("movies/fetchTrailer", async ({ id, type }) => {
  const res = await axios.get(`${BASE_URL}/${type}/${id}/videos?api_key=${TMDB_KEY}`);
  const trailer = res.data.results.find(
    (v) => v.type === "Trailer" && v.site === "YouTube"
  );
  return trailer ? trailer.key : null;
});

const moviesSlice = createSlice({
  name: "movies",
  initialState: {
    trending:      [],
    popular:       [],
    topTV:         [],
    searchResults: [],
    detail:        null,
    trailerKey:    null,
    loading:       false,
    error:         null,
  },
  reducers: {
    clearTrailer: (state) => { state.trailerKey    = null; },
    clearSearch:  (state) => { state.searchResults = [];   },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTrending.fulfilled,    (state, action) => { state.trending      = action.payload; })
      .addCase(fetchPopular.fulfilled,     (state, action) => { state.popular       = action.payload; })
      .addCase(fetchTopTV.fulfilled,       (state, action) => { state.topTV         = action.payload; })
      .addCase(searchContent.fulfilled,    (state, action) => { state.searchResults = action.payload; })
      .addCase(fetchMovieDetail.fulfilled, (state, action) => { state.detail        = action.payload; })
      .addCase(fetchTrailer.fulfilled,     (state, action) => { state.trailerKey    = action.payload; })
      .addMatcher((a) => a.type.endsWith("/pending"),
        (state) => { state.loading = true; })
      .addMatcher((a) => a.type.endsWith("/fulfilled") || a.type.endsWith("/rejected"),
        (state) => { state.loading = false; });
  },
});

export const { clearTrailer, clearSearch } = moviesSlice.actions;
export default moviesSlice.reducer;