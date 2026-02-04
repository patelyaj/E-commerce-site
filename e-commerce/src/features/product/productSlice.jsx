import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Modified to accept a 'query' argument
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts", // Updated action name for clarity
  async (query = "", { rejectWithValue }) => {
    try {
      // If query exists, search. Otherwise, fetch all.
      let url = "https://dummyjson.com/products?limit=27";
      if (query) {
        url = `https://dummyjson.com/products/search?q=${query}&limit=27`;
      }
      
      const response = await axios.get(url);
      console.log("serached products api response ",response.data);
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
                const products  = action.payload.products;
                state.products = products

                state.filterOptions.categories = [
                    ...new Set(products.map(p => p.category))
                ];  

                console.log("categories",state.filterOptions.categories);
               
                state.filterOptions.brands = [
                    ...new Set(products.map(p => p.brand).filter(Boolean))
                ];
                console.log("brands",state.filterOptions.brands)

               
                state.filterOptions.tags = [
                  ...new Set(products.map(p => p.tags).flat().filter(Boolean))
                  // ...new Set(products.map(p => p.tags).filter(Boolean))
                ];
                         console.log("tags",state.filterOptions.tags )
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default productSlice.reducer;