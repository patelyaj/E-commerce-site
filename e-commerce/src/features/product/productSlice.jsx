import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Modified to accept a 'query' argument
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts", // Updated action name for clarity
  async (query = "", { rejectWithValue }) => {
    try {
      // If query exists, search. Otherwise, fetch all.
      let url = "https://dummyjson.com/products";
      if (query) {
        url = `https://dummyjson.com/products/search?q=${query}`;
      }
      
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch products");
    }
  }
);

const productSlice = createSlice({
    name: 'product',
    initialState: {
        products: [],
        filterOptions: {
            categories: [],
            brands: [],
            tags: [],
            priceRange: ["0-50", "50-100", "100-500", "500-1000", "1000+"],
            ratings: [5, 4, 3, 2, 1],
            availability: ["In Stock", "Low Stock", "Out of Stock"]
        },
        loading: null,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload.products;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default productSlice.reducer;