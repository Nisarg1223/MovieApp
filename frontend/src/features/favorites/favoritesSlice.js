import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getHeaders = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return { Authorization: `Bearer ${user?.token}` };
};

export const getFavorites = createAsyncThunk("favorites/get", async (_, thunkAPI) => {
  try {
    const res = await axios.get("https://movieapp-y2sq.onrender.com/api/user/favorites", 
      { headers: getHeaders() });
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response.data.message);
  }
});

export const addFavorite = createAsyncThunk("favorites/add", async (movie, thunkAPI) => {
  try {
    const res = await axios.post("https://movieapp-y2sq.onrender.com/api/user/favorites", movie,
      { headers: getHeaders() });
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response.data.message);
  }
});

export const removeFavorite = createAsyncThunk("favorites/remove", async (movieId, thunkAPI) => {
  try {
    const res = await axios.delete(`https://movieapp-y2sq.onrender.com/api/user/favorites/${movieId}`,
      { headers: getHeaders() });
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response.data.message);
  }
});

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getFavorites.fulfilled,  (state, action) => { state.items = action.payload; })
      .addCase(addFavorite.fulfilled,   (state, action) => { state.items = action.payload; })
      .addCase(removeFavorite.fulfilled,(state, action) => { state.items = action.payload; });
  },
});

export default favoritesSlice.reducer;